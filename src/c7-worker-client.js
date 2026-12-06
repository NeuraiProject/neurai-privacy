/* Main-thread C7 worker bridge. Read-only chain queries and encrypted CAS only.
 * The worker cannot sign transparent inputs or broadcast transactions. */
function errorText(value, depth=0) {
  if (depth>4) return 'C7 request failed';
  if (typeof value==='string' && value.trim()) return value;
  if (value && typeof value==='object') {
    for (const key of ['message','description']) if(typeof value[key]==='string' && value[key].trim()) return value[key];
    if(value.error!==undefined)return errorText(value.error,depth+1);
  }
  return 'C7 request failed';
}
export class C7WorkerClient {
  #worker; #rpc; #store; #stage; #scan; #pending=null; #stopped=false;
  /** `store` holds the encrypted journal and the pool state: read, compareAndSwap and, to drop pages no longer
   * used, remove. `onStage(message, progress)` follows a request; `onScan(reply)` gets each balance as it is known,
   * the one read before the spends of the pool are verified and the verified one. */
  constructor({worker,rpc,store,onStage,onScan,onCrash}){
    if(!worker||typeof rpc!=='function'||!store?.read||!store?.compareAndSwap)throw Error('C7 worker, RPC and durable CAS store required');
    this.#worker=worker;this.#rpc=rpc;this.#store=store;this.#stage=onStage;this.#scan=onScan;
    worker.onmessage=e=>{void this.#handle(e.data);};
    worker.onerror=e=>{e.preventDefault?.();const error=Error(e.message||'C7 worker stopped');this.terminate(error);onCrash?.(error);};
    worker.onmessageerror=()=>{const error=Error('C7 worker message could not be decoded');this.terminate(error);onCrash?.(error);};
  }
  get stopped(){return this.#stopped;}
  async #handle(data){
    if(this.#stopped)return;
    if(['rpc','journal-read','journal-write','journal-remove'].includes(data?.type)){
      let result,error;
      try{
        if(data.type==='rpc'){
          if(!['getblockchaininfo','getblockhash','getblockcount','getbestblockhash','getblock','getrawtransaction','gettxout','getspentinfo','getprivacypoolupdates','getprivacypoolchunks','getprivacypoolchunk'].includes(data.method))throw Error('C7 worker RPC must be read-only');
          result=await this.#rpc(data.method,data.params);
          if(result===undefined)throw Error('C7 RPC returned no result: '+data.method);
          if(result?.error)throw Error(errorText(result.error));
        }else{
          if(typeof data.key!=='string'||data.key.length>200)throw Error('C7 journal key');
          if(data.type==='journal-write'){
            if(typeof data.replacement!=='string'||data.replacement.length>8001000||!(data.expected===null||typeof data.expected==='string'))throw Error('C7 encrypted journal bounds');
            result=await this.#store.compareAndSwap(data.key,data.expected,data.replacement);
          }else if(data.type==='journal-remove'){
            // Only pages that no head names, and the scan caches of versions before 0.5.0, are removed. A store
            // without remove keeps them: null.
            if(!/^(c7-pool-page-v1|c6-scan-state-v2|c6-scan-prefix-v1):/.test(data.key))throw Error('C7 worker may not remove this entry');
            if(typeof this.#store.remove!=='function')result=null;
            else{await this.#store.remove(data.key);result=true;}
          }else result=await this.#store.read(data.key);
        }
      }catch(e){error=errorText(e);}
      if(!this.#stopped)this.#worker.postMessage({type:data.type==='rpc'?'rpc-result':'journal-result',id:data.id,result,error});return;
    }
    if(data?.type==='stage'){this.#stage?.(data.message,data.progress);return;}
    if(data?.type==='scan')this.#scan?.(data);
    if(!this.#pending)return;
    if(data.type==='done'){const p=this.#pending;this.#pending=null;p.resolve(p.result);}
    else if(data.type==='error'){const p=this.#pending;this.#pending=null;p.reject(Error(errorText(data.message)));}
    else this.#pending.result[data.type]=data;
  }
  request(type,payload={}){
    if(this.#stopped)return Promise.reject(Error('C7 worker terminated'));
    if(this.#pending)return Promise.reject(Error('C7 operation already running'));
    return new Promise((resolve,reject)=>{this.#pending={resolve,reject,result:{}};try{this.#worker.postMessage({type,...payload});}catch(e){this.terminate(Error(errorText(e)));}});
  }
  derive(options){return this.request('derive',options);}
  openJournal(options={}){return this.request('journal-open',options);}
  /** `detectionBudgetMs` bounds the time this scan spends looking for the wallet's notes in older pool history; the
   * reply's `status.detectionComplete` says whether the search is over, and the next scan goes on with it. */
  scan(options={}){return this.request('scan',options.detectionBudgetMs===undefined?{}:{detectionBudgetMs:options.detectionBudgetMs});}
  /** «Search from the start»: forgets the birth block of the history and the one given to derive, so the next scans
   * look for the wallet's notes in the whole pool history. */
  forgetBirth(){return this.request('forget-birth');}
  async prepare(options){return (await this.request('prepare',options)).prepared.result;}
  async rebuild(id,options={}){return (await this.request('rebuild',{...options,id})).prepared.result;}
  async recordSigned(id,raw){const reply=await this.request('record-signed',{id,raw});return {...reply.signed.result,...(reply.journal?{journal:reply.journal}:{})};}
  broadcastAttempt(id){return this.request('record-broadcast',{id});}
  async backup(){return (await this.request('journal-backup')).backup.result;}
  newAddress(){return this.request('new-address');}
  releaseDraft(id){return this.request('release-draft',{id});}
  terminate(error=Error('C7 worker terminated')){this.#stopped=true;this.#worker.terminate?.();this.#pending?.reject(error);this.#pending=null;}
}
