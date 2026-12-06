/* C7 XNA TEST proving worker. Secrets and recovered paths never leave this scope.
 * Public relocation runs here. The host stores only an encrypted CAS journal,
 * the encrypted head of the pool state and its public parts, and signs
 * transparent funding inputs locally with SIGHASH_ALL.
 */
import { C7WalletIdentity, describeReceiving } from './c7-wallet.js';
import { C7_PROFILE, c7PoolDomain, c7XnaAssetId, decodeC7Address, encodeC7Address, isC7Descriptor } from './c7.js';
import { C7PrivateJournal } from './c7-private-journal.js';
import { buildC7Transaction,c7Outpoint,readC7Packet } from './c7-transaction.js';
import { C7PoolState } from './c7-pool-state.js';
import { readC7RawTransaction } from './c7-raw-transaction.js';
import { validateC7Deployment, c7Intent } from './c7-deployment.js';
import { rpcAmountToSatoshis } from './amounts.js';
import { assertPoolFee } from './pool-fee.js';
import { createC7JoinWallet } from './c7-join.js';
import { scanC7Pool, c7PoolChunkFiles } from './c7-scan.js';
import { createC7ViewTagPool } from './c7-view-tags.js';
import { createC7OperationWallet, c7ProofBytes } from './c7-operations.js';
import { loadVerifiedArtifact, MAX_ARTIFACT_BYTES } from './artifacts.js';
const hex = b => Array.from(b, v => v.toString(16).padStart(2, '0')).join('');
function unhex(value, length) {
  if (typeof value !== 'string' || !/^(?:[0-9a-f]{2})+$/.test(value) || (length !== undefined && value.length !== length * 2)) throw Error('C7 worker: canonical hex required');
  return Uint8Array.from(value.match(/../g), v => parseInt(v, 16));
}
const READ_RPC = new Set(['getblockchaininfo', 'getblockhash', 'getblockcount', 'getbestblockhash', 'getblock', 'getrawtransaction','gettxout','getspentinfo','getprivacypoolupdates','getprivacypoolchunks','getprivacypoolchunk']);
// The scans made for a payment search no older pool history for notes.
const PAYING = Object.freeze({ detectionBudgetMs: 0 });
const money = value => {
  if (typeof value !== 'string' || !/^(0|[1-9][0-9]*)$/.test(value)) throw Error('C7 worker: exact atomic amount required');
  return BigInt(value);
};

/** Explicit application-reviewed configuration only. No default instance or
 * fetched deployment is trusted. Pass reservations from the durable journal;
 * losing this journal can expose a note to multiple outstanding payments.
 */
export function startC7PoolWorker({scope=globalThis, snarkjs, manifest, deployment, domain, assetId,
  network='testnet', expectedGenesis, expectedCommitment, artifacts, fetchArtifact,
  artifactBaseUrl, fetchChunk, chunkBaseUrl, reservations, maxArtifactBytes=MAX_ARTIFACT_BYTES, singleThread=true, buildTransactions=false, durableJournal=false,
  viewTagThreads=0, spawnViewTagWorker}={}) {
  if(!Number.isSafeInteger(viewTagThreads)||viewTagThreads<0||viewTagThreads>64||(viewTagThreads>1&&typeof spawnViewTagWorker!=='function'))throw Error('C7 worker: view tag threads');
  // The RPC genesis uses display order; wire packet pins use internal order.
  const pinned=validateC7Deployment(structuredClone(deployment));
  manifest=structuredClone(manifest); artifacts=structuredClone(artifacts);
  if (hex(unhex(pinned.genesis,32).reverse())!==expectedGenesis || pinned.commitment!==expectedCommitment || manifest?.network!==expectedGenesis || manifest?.commitment!==expectedCommitment || manifest?.profile!==C7_PROFILE) throw Error('C7 worker: pinned instance mismatch');
  // A C7 instance is derived, not trusted: genesis, emission and name give its domain.
  if(hex(c7PoolDomain({genesis:pinned.genesis,emission:pinned.emission,identity:manifest.identity}))!==domain||hex(c7XnaAssetId())!==assetId)throw Error('C7 worker: domain or asset does not derive from the pinned birth');
  const kind='xna',generation='C7';
  unhex(domain,32);unhex(assetId,32);
  if(network!=='testnet'&&network!=='regtest')throw Error('C7 worker: TEST networks only');
  if (!Array.isArray(reservations)) throw Error('C7 worker: durable journal reservations required');
  reservations=structuredClone(reservations);
  for(const r of reservations){unhex(r.cm,32);unhex(r.nf,32);}
  if (!artifacts?.files || !artifacts?.forms || (!fetchArtifact&&!artifactBaseUrl)) throw Error('C7 worker: pinned artifacts required');
  if (!Number.isSafeInteger(maxArtifactBytes)||maxArtifactBytes<=0||maxArtifactBytes>256*1048576) throw Error('C7 worker: artifact limit');
  for(const op of ['D','T1','T2','T3','W',...(durableJournal?['J2']:[])]) {
    const form=artifacts.forms[op];
    if(!form)throw Error('C7 worker: missing artifacts for '+op);
    for(const path of [form.wasm,form.zkey,form.vk]) {
      const meta=artifacts.files[path];
      if(typeof path!=='string'||!meta||!Number.isSafeInteger(meta.bytes)||meta.bytes<=0||meta.bytes>maxArtifactBytes||!/^[0-9a-f]{64}$/.test(meta.sha256))throw Error('C7 worker: invalid artifact pin');
    }
  }
  if(durableJournal&&!buildTransactions)throw Error("C7 durable worker requires transaction construction");
  const joinWallet=createC7JoinWallet({expectedGenesis,expectedCommitment,kind});
  const wallet=createC7OperationWallet({expectedGenesis,expectedCommitment,kind});
  const pool={network,domain,assetId},fetcher=fetchArtifact??(path=>fetch(new URL(path,artifactBaseUrl)));
  // Sealed chunks of the pool history are checked against the hashes the node lists, so any server can hold them.
  const chunkSource=fetchChunk||chunkBaseUrl?c7PoolChunkFiles({fetchChunk,baseUrl:chunkBaseUrl}):undefined;
  // The public state of the pool lives as long as the worker: a scan reads only what happened since the one before,
  // and each transaction applies only what was confirmed since. With the durable journal it is also kept in the
  // host's store, between sessions.
  const poolState=new C7PoolState();
  let journal=null,birthHeight=null;
  let identity=null,scan=null,busy=false,stopped=false,epoch=0,rpcId=0,controller=null;
  // Threads that match view tags while older pool history is searched for this wallet's notes: two or more of them,
  // started by the host's spawnViewTagWorker (singleThread keeps snarkjs on this thread; these are asked for
  // explicitly). They hold the incoming view key of the identity, and go with it.
  let viewTags=null;
  function viewTagPool(){
    if(viewTags||viewTagThreads<2||!identity)return viewTags;
    const workers=[];
    try{for(let i=0;i<viewTagThreads;i++)workers.push(spawnViewTagWorker());viewTags=createC7ViewTagPool({viewKey:identity.incomingViewKey(),workers});}
    catch{for(const w of workers)try{w.terminate();}catch{}viewTags=null;}
    return viewTags;
  }
  function closeViewTags(){viewTags?.close();viewTags=null;}
  const calls=new Map(),post=m=>{if(!stopped)scope.postMessage(m);};
  function live(token){if(stopped||token!==epoch||controller?.signal.aborted)throw Error('C7 worker: cancelled/locked');}
  function rpc(method,params=[],token=epoch){
    live(token);if(!READ_RPC.has(method))throw Error('C7 worker: read-only RPC required');
    return new Promise((resolve,reject)=>{const id=++rpcId;calls.set(id,{resolve,reject,token});post({type:'rpc',id,method,params});});
  }
  function storage(type,key,extra={},token=epoch){
    live(token);return new Promise((resolve,reject)=>{const id=++rpcId;calls.set(id,{resolve,reject,token});post({type,id,key,...extra});});
  }
  function journalSummary(){if(journal?.value)post({type:'journal',operations:journal.summaries()});}
  async function openJournal(data,token){
    if(!identity||!durableJournal)throw Error('C7 durable identity required');
    const next=new C7PrivateJournal({identity,genesis:expectedGenesis,commitment:expectedCommitment,packetOptions:{kind,manifest},
      read:key=>storage('journal-read',key,{},token),compareAndSwap:(key,expected,replacement)=>storage('journal-write',key,{expected,replacement},token),assertLive:()=>live(token)});
    await next.open({create:!!data.create,backup:data.backup?.cipher,birth:data.birth??null});live(token);journal=next;
    if(journal.value.issued>1)identity.setIssued(journal.value.issued);
    reservations=journal.reservations();journalSummary();
  }
  const receiving=()=>describeReceiving(identity,scan);
  // Recipients are nzk v3 addresses or their descriptors.
  function recipientOf(input){
    try{
      if(typeof input==='string'&&input.trim()[0]!=='{')return decodeC7Address(input.trim(),pool);
      const value=typeof input==='string'?JSON.parse(input):input;
      if(!isC7Descriptor(value))throw Error('not a version 3 descriptor');
      return decodeC7Address(encodeC7Address(value,network),pool);
    }catch(e){throw Error(`Recipient is not a C7 private address of this pool (${e?.reason??e?.message??e})`);}
  }
  function cancel(){epoch++;controller?.abort();closeViewTags();identity?.lock();identity=null;scan=null;journal=null;for(const c of calls.values())c.reject(Error('C7 worker: cancelled/locked'));calls.clear();}
  // What a scan says, for the host: balances and states, never records, plaintext notes, paths or nullifiers.
  function postScan(result){
    const heldCms=new Set(reservations.map(r=>r.cm)),heldNfs=new Set(reservations.map(r=>r.nf));
    // A note is offered for payment only when the spends of the pool are verified.
    for(const n of result.notes){n.reserved=heldCms.has(hex(n.cm))||heldNfs.has(hex(n.nf));n.spendable=!n.reserved&&!!n.root&&result.status.readyToPay;}
    // Read-only recovery is possible without the pending-operation journal.
    // Never offer spendable notes until reservations can be reconciled safely.
    if(durableJournal&&!journal)for(const n of result.notes){n.reserved=true;n.spendable=false;}
    result.spendableAtomic=String(result.notes.filter(n=>n.spendable).reduce((v,n)=>v+BigInt(n.amountAtomic),0n));
    post({type:'scan',result:{historyReady:!durableJournal||!!journal,status:{...result.status},tip:result.tip,statePoint:result.statePoint,reserveAtomic:result.reserveAtomic,
      balanceAtomic:result.balanceAtomic,spendableAtomic:result.spendableAtomic,notes:result.notes.map(n=>({cm:hex(n.cm),amountAtomic:n.amountAtomic,spendable:n.spendable,reserved:n.reserved}))},
      addresses:describeReceiving(identity,result)});
  }
  const stageText=p=>p.phase==='state'?`Reading the sealed ${generation} pool history: part ${p.chunk} of ${p.chunks}`
    :p.phase==='rows'?(p.strategy==='blocks'?`Reading ${generation} block ${p.height} / ${p.target}`:`Checking pool operation at block ${p.height} (chain snapshot ${p.target})`)
    :p.phase==='reorganized'?'The chain changed: reading the pool again from the last common block'
    :p.phase==='sealed'?`Sealing ${generation} pool history part ${p.chunk}`
    :p.phase==='detecting'?`Looking for this wallet's notes in older pool history: part ${p.chunk} of ${p.chunks}`
    :p.phase==='verifying'?'Checking the scanned chain'
    :p.phase==='spends'?'Verifying the spends of the pool'
    :p.phase==='complete'?`${generation} synchronized through block ${p.height}`:`Reading confirmed ${generation} pool history`;
  /** A scan. `detectionBudgetMs` bounds the time spent looking for this wallet's notes in older pool history: the
   * result says whether that search is complete, and the next scan goes on from where this one stopped. */
  async function refresh(token,{detectionBudgetMs=Infinity}={}){
    if(durableJournal&&journal){await journal.reload();reservations=journal.reservations();}
    post({type:'stage',message:`Reading confirmed ${generation} pool history`});
    const recovered=await scanC7Pool({rpc:(m,p)=>rpc(m,p,token),deployment:pinned,identity,reserved:reservations,chunkSource,pool:poolState,birthHeight:await birthOf(token),viewTags:viewTagPool(),detectionBudgetMs,
      checkpointStore:durableJournal?{read:key=>storage('journal-read',key,{},token),compareAndSwap:(key,expected,replacement)=>storage('journal-write',key,{expected,replacement},token),
        // The host answers null when its store keeps every entry.
        remove:async key=>{const removed=await storage('journal-remove',key,{},token);if(removed!==true&&removed!==null)throw Error('C7 host store removal');return removed===true;}}:undefined,
      signal:controller.signal,
      // The balance as read, before the spends of the pool are verified: the host shows it while they are.
      onState:result=>{live(token);postScan(result);},
      onProgress:p=>{live(token);post({type:'stage',message:stageText(p),progress:structuredClone(p)});}});
    live(token);scan=recovered;
    post({type:'stage',message:'Updating encrypted operation history'});
    if(durableJournal&&journal){await journal.reconcile(scan);reservations=journal.reservations();journalSummary();}
    postScan(scan);
  }
  /** The height before which no note of this wallet can be: the birth block of the history while it is still in the
   * chain, else the one given with the words, else none (every chunk is searched). */
  async function birthOf(token){
    const birth=durableJournal?journal?.birth:null;
    if(!birth)return birthHeight;
    let hash=null;try{hash=await rpc('getblockhash',[birth.height],token);}catch{live(token);}
    return hash===birth.hash?birth.height:null;
  }
  /** The paths of notes to spend, under the root they are spendable under. */
  async function withPaths(notes,token){for(const n of notes){await scan.notePath(n);live(token);}return notes;}
  async function load(path,token){
    const result=await loadVerifiedArtifact({path,artifacts,fetchArtifact:fetcher,maxBytes:maxArtifactBytes,
      onProgress:percent=>{live(token);post({type:'stage',message:`Loading ${path} · ${percent}%`});}});
    live(token);return result;
  }
  async function prepare(data,token){
    if(!identity)throw Error('C7 worker: unlock first');if(durableJournal&&!journal)throw Error('C7 operation history required before preparing; restore or explicitly create it');if(!snarkjs)throw Error('C7 worker: snarkjs required');
    // A payment does not wait for older pool history to be searched for notes: the notes found so far can be spent
    // once the spends of the pool are verified. Scans requested by the host go on with that search.
    await refresh(token,PAYING);
    const options={manifest,fee:data.fee};let plan;
    if(data.action==='join'){
      if(!Array.isArray(data.notes)||data.notes.length!==2||data.notes[0]===data.notes[1])throw Error("Two distinct notes required");
      const consumed=data.notes.map(cm=>scan.notes.find(n=>hex(n.cm)===cm&&n.spendable));
      if(consumed.some(n=>!n)||hex(consumed[0].root)!==hex(consumed[1].root))throw Error("Two mature owned notes under one root required");
      await withPaths(consumed,token);
      plan=identity.prepareC7Join(joinWallet,{...options,consumed});plan.operation="J2";
    }else
    if(data.action==='deposit') {
      plan=identity.prepareC7Deposit(wallet,{...options,amountAtomic:data.amountAtomic,funding:unhex(data.funding,36),fundingValue:data.fundingValue,
        ...(data.recipient===undefined?{}:{recipient:recipientOf(data.recipient)})});
    }else{
      const consumed=scan.notes.find(n=>hex(n.cm)===data.note&&n.spendable);
      if(!consumed)throw Error('C7 worker: selected note is unavailable, immature or reserved');
      await withPaths([consumed],token);
      if(data.action==='withdraw')plan=identity.prepareC7Withdrawal(wallet,{...options,consumed,amountAtomic:data.amountAtomic,payoutScript:unhex(data.payoutScript)});
      else if(data.action==='transfer') {
        if(!Array.isArray(data.recipients)||data.recipients.length<1||data.recipients.length>3)throw Error('C7 worker: one to three recipients required');
        const outputs=data.recipients.map(r=>({amountAtomic:r.amountAtomic,recipient:recipientOf(r.recipient)}));
        const remainder=money(consumed.amountAtomic)-money(options.fee)-outputs.reduce((n,o)=>n+money(o.amountAtomic),0n);
        if(remainder<0n)throw Error('C7 worker: insufficient selected note');
        if(remainder>0n)outputs.push({amountAtomic:String(remainder),isChange:true});
        if(outputs.length>3)throw Error('C7 worker: maximum three outputs including change');
        plan=identity.prepareC7Transfer(wallet,{...options,consumed,operation:'T'+outputs.length,outputs});
      }else throw Error('C7 worker: unsupported action');
    }
    live(token);if(!artifacts.forms[plan.operation])throw Error("C7 missing operation parameters");
    // The fee must pay the network for the transaction with its Poseidon work
    // (NIP-028), at the node's minimum relay fee or at data.feeRatePerKvB:
    // checked before anything is reserved or proven.
    const txForm=plan.operation==='W'?(plan.created?.length?'W_partial_change':'W_partial_no_change'):undefined;
    assertPoolFee(plan.operation,data.fee,{form:txForm,...(data.feeRatePerKvB===undefined?{}:{feeRatePerKvB:data.feeRatePerKvB})});
    let operationId;
    if(durableJournal)operationId=await journal.reserve({action:data.action,resources:plan.resources,funding:data.action==='deposit'?data.fundingPoint:undefined});
    live(token);const form=artifacts.forms[plan.operation];
    const wasm=await load(form.wasm,token),zkey=await load(form.zkey,token),vk=JSON.parse(new TextDecoder().decode(await load(form.vk,token)));
    const result=await (data.action==='join'?joinWallet:wallet).prove(plan,{api:snarkjs,wasm,zkey,vk,signal:controller.signal,stage:message=>{live(token);post({type:'stage',message});}});
    live(token);
    // Publishing this packet creates exposure, even if a service later drops
    // it. Keep the consumed note reserved until a confirmed competing spend.
    if(buildTransactions){
      // Proof generation may take minutes. Rescan without exposing the packet
      // and relocate against the current confirmed state before persisting it.
      await refresh(token,PAYING);
      result.transaction=await buildC7Transaction({packet:result.packet,scan,manifest,deployment:pinned,funding:await fundingCoin(data.fundingPoint,result.packet,token)});live(token);
    }
    if(durableJournal){await journal.prepared(operationId,result);journalSummary();}else reservations.push(...plan.resources);
    post({type:'prepared',result:{...result,operationId,...(!durableJournal?{resources:structuredClone(plan.resources)}:{}),requiresDurableJournal:true}});
  }
  async function fundingCoin(point,packet,token){
    const p=readC7Packet(packet,{manifest});if(p.operation!=='D')return undefined;
    const chosen=point??(hex(p.funding.slice(0,32).reverse())+':'+new DataView(p.funding.buffer,p.funding.byteOffset+32,4).getUint32(0,true));
    const [txid,index]=chosen.split(':');
    if(hex(c7Outpoint(chosen))!==hex(p.funding))throw Error('C7 funding point mismatch');
    const coin=await rpc('gettxout',[txid,Number(index),true],token);live(token);
    if(!coin||coin.confirmations<1)throw Error('C7 confirmed funding coin unavailable');
    return {point:chosen,valueAtomic:String(rpcAmountToSatoshis(coin.value)),script:coin.scriptPubKey.hex};
  }
  async function rebuild(id,token){
    if(!journal)throw Error('C7 journal must be open');await refresh(token,PAYING);
    const op=journal.operation(id),packet=unhex(op.packet),p=readC7Packet(packet,{manifest}),form=artifacts.forms[p.operation];
    const vk=JSON.parse(new TextDecoder().decode(await load(form.vk,token)));
    if(JSON.stringify(op.publicSignals)!==JSON.stringify(p.publics.map(b=>String(BigInt('0x'+hex(b)))))||!await snarkjs.groth16.verify(vk,op.publicSignals,op.proof)||hex(c7ProofBytes(op.proof))!==hex(p.proof))throw Error('C7 stored proof mismatch');
    live(token);const transaction=await buildC7Transaction({packet,scan,manifest,deployment:pinned,funding:await fundingCoin(op.funding,packet,token)});live(token);
    await journal.edit(v=>{const o=v.operations.find(o=>o.id===id);o.transaction=transaction;delete o.signed;});live(token);
    journalSummary();post({type:'prepared',result:{operationId:id,packet,packetId:op.packetId,transaction,requiresDurableJournal:true}});
  }
  async function recordSigned(data,token){
    if(!journal)throw Error('C7 journal must be open');await journal.reload();const op=journal.operation(data.id);
    const original=readC7RawTransaction(op.transaction.raw),signed=readC7RawTransaction(data.raw),i=op.transaction.funding?.index;
    const shape=t=>JSON.stringify({version:t.version,locktime:t.locktime,outputs:t.outputs,refs:t.refs,inputs:t.inputs.map((n,index)=>({...n,...(index===i?{scriptSig:'',witness:[]}:{} )}))});
    if(shape(original)!==shape(signed)||c7Intent(data.raw,pinned).operationId!==op.transaction.intent.operationId)throw Error('C7 signed transaction changed private intent');
    if(i!==undefined){
      const input=signed.inputs[i],script=op.transaction.funding.script;
      if(script.startsWith('76a914')){
        const b=unhex(input.scriptSig),n=b[0];if(n<9||n>73||b.length<n+2||b[n]!==1||input.witness.length)throw Error('C7 funding must use SIGHASH_ALL');
      }else{const signature=input.witness[1];if(!signature||!signature.endsWith('01')||!['01','02'].includes(input.witness[0]))throw Error('C7 funding must use SIGHASH_ALL');}
    }else if(data.raw!==op.transaction.raw)throw Error('C7 spend needs no transparent signature');
    await journal.edit(v=>{v.operations.find(o=>o.id===data.id).signed={raw:data.raw,txid:signed.txid};});live(token);
    post({type:'signed',result:{operationId:data.id,raw:data.raw,txid:signed.txid,inputPoints:op.transaction.inputPoints}});journalSummary();
  }
  scope.onmessage=async({data})=>{
    if(stopped)return;
    if(data?.type==='rpc-result'||data?.type==='journal-result') {
      const c=calls.get(data.id);if(!c)return;calls.delete(data.id);
      if(c.token!==epoch)c.reject(Error('C7 worker: stale RPC'));
      else data.error!==undefined&&data.error!==null?c.reject(Error(String(data.error)||'C7 host request failed')):c.resolve(data.result);
      return;
    }
    if(data?.type==='lock'){cancel();post({type:'done'});return;}
    if(busy){post({type:'error',message:'C7 worker: another operation is running'});return;}
    busy=true;controller=new AbortController();const token=epoch;
    try{
      data=structuredClone(data);
      if(singleThread){Object.defineProperty(scope.navigator??{},'hardwareConcurrency',{value:1,configurable:true});scope.Worker=undefined;}
      if(data.type==='create'||data.type==='restore')throw Error('C7 worker: the private wallet is derived from the wallet words');
      if(data.type==='derive') {
        closeViewTags();identity?.lock();identity=null;scan=null;journal=null;
        // The height the wallet words were made at, when the application knows it: older pool history is not
        // searched for this wallet's notes.
        if(data.birthHeight!==undefined&&data.birthHeight!==null&&!(Number.isSafeInteger(data.birthHeight)&&data.birthHeight>=0))throw Error('C7 worker: birth height');
        birthHeight=data.birthHeight??null;
        const next=await C7WalletIdentity.fromMnemonic({...pool,mnemonic:data.mnemonic,passphrase:data.passphrase??'',family:data.family,
          zkPassphrase:data.zkPassphrase??'',account:data.account,gap:data.gap,issued:data.issued});
        try{live(token);}catch(e){next.lock();throw e;}identity=next;
        post({type:'identity',recipient:identity.recipient(),backup:identity.backupJson(),addresses:receiving()});
      }else if(data.type==='journal-open'){await openJournal(data,token);}
      else if(data.type==='journal-backup'){if(!journal)throw Error('C7 journal required');post({type:'backup',result:{...journal.backup(),identityBackup:identity.backupJson()}});}
      else if(data.type==='rebuild'){await rebuild(data.id,token);}
      else if(data.type==='record-signed'){await recordSigned(data,token);}
      else if(data.type==='record-broadcast'){if(!journal)throw Error('C7 journal required');await journal.edit(v=>{const o=v.operations.find(o=>o.id===data.id);if(!o?.signed||o.outcome)throw Error('C7 signed operation required');o.attempts.push({txid:o.signed.txid,raw:o.signed.raw});});journalSummary();}
      else if(data.type==='release-draft'){if(!journal)throw Error('C7 journal required');await journal.releaseDraft(data.id);journalSummary();}
      else if(data.type==='scan') {
        if(!identity)throw Error('C7 worker: unlock first');
        const budget=data.detectionBudgetMs??Infinity;
        if(budget!==Infinity&&!(Number.isFinite(budget)&&budget>=0))throw Error('C7 worker: detection budget');
        await refresh(token,{detectionBudgetMs:budget});
      }
      else if(data.type==='forget-birth') {
        // «Search from the start»: from the next scan on, the notes of this wallet are looked for in the whole pool
        // history, the chunks before the birth block included.
        if(!identity)throw Error('C7 worker: unlock first');
        birthHeight=null;
        if(durableJournal&&journal?.birth){await journal.forgetBirth();live(token);}
      }
      else if(data.type==='prepare')await prepare(data,token);
      else if(data.type==='new-address') {
        if(!identity)throw Error('C7 worker: unlock first');
        if(durableJournal&&!journal)throw Error('C7 journal required');
        identity.issueNext({force:!!data.force});if(durableJournal){await journal.edit(v=>{v.issued=identity.issued;});}post({type:'addresses',recipient:identity.recipient(),addresses:receiving()});
      }else throw Error('C7 worker: unknown request');
      live(token);post({type:'done'});
    }catch(e){if(!stopped&&token===epoch)post({type:'error',message:e instanceof Error?e.message:String(e)});}
    finally{busy=false;controller=null;}
  };
  return {stop(){cancel();stopped=true;scope.onmessage=null;}};
}
