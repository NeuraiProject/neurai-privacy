/* Encrypted private-operation journal. CAS prevents cross-tab reservations.
 * An exported packet never expires locally. Only a confirmed spend closes its
 * reservation, and a reorganization may reopen it. No keys or plaintext notes.
 */
import {sha256} from '@noble/hashes/sha2.js';
import {c7Hex as hex,c7Unhex as unhex,readC7Packet} from './c7-transaction.js';
// The journal type keeps its C6 name so existing histories stay readable.
const TYPE='neurai-c6-private-journal-v1';
const hash=v=>typeof v==='string'&&/^[0-9a-f]{64}$/.test(v);
// The block the wallet words were made after, when the application made them: no note of this wallet is older.
const birthOk=b=>b===undefined||b===null||(Number.isSafeInteger(b?.height)&&b.height>=0&&hash(b.hash)&&Object.keys(b).length===2);
const fail=()=>{throw Error('C7 private journal: invalid or mismatched history');};
export class C7PrivateJournal {
  constructor({identity,genesis,commitment,read,compareAndSwap,assertLive=()=>{},packetOptions={}}){
    if(!hash(genesis)||!hash(commitment)||!identity||!read||!compareAndSwap)fail();
    Object.assign(this,{identity,genesis,commitment,read,compareAndSwap,assertLive,packetOptions:structuredClone(packetOptions)});
    this.key=identity.checkpointStoreId()+':'+genesis+':'+commitment;this.cipher=null;this.value=null;
  }
  validate(value){
    if(value?.type!==TYPE||value.genesis!==this.genesis||value.commitment!==this.commitment||!Number.isSafeInteger(value.revision)||value.revision<0||!Array.isArray(value.operations)||value.operations.length>256||!birthOk(value.birth)||JSON.stringify(value).length>4000000)fail();
    const ids=new Set();
    for(const op of value.operations){
      if(!hash(op.id)||ids.has(op.id)||!['deposit','transfer','withdraw','join'].includes(op.action)||!['draft','prepared'].includes(op.phase)||!Array.isArray(op.resources)||op.resources.length>2)fail();ids.add(op.id);
      for(const r of op.resources)if(!hash(r.cm)||!hash(r.nf))fail();
      if(op.funding&&!/^[0-9a-f]{64}:[0-9]+$/.test(op.funding))fail();
      if(op.phase==='prepared'){
        if(!hash(op.packetId)||!op.proof||!Array.isArray(op.publicSignals)||!op.transaction)fail();
        const p=readC7Packet(unhex(op.packet),this.packetOptions);
        if(p.packetId!==op.packetId||hex(p.network)!==this.genesis||hex(p.pool)!==this.commitment)fail();
      }
    }
    return value;
  }
  /** Opens the history kept in the store, or the encrypted backup when there is none, or with `create` a new one.
   * `birth` ({height, hash}) goes into a new history only: the block the application made the wallet words after. */
  async open({create=false,backup,birth=null}={}){
    if(!birthOk(birth))throw Error('C7 private journal: birth block');
    this.assertLive();const cipher=await this.read(this.key);this.assertLive();
    if(cipher!==null){
      if(backup)throw Error('C7 private journal: refusing to replace existing history');
      this.value=this.validate(this.identity.openCheckpoint(cipher));this.cipher=cipher;return;
    }
    if(backup){this.value=this.validate(this.identity.openCheckpoint(backup));this.cipher=null;await this.write(this.value);return;}
    // NeuraiWallet and the web wallet recognise this text with startsWith('C6 private journal missing');
    // it changes to C7 when the C6 aliases are removed.
    if(!create)throw Error('C6 private journal missing: restore the encrypted backup or explicitly create a new history');
    this.cipher=null;await this.write({type:TYPE,genesis:this.genesis,commitment:this.commitment,revision:0,issued:0,operations:[],...(birth?{birth:{height:birth.height,hash:birth.hash}}:{})});
  }
  async reload(){
    this.assertLive();const cipher=await this.read(this.key);this.assertLive();
    if(cipher===null)throw Error('C7 private journal disappeared; restore history before operating');
    this.value=this.validate(this.identity.openCheckpoint(cipher));this.cipher=cipher;return this.value;
  }
  async write(value){
    this.assertLive();this.validate(value);const replacement=this.identity.sealCheckpoint(value),expected=this.cipher;
    const changed=await this.compareAndSwap(this.key,expected,replacement);this.assertLive();
    if(!changed)throw Error('C7 private journal changed in another tab; rescan before retrying');
    this.cipher=replacement;this.value=structuredClone(value);
  }
  async edit(fn){await this.reload();const value=structuredClone(this.value);fn(value);value.revision++;await this.write(value);}
  reservations(){if(!this.value)throw Error('C7 private journal must be opened');return this.value.operations.filter(o=>!o.outcome).flatMap(o=>o.resources);}
  async reserve({action,resources,funding}){
    const id=hex(sha256(crypto.getRandomValues(new Uint8Array(32))));
    await this.edit(v=>{
      const live=v.operations.filter(o=>!o.outcome);
      if(live.some(o=>resources.some(r=>o.resources.some(s=>s.cm===r.cm||s.nf===r.nf))||(funding&&o.funding===funding)))throw Error('C7 private journal: note or funding coin already reserved');
      v.operations.push({id,action,phase:'draft',resources:structuredClone(resources),...(funding?{funding}:{}),attempts:[]});
    });return id;
  }
  async prepared(id,result){
    await this.edit(v=>{
      const op=v.operations.find(o=>o.id===id);if(!op||op.phase!=='draft')fail();
      Object.assign(op,{phase:'prepared',packet:hex(result.packet),packetId:result.packetId,proof:result.proof,publicSignals:result.publicSignals,transaction:result.transaction});
      // The pool had this many transitions when the packet was first placed: the one that confirms it comes after.
      const since=result.transaction?.poolSequence;if(Number.isSafeInteger(since)&&since>=0)op.since=since;
    });
  }
  async releaseDraft(id){await this.edit(v=>{const i=v.operations.findIndex(o=>o.id===id);if(i<0||v.operations[i].phase!=='draft')throw Error('An exposed C7 packet cannot be cancelled locally');v.operations.splice(i,1);});}
  /** Marks each operation confirmed, conflicted (a note it spends was spent by another transition) or pending, from
   * a scan of the pool (scanC7Pool). */
  async reconcile(scan){
    // A transition confirms the operation that spends the same notes and creates the same commitments: no one else
    // can prove either. A withdrawal without change has only its nullifier.
    const stale=Symbol('stale');
    for(let attempt=0;;attempt++){
      const found=new Map(),slot=op=>op.id+'/'+(op.packetId??'');
      for(const op of (await this.reload()).operations){
        const from=Number.isSafeInteger(op.since)?op.since:0;let confirmed=null,spent=false;
        if(op.transaction){const p=readC7Packet(unhex(op.packet),this.packetOptions);confirmed=await scan.transitionWith({nfs:p.nfs.map(hex),cms:p.cms.map(hex),from});}
        if(!confirmed)for(const r of op.resources)if(await scan.spentNullifier(r.nf,{from})){spent=true;break;}
        found.set(slot(op),{confirmed,spent});this.assertLive();
      }
      try{
        await this.edit(v=>{for(const op of v.operations){
          const f=found.get(slot(op));if(!f)throw stale;
          // A transition sealed long ago may be known without its txid: the one found before stays.
          const before=op.outcome==='confirmed'?op.confirmedBy??null:null;
          op.outcome=f.confirmed?'confirmed':f.spent?'conflicted':null;
          op.confirmedBy=f.confirmed?f.confirmed.txid??before:null;
        }});
        return;
      }catch(e){if(e!==stale||attempt>=3)throw e;}
    }
  }
  operation(id){const op=this.value?.operations.find(o=>o.id===id);if(!op||op.phase!=='prepared'||op.outcome)throw Error('C7 operation is unavailable or already confirmed');return structuredClone(op);}
  summaries(){return this.value.operations.map(o=>({id:o.id,action:o.action,phase:o.phase,outcome:o.outcome??null,confirmedBy:o.confirmedBy??null,txid:o.signed?.txid??o.transaction?.txid??null}));}
  /** The block the wallet words were made after ({height, hash}), or null when the history does not know it. */
  get birth(){return this.value?.birth?{...this.value.birth}:null;}
  /** Forgets the birth block: the notes of the wallet are looked for in the whole pool history again. */
  async forgetBirth(){await this.edit(v=>{delete v.birth;});}
  backup(){if(!this.cipher)throw Error('C7 journal not open');return {type:TYPE,genesis:this.genesis,commitment:this.commitment,cipher:this.cipher};}
}
