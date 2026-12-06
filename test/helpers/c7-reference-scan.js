/* The scanner of version 0.4.3, kept as the reference the scanner by parts is compared with. It reads every transition
 * from the birth of the pool each time: c7-compact-v1 rows and NPC1 chunks, or the transactions. */
/** C7 XNA TEST scanning from an application-pinned birth and a trusted fully
 * validating archival RPC. This is not SPV or a replacement for consensus.
 * Read the state thread in pages (getprivacypoolupdates) when the node serves
 * them, as compact rows if it can, with the buried part of the history taken
 * from sealed chunks; else follow confirmed state spends with the spent index.
 * Block replay remains a checked fallback. Never publish a partial balance on
 * failure.
 */
import {C7ScanSnapshot} from './c7-scan-snapshot.js';
import {C7ScanCheckpoint} from './c7-scan-checkpoint.js';
import { sha256 } from '@noble/hashes/sha2.js';
import { decodeField, encodeField, poseidonBytes, poseidonPermutation } from '../../src/poseidon.js';
import { decodeC7Publication } from '../../src/c7-publication.js';
import { C7_PROFILE, C7_COMPACT_RECORD_BYTES, c7CompactRecord } from '../../src/c7.js';
import { readC7RawTransaction } from '../../src/c7-raw-transaction.js';
import { validateC7Deployment, c7Intent } from '../../src/c7-deployment.js';
const hex=b=>Array.from(b,v=>v.toString(16).padStart(2,'0')).join('');
function demand(ok,why){if(!ok)throw Error('C7 scan: '+why);}
function unhex(s){demand(typeof s==='string'&&/^(?:[0-9a-f]{2})*$/.test(s),'canonical hex');return Uint8Array.from(s.match(/../g)??[],v=>parseInt(v,16));}
function concat(...parts){const out=new Uint8Array(parts.reduce((n,p)=>n+p.length,0));let at=0;for(const p of parts){out.set(p,at);at+=p.length;}return out;}
const same=(a,b)=>hex(a)===hex(b);
function compact(n){if(n<253)return Uint8Array.of(n);return Uint8Array.of(253,n&255,n>>8);}
function tagged(tag,value){const t=sha256(new TextEncoder().encode(tag));return sha256(concat(t,t,value));}
function control(script,raw,C){
  const path=unhex(raw);demand(path[0]===1&&path.length>=1&&(path.length-1)%32===0&&path.length<=1+32*128,'MAST control shape');
  const bytes=unhex(script);let root=tagged('NeuraiAuthLeaf',concat(Uint8Array.of(1),compact(bytes.length),bytes));
  for(let at=1;at<path.length;at+=32){const other=path.slice(at,at+32);root=tagged('NeuraiAuthBranch',hex(root)<hex(other)?concat(root,other):concat(other,root));}
  demand(hex(tagged('NeuraiAuthScript',concat(Uint8Array.of(4,0),root)))===C,'MAST commitment');
}
function opening(value){
  const b=unhex(value);demand(b.length===145,'state opening length');
  for(const at of [0,32,64,109])decodeField(b.slice(at,at+32));
  const view=new DataView(b.buffer,b.byteOffset,b.byteLength);
  demand(b[108]===0||b[108]===1,'state mode');
  return {root:b.slice(0,32),notes:view.getUint32(96,true),nfs:view.getUint32(100,true),seen:view.getUint32(104,true),mode:b[108],history:view.getUint32(141,true)};
}
const pair=(a,b)=>encodeField(poseidonPermutation([0n,decodeField(a),decodeField(b)])[0]);
/** The node's pool_id for a birth outpoint (getprivacypoolupdates cursors):
 * double SHA-256 of the transport tag, the genesis and the birth outpoint. */
export function c7PoolTransportId(genesis,outpoint){
  demand(/^[0-9a-f]{64}$/.test(genesis)&&/^[0-9a-f]{64}:\d{1,10}$/.test(outpoint),'pool transport id inputs');
  const [txid,vout]=outpoint.split(':'),tag=new TextEncoder().encode('Neurai/privacy-pool/transport/v1'),n=Number(vout);
  demand(n<=0xffffffff,'pool transport id inputs');
  const body=concat(Uint8Array.of(tag.length),tag,unhex(genesis).reverse(),unhex(txid).reverse(),Uint8Array.of(n&255,(n>>>8)&255,(n>>>16)&255,n>>>24));
  return hex(sha256(sha256(body)).reverse());
}
class NoteTree{
  constructor(source){
    if(source){this.zeros=source.zeros;this.levels=source.levels.map(m=>new Map(m));this.count=source.count;return;}
    this.zeros=[encodeField(0n)];for(let i=0;i<32;i++)this.zeros.push(pair(this.zeros[i],this.zeros[i]));
    this.levels=Array.from({length:33},()=>new Map());this.count=0;
  }
  snapshot(){return {count:this.count,zeros:this.zeros,levels:this.levels.map(m=>[...m])};}
  static restore(value){
    demand(value&&Number.isSafeInteger(value.count)&&value.count>=0&&value.count<0xffffffff,'saved note count');
    demand(Array.isArray(value.zeros)&&value.zeros.length===33&&Array.isArray(value.levels)&&value.levels.length===33,'saved tree shape');
    for(const v of value.zeros)demand(v instanceof Uint8Array&&v.length===32&&decodeField(v)>=0n,'saved zero field');
    const result=Object.create(NoteTree.prototype);result.zeros=value.zeros;result.count=value.count;
    result.levels=value.levels.map((rows,level)=>{
      demand(Array.isArray(rows)&&rows.length===Math.ceil(value.count/2**level),'saved tree width');
      const map=new Map();for(const [i,v] of rows){demand(Number.isSafeInteger(i)&&i>=0&&i<rows.length&&!map.has(i)&&v instanceof Uint8Array&&v.length===32&&decodeField(v)>=0n,'saved node');map.set(i,v);}return map;
    });return result;
  }
  get(level,index){return this.levels[level].get(index)??this.zeros[level];}
  get root(){return this.get(32,0);}
  append(cm){
    demand(this.count<0xffffffff&&decodeField(cm)!==0n,'note allocation');
    let i=this.count++;this.levels[0].set(i,cm.slice());
    for(let level=0;level<32;level++){const p=Math.floor(i/2);this.levels[level+1].set(p,pair(this.get(level,p*2),this.get(level,p*2+1)));i=p;}
  }
  path(index){
    demand(Number.isInteger(index)&&index>=0&&index<this.count,'note position');
    const out=[];let at=index;for(let i=0;i<32;i++){out.push(this.get(i,at%2?at-1:at+1).slice());at=Math.floor(at/2);}return out;
  }
}
const forms=['D0','D1','T1','T2','T3','W_partial_no_change','W_partial_change','W_full_no_change','J2'];
/** Layout of the rows that getprivacypoolupdates returns with {"format": "compact"}. */
export const C7_COMPACT_FORMAT='c7-compact-v1';
const MAX_ROW_BYTES=1+4+32+3*(32+C7_COMPACT_RECORD_BYTES);
/** Reads a compact row: the form (1 byte), the index of the historical root (4 bytes, little-endian, absent in a
 * deposit), the nullifiers and the commitments (32 bytes each) and one 148-byte record per commitment. */
export function decodeC7CompactRow(row){
  demand(row instanceof Uint8Array&&row.length>=1&&row[0]<forms.length,'compact row form');
  const form=forms[row[0]],deposit=form[0]==='D',join=form==='J2';
  const created=deposit||join||form==='W_partial_change'?1:/^T[1-3]$/.test(form)?Number(form[1]):0,spent=deposit?0:join?2:1;
  let at=deposit?1:5;
  demand(row.length===at+32*(spent+created)+C7_COMPACT_RECORD_BYTES*created,'compact row length');
  const take=size=>row.slice(at,at+=size),list=(count,size)=>Array.from({length:count},()=>take(size));
  const rootIndex=deposit?null:new DataView(row.buffer,row.byteOffset,row.byteLength).getUint32(1,true);
  const nfs=list(spent,32),cms=list(created,32);
  demand([...nfs,...cms].every(v=>decodeField(v)!==0n)&&new Set(nfs.map(hex)).size===nfs.length,'compact row values');
  return {form,rootIndex,nfs,cms,records:list(created,C7_COMPACT_RECORD_BYTES)};
}
/** Reads a chunk of the pool history (getprivacypoolchunk, or the same bytes from a file): a header with the name of
 * the row layout, the pool id, the index of the chunk and the SHA-256 of the chunk before it, and then the height,
 * the txid and the compact row of each transition. The pool id and the txids are returned as the RPC prints them. */
export function decodeC7PoolChunk(chunk){
  demand(chunk instanceof Uint8Array&&chunk.length>=5&&hex(chunk.subarray(0,4))==='4e504331','pool chunk magic');
  const view=new DataView(chunk.buffer,chunk.byteOffset,chunk.byteLength),shown=b=>hex(b.slice().reverse());
  let at=5+chunk[4];demand(chunk.length>=at+72,'pool chunk header');
  const format=String.fromCharCode(...chunk.subarray(5,at)),poolId=shown(chunk.subarray(at,at+32)),index=view.getUint32(at+32,true);
  const previous=hex(chunk.subarray(at+36,at+68)),count=view.getUint32(at+68,true),rows=[];at+=72;
  for(let i=0;i<count;i++){
    demand(chunk.length>=at+38,'pool chunk row');
    const height=view.getUint32(at,true),txid=shown(chunk.subarray(at+4,at+36)),length=view.getUint16(at+36,true);at+=38;
    demand(chunk.length>=at+length,'pool chunk row');
    rows.push({height,txid,row:chunk.slice(at,at+=length)});
  }
  demand(at===chunk.length,'pool chunk length');
  return {format,poolId,index,previous,rows};
}
/** Largest chunk file that c7PoolChunkFiles reads: 1024 rows of the longest form take 630 kB. */
export const MAX_C7_POOL_CHUNK_BYTES=1048576;
/** A `chunkSource` for scanC7Pool that reads the files contrib/privacypool/export_chunks.py writes: `<hash>.bin`
 * under `baseUrl`, or whatever `fetchChunk(name)` answers. A file that is missing or too long is no chunk, and the
 * scanner asks the node for it. */
export function c7PoolChunkFiles({baseUrl,fetchChunk,maxBytes=MAX_C7_POOL_CHUNK_BYTES}={}){
  demand(typeof fetchChunk==='function'||typeof baseUrl==='string','chunk files location');
  demand(Number.isSafeInteger(maxBytes)&&maxBytes>0,'chunk files limit');
  const get=fetchChunk??(name=>fetch(new URL(name,baseUrl)));
  return async({hash:name})=>{
    const response=await get(name+'.bin');
    if(!response?.ok)return null;
    if(!response.body?.getReader){const whole=new Uint8Array(await response.arrayBuffer());return whole.length<=maxBytes?whole:null;}
    const reader=response.body.getReader(),parts=[];let size=0;
    for(;;){
      const {value,done}=await reader.read();
      if(done)break;
      if((size+=value.length)>maxBytes){await reader.cancel();return null;}
      parts.push(value);
    }
    const bytes=new Uint8Array(size);let at=0;
    for(const part of parts){bytes.set(part,at);at+=part.length;}
    return bytes;
  };
}
const BURN={mainnet:'NbURNXXXXXXXXXXXXXXXXXXXXXXXT65Gdr',testnet:'tBURNXXXXXXXXXXXXXXXXXXXXXXXVZLroy',regtest:'tBURNXXXXXXXXXXXXXXXXXXXXXXXVZLroy'};
/** C7 verifiable birth: the birth spends the UNIQUE emission and sends the owner
 * token NAME! to the network's global burn address. */
function checkC7Birth(tx,d,network){
  demand(/^[0-9a-f]{64}:\d{1,10}$/.test(d.emission),'C7 emission');
  const [txid,vout]=d.emission.split(':');
  demand(tx.vin?.some(i=>i.txid===txid&&i.vout===Number(vout)),'C7 birth must spend the emission');
  const identity=tx.vout?.[0]?.scriptPubKey?.asset?.name;
  demand(typeof identity==='string'&&identity.includes('#'),'C7 birth state carries the identity');
  const owner=identity.slice(0,identity.indexOf('#'))+'!';
  demand(tx.vout.some(o=>o.scriptPubKey?.asset?.name===owner&&JSON.stringify(o.scriptPubKey?.addresses)===JSON.stringify([BURN[network]])),'C7 birth must burn '+owner);
}
function statement(tx,d){
  const w=tx.inputs[0]?.witness;demand(w?.[0]==='10','NoAuth MAST witness');
  const leaf=d.leaves.find(l=>l.script===w.at(-2));demand(leaf&&w.length===leaf.args.length+3,'leaf/witness layout');
  control(leaf.script,w.at(-1),d.commitment);
  const args=Object.fromEntries(leaf.args.map((name,i)=>[name,w[i+1]]));
  const raw=unhex([0,1,2,3,4].map(i=>args['tree'+i]).join(''));
  const form=leaf.form,join=form==='J2',deposit=form.startsWith('D');
  const count=deposit||join||form==='W_partial_change'?1:/^T[1-3]$/.test(form)?Number(form[1]):0;
  const length=join?9824:324+32*count+3144*count+1024*Number(count>0)+(deposit?0:3148);
  demand(raw.length===length&&raw[0]===(join?3:2)&&raw[1]===forms.indexOf(form),'transcript profile/form/length');
  const old=hex(raw.slice(2,147)),next=hex(raw.slice(147,292));
  const nfs=deposit?[]:[raw.slice(292,324),...(join?[raw.slice(324,356)]:[])];
  demand(nfs.every(v=>decodeField(v)!==0n)&&new Set(nfs.map(hex)).size===nfs.length,'distinct nonzero nullifiers');
  let cms=[],records=[];
  if(count){
    const blob=unhex(args.chunk1+args.chunk2);
    if(join){
      // 03 01 || nf0 || nf1 || cm || one 230-byte record || zero padding
      demand(blob.length===4096&&blob[0]===3&&blob[1]===1&&blob[98]===2&&blob.slice(328).every(v=>v===0),'J2 publication');
      demand(nfs.every((nf,i)=>same(nf,blob.slice(2+32*i,34+32*i))),'J2 publication nullifiers');
      cms=[blob.slice(66,98)];records=[blob.slice(98,328)];
    }else{
      const parsed=decodeC7Publication(deposit?'D0':form==='W_partial_change'?'T1':form,blob);
      cms=parsed.cms;records=parsed.records;demand(deposit||same(parsed.nf,nfs[0]),'publication nullifier');
    }
    const offset=join?356:324;
    demand(cms.every((cm,i)=>decodeField(cm)!==0n&&same(cm,raw.slice(offset+32*i,offset+32*(i+1)))),'publication commitment');
  }
  const rootIndex=deposit?null:new DataView(raw.buffer,raw.byteOffset,raw.byteLength).getUint32(join?388:324+32*count,true);
  return {form,old,next,cms,records,nfs,rootIndex,transcript:hex(raw),root:deposit?null:unhex(args.R)};
}

/** Returns private recovered notes; keep this result in the wallet worker.
 * A zero-note birth is required. Optional encrypted prefixes cache validated
 * transactions. Full encrypted snapshots cache trees and recovered notes;
 * their captured block and wallet scope are rechecked on every resume.
 */
async function scanC7PoolMode({rpc,deployment,identity,reserved=[],signal,onProgress,strategy,checkpointStore,historyPageLimit=20,rowsPageLimit=1000,chunkSource,publicTrees,historyFallback=false}){
  const d=validateC7Deployment(deployment);
  demand(Number.isSafeInteger(historyPageLimit)&&historyPageLimit>=1&&historyPageLimit<=1000,'history page limit');
  demand(Number.isSafeInteger(rowsPageLimit)&&rowsPageLimit>=1&&rowsPageLimit<=1000,'rows page limit');
  demand(chunkSource===undefined||typeof chunkSource==='function','chunk source');
  demand(publicTrees===undefined||typeof publicTrees?.scanned==='function','public trees');
  const check=()=>{demand(!signal?.aborted,'cancelled');};check();identity.recipient();
  const capability=await rpc('getblockchaininfo');demand(capability?.zk_portable_tree?.active_for_next_block===true,'portable public-tree rules inactive');
  demand(await rpc('getblockhash',[0])===d.genesis,'wrong genesis');
  const height=await rpc('getblockcount'),tip=await rpc('getblockhash',[height]);
  demand(Number.isSafeInteger(height)&&height>=d.anchor.height&&/^[0-9a-f]{64}$/.test(tip),'tip');
  demand(await rpc('getblockhash',[d.anchor.height])===d.anchor.hash,'birth reorganized');
  const birth=await rpc('getblock',[d.anchor.hash,2]);
  demand(birth.hash===d.anchor.hash&&birth.height===d.anchor.height&&birth.tx?.find(tx=>tx.txid===d.anchor.outpoint.split(':')[0])?.vout?.[0]?.scriptPubKey?.hex===d.anchor.script,'birth UTXO');
  demand(identity.generation==='c7','C7 pool needs a C7 wallet identity');
  checkC7Birth(birth.tx.find(tx=>tx.txid===d.anchor.outpoint.split(':')[0]),d,identity.network);
  let state=d.anchor.opening,point=d.anchor.outpoint,previous=d.anchor.hash,stateScript=d.anchor.script;
  // Block of the transaction that created the current state: the anchor of a pool-history cursor.
  let pointBlock={height:d.anchor.height,hash:d.anchor.hash};
  const anchors=new Map([[d.anchor.height,d.anchor.hash]]);
  let tree=new NoteTree(),roots=[],records=[],nullifiers=new Set(),seen=new Set();const initial=opening(state);
  demand(initial.notes===0&&initial.history===0&&same(initial.root,tree.root),'zero-note birth required');
  let eligible=null,reserveAtomic='0',reserveScript=null,reservePoint=null,events=[],lastPublicationHeight=null;
  // Notes are spendable under the root of the last publication with two confirmations. Publications come in
  // height order, so the live tree is that tree until a younger publication arrives. It is copied then, once,
  // and not on every publication.
  let ripe=false;
  const publishing=h=>{if(ripe&&height-h+1<2){eligible={tree:new NoteTree(tree),root:tree.root.slice(),index:roots.length-1};ripe=false;}};
  const published=h=>{lastPublicationHeight=h;roots.push(tree.root.slice());if(height-h+1>=2)ripe=true;};
  // Compact rows applied since `base`, the last state that was read from its transaction; see settle().
  let unsettled=0,base=null,rowBlock=null;
  let restored=null,startHeight=d.anchor.height,recoveryStart=0;
  const checkpoint=checkpointStore?new C7ScanCheckpoint({store:checkpointStore,identity,deployment:d,assertLive:check}):null;
  const snapshots=checkpointStore?new C7ScanSnapshot({store:checkpointStore,identity,deployment:d,assertLive:check}):null;
  const candidate=snapshots?await snapshots.load():null;
  if(candidate&&Number.isSafeInteger(candidate.tip?.height)&&candidate.tip.height>=d.anchor.height&&candidate.tip.height<=height&&/^[0-9a-f]{64}$/.test(candidate.tip.hash)&&await rpc('getblockhash',[candidate.tip.height])===candidate.tip.hash){
    // Authentication binds this state to this wallet and the entire pinned
    // deployment. Shape checks bound replay cost; the block hash pins ancestry.
    try{
      const restoredTree=NoteTree.restore(candidate.tree),o=opening(candidate.state);
      demand(o.notes===restoredTree.count&&same(o.root,restoredTree.root)&&Array.isArray(candidate.records)&&candidate.records.length===o.notes&&Array.isArray(candidate.roots)&&candidate.roots.length===o.history,'saved state counts');
      demand(candidate.nullifiers.length===o.nfs-initial.nfs&&candidate.seen.length===o.seen-initial.seen&&new Set(candidate.nullifiers).size===candidate.nullifiers.length&&new Set(candidate.seen).size===candidate.seen.length,'saved sets');
      candidate.records.forEach((r,i)=>demand(r.index===i&&r.cm instanceof Uint8Array&&r.cm.length===32&&r.record instanceof Uint8Array&&(r.record.length===230||r.record.length===C7_COMPACT_RECORD_BYTES)&&same(restoredTree.get(0,i),r.cm)&&Number.isSafeInteger(r.height)&&r.height<=candidate.tip.height,'saved record'));
      candidate.roots.forEach(r=>demand(r instanceof Uint8Array&&r.length===32&&decodeField(r)>=0n,'saved historical root'));
      demand(/^[0-9a-f]{64}:0$/.test(candidate.point)&&typeof candidate.stateScript==='string'&&candidate.stateScript.slice(0,-66)===d.anchor.script.slice(0,-66)&&candidate.stateScript.slice(-66,-2)===hex(poseidonBytes(unhex(candidate.state))),'saved state script');
      const mature=candidate.eligible?{...candidate.eligible,tree:NoteTree.restore(candidate.eligible.tree)}:null;
      if(mature)demand(mature.index<candidate.roots.length&&same(mature.root,candidate.roots[mature.index])&&same(mature.root,mature.tree.root),'saved eligible root');
      demand(Array.isArray(candidate.events)&&Array.isArray(candidate.recovered)&&candidate.recovered.every(r=>Number.isSafeInteger(r.position)&&r.position>=0&&r.position<candidate.records.length&&r.owned?.nf instanceof Uint8Array&&r.owned.note instanceof Uint8Array&&typeof r.owned.amountAtomic==='bigint'),'saved recovery');
      restored=candidate;tree=restoredTree;state=candidate.state;point=candidate.point;stateScript=candidate.stateScript;roots=candidate.roots;records=candidate.records;nullifiers=new Set(candidate.nullifiers);seen=new Set(candidate.seen);eligible=mature;events=candidate.events;
      // Snapshots saved before pool-history support have no state block; the spent-index walk resumes them.
      const b=candidate.pointBlock;pointBlock=b&&Number.isSafeInteger(b.height)&&b.height>=d.anchor.height&&b.height<=candidate.tip.height&&/^[0-9a-f]{64}$/.test(b.hash)?{height:b.height,hash:b.hash}:null;
      reserveAtomic=candidate.reserveAtomic;reserveScript=candidate.reserveScript;reservePoint=candidate.reservePoint;lastPublicationHeight=candidate.lastPublicationHeight;startHeight=candidate.tip.height;recoveryStart=records.length;anchors.set(startHeight,candidate.tip.hash);
      if(lastPublicationHeight!==null&&height-lastPublicationHeight+1>=2&&roots.length)ripe=true;
      onProgress?.({height:startHeight,target:height,strategy,phase:'checkpoint'});
    }catch{restored=null;}
  }
  let prefix=checkpoint?await checkpoint.load():[],valid=0;
  // Recheck every cached block against the captured active prefix. A reorg or
  // lower tip discards the affected suffix before any cached balance is used.
  for(const row of prefix){check();if(row.height>height)break;if(!restored||row.height>startHeight){if(await rpc('getblockhash',[row.height])!==row.hash)break;anchors.set(row.height,row.hash);}valid++;}
  if(valid<prefix.length){prefix=prefix.slice(0,valid);await checkpoint.save(prefix);}
  const saved=restored?prefix.filter(r=>r.height<=startHeight):[];let cacheWritable=true;
  if(prefix.length&&!restored)onProgress?.({height:prefix.at(-1).height,target:height,strategy,phase:'resuming'});
  async function confirmLive(coin){
    demand(Number.isSafeInteger(coin.confirmations)&&coin.confirmations>=1&&coin.scriptPubKey?.hex===stateScript,'indexed live state mismatch');
    if(reservePoint){
      const [reserveId,reserveIndex]=reservePoint.split(':');const reserve=await rpc('gettxout',[reserveId,Number(reserveIndex),false]);
      demand(reserve&&reserve.confirmations>=1&&reserve.scriptPubKey?.hex===reserveScript,'indexed live reserve mismatch');
    }
  }
  const [birthTxid,birthVout]=d.anchor.outpoint.split(':'),pool={txid:birthTxid,vout:Number(birthVout)},poolId=c7PoolTransportId(d.genesis,d.anchor.outpoint);
  // A cursor at the current state, pinned to the captured tip. `block` is the block of the transaction that created
  // that state: the one of the last row while rows wait for settle().
  const cursorHere=(block=pointBlock)=>({version:1,pool_id:poolId,position:{txid:point.split(':')[0],vout:Number(point.split(':')[1])},sequence:events.length,anchor:{...block},snapshot:{height,hash:tip},complete:false});
  const pageOf=(page,limit)=>page&&page.pool_id===poolId&&page.genesis===d.genesis&&page.commitment===d.commitment&&page.snapshot?.height===height&&page.snapshot?.hash===tip&&
    typeof page.has_more==='boolean'&&Array.isArray(page.updates)&&page.updates.length<=limit;
  /** The last page must report a complete history that ends at the current state. Confirm the end independently,
   * as the spent-index walk does: the state is unspent, or its spender confirmed after the captured snapshot. */
  async function confirmEnd(page){
    demand(page.history_complete===true&&page.continuation==='matching_state'&&page.current_state?.txid+':'+page.current_state?.vout===point&&page.current_state.script===stateScript,'pool history end');
    const [txid,index]=point.split(':'),coin=await rpc('gettxout',[txid,Number(index),false]);
    if(coin)await confirmLive(coin);
    else{const spent=await rpc('getspentinfo',[{txid,index:Number(index)}]);demand(Number.isSafeInteger(spent?.height)&&spent.height>height,'pool history omitted a confirmed state spend');}
  }
  /** Pages of the confirmed state thread, pinned to the captured tip. Returns
   * false when the node cannot serve them (method, indexes or transport
   * unavailable); the spent-index walk then continues from the current state.
   * Contradictory pages fail closed. */
  async function* poolHistory(){
    if(!pointBlock)return false;
    let cursor=cursorHere();
    // Only "raw" is read from an update. Ask the node to leave out the "witness" member, which repeats
    // data that is inside "raw" and takes about half of each page. A node from before that option
    // rejects the fourth parameter, so a first page that fails is asked for once more without it.
    let options=[{witness:false}],served=false;
    for(;;){
      check();let page;
      try{page=await rpc('getprivacypoolupdates',[pool,cursor,historyPageLimit,...options]);}
      catch{check();if(!served&&options.length){options=[];continue;}return false;}
      served=true;
      demand(pageOf(page,historyPageLimit),'pool history page');
      for(const u of page.updates){
        check();
        demand(u&&u.sequence===events.length+1&&u.input_index===0&&u.spent?.txid+':'+u.spent?.vout===point&&u.state?.txid===u.txid&&u.state?.vout===0&&
          /^[0-9a-f]{64}$/.test(u.txid)&&/^[0-9a-f]{64}$/.test(u.blockhash)&&Number.isSafeInteger(u.height)&&u.height>=pointBlock.height&&u.height<=height&&typeof u.raw==='string','pool history update');
        onProgress?.({height:u.height,target:height,strategy:'pool-history'});
        // The raw transaction is checked like any other: its txid, input 0 and the pinned contract.
        yield {tx:{txid:u.txid,vin:[{txid:u.spent.txid,vout:u.spent.vout}]},h:u.height,rawHex:u.raw,blockHash:u.blockhash};
      }
      if(page.has_more){demand(page.updates.length>0&&page.next_cursor,'pool history progress');cursor=page.next_cursor;continue;}
      await confirmEnd(page);
      return true;
    }
  }
  /** Binds the compact rows applied since the state `base` to the chain. The transaction that created the current
   * state is read and checked as any other. It must say what its row said, and the opening it commits to must
   * count the notes, nullifiers, commitments and roots of every row and carry the root of the note tree that
   * the rows built. The end of the scan then requires that state to be the live one. The value of each nullifier
   * stays unchecked until buildC7Transaction builds the nullifier tree from the events and compares it with that
   * opening. The historical root that each earlier spend named is not checked at all: no tree holds it. */
  async function settle(){
    const txid=point.split(':')[0],last=events.at(-1);
    const hexRaw=await rpc('getrawtransaction',[txid,false]),raw=readC7RawTransaction(hexRaw);
    demand(raw.txid===txid&&raw.version===3&&raw.locktime===0&&raw.refs.length===0&&raw.inputs.every(i=>i.sequence===0xffffffff),'transaction binding/fixed fields');
    const parsed=statement(raw,d),after=opening(parsed.next),out=raw.outputs[0]?.script;
    demand(out?.slice(0,-66)===d.anchor.script.slice(0,-66)&&out.slice(-66,-2)===hex(poseidonBytes(unhex(parsed.next))),'state chain binding');
    if(unsettled===1)demand(parsed.old===state&&raw.inputs[0].txid+':'+raw.inputs[0].vout===base,'state chain binding');
    const created=records.slice(records.length-last.cms.length);
    demand(parsed.form===last.form&&parsed.rootIndex===last.rootIndex&&parsed.nfs.map(hex).join()===last.nfs.join()&&parsed.cms.map(hex).join()===last.cms.join()&&
      parsed.records.every((r,i)=>same(c7CompactRecord(r),created[i].record)),'pool row disagrees with its transaction');
    if(parsed.rootIndex!==null)demand(same(parsed.root,roots[parsed.rootIndex]),'historical root binding');
    demand(after.notes===tree.count&&same(after.root,tree.root)&&after.nfs===initial.nfs+nullifiers.size&&after.seen===initial.seen+seen.size&&after.history===roots.length,'public tree counters/root');
    events[events.length-1]={...last,transcript:parsed.transcript,intentId:c7Intent(hexRaw,d).operationId};
    reserveAtomic=after.mode?raw.outputs[1].valueAtomic:'0';reserveScript=after.mode?raw.outputs[1].script:null;reservePoint=after.mode?txid+':1':null;
    state=parsed.next;stateScript=out;pointBlock=rowBlock;unsettled=0;
  }
  /** Compact rows of the confirmed state thread (c7-compact-v1), pinned to the captured tip: what a wallet reads
   * of each transition, in 37 to 577 bytes where the transaction takes about 16.5 kB. A row alone is not bound
   * to the chain; settle() binds the rows of a scan together. Returns false when the node cannot serve rows, and
   * the scan goes on with transactions from the current state. Contradictory pages fail closed. */
  async function* poolRows(){
    if(!pointBlock)return false;
    // Rows taken from chunks leave the scan at a state that settle() has not read yet.
    const from=unsettled?rowBlock:pointBlock;
    let cursor=cursorHere(from),served=false,last=from.height;
    for(;;){
      check();let page;
      try{page=await rpc('getprivacypoolupdates',[pool,cursor,rowsPageLimit,{format:'compact'}]);}
      catch{check();if(unsettled)await settle();return false;}
      // A node from before the option rejects it. One that ignored it would answer with transactions.
      if(!served&&page?.format!==C7_COMPACT_FORMAT){if(unsettled)await settle();return false;}
      served=true;
      demand(pageOf(page,rowsPageLimit)&&page.format===C7_COMPACT_FORMAT,'pool rows page');
      for(const u of page.updates){
        check();
        demand(u&&u.sequence===events.length+1&&/^[0-9a-f]{64}$/.test(u.txid)&&Number.isSafeInteger(u.height)&&u.height>=last&&u.height<=height&&
          typeof u.row==='string'&&u.row.length<=2*MAX_ROW_BYTES,'pool rows update');
        last=u.height;
        yield {row:decodeC7CompactRow(unhex(u.row)),h:u.height,txid:u.txid};
      }
      const next=page.next_cursor;
      if(page.updates.length){
        // The cursor after a page names the state that its last row created and the block of that row.
        demand(next&&next.sequence===events.length&&next.position?.txid+':'+next.position?.vout===point&&next.anchor?.height===last&&/^[0-9a-f]{64}$/.test(next.anchor.hash),'pool rows cursor');
        if(anchors.has(last))demand(anchors.get(last)===next.anchor.hash,'chain changed during scan; retry');
        anchors.set(last,next.anchor.hash);rowBlock={height:last,hash:next.anchor.hash};
        onProgress?.({height:last,target:height,strategy:'pool-rows'});
      }
      if(page.has_more){demand(page.updates.length>0,'pool rows progress');cursor=next;continue;}
      if(unsettled)await settle();
      await confirmEnd(page);
      return true;
    }
  }
  /** Sealed chunks of the confirmed state thread: the compact rows of consecutive transitions, packed in files
   * that do not change once their last transition is buried (150 confirmations). The node lists the SHA-256 of
   * each chunk. The bytes come from `chunkSource`, when the application gives one, and otherwise from the node,
   * and are used only if they have the listed hash, so a chunk can be served by anyone. The rows are applied as
   * poolRows() applies them and are bound to the chain by settle(); the rows after the last sealed chunk are then
   * read as pages. Returns false when the node has no chunks for this pool. */
  async function* poolChunks(){
    if(!pointBlock)return false;
    const have=events.length;let list;
    try{list=await rpc('getprivacypoolchunks',[pool,have]);}catch{check();return false;}
    const size=list?.rows_per_chunk;
    demand(list&&list.pool_id===poolId&&list.format===C7_COMPACT_FORMAT&&Number.isSafeInteger(size)&&size>=1&&size<=65536&&Number.isSafeInteger(list.chunks)&&list.chunks>=0&&
      list.first===Math.floor(have/size)&&Array.isArray(list.hashes)&&list.hashes.length===Math.max(0,list.chunks-list.first)&&list.hashes.every(h=>typeof h==='string'&&/^[0-9a-f]{64}$/.test(h)),'pool chunks list');
    let last=pointBlock.height,index=list.first;
    for(;index<list.chunks;index++){
      // Each chunk names the one before it: zeros in the first, and unknown here for the first one of a list
      // that starts later.
      check();const name=list.hashes[index-list.first],before=index?list.hashes[index-list.first-1]:'00'.repeat(32);let bytes=null;
      // A source that fails or gives other bytes costs one call to the node, not the scan.
      if(chunkSource){try{bytes=await chunkSource({index,hash:name,poolId});}catch{bytes=null;}check();if(!(bytes instanceof Uint8Array)||hex(sha256(bytes))!==name)bytes=null;}
      if(!bytes){
        let reply;
        try{reply=await rpc('getprivacypoolchunk',[pool,index]);}catch{check();break;}
        demand(reply&&reply.index===index&&reply.hash===name&&typeof reply.data==='string'&&reply.data.length<=2*(128+size*(38+MAX_ROW_BYTES)),'pool chunk');
        bytes=unhex(reply.data);demand(hex(sha256(bytes))===name,'pool chunk hash');
      }
      const chunk=decodeC7PoolChunk(bytes);
      demand(chunk.format===C7_COMPACT_FORMAT&&chunk.poolId===poolId&&chunk.index===index&&chunk.rows.length===size&&(before===undefined||chunk.previous===before),'pool chunk header');
      for(let i=0;i<size;i++){
        check();const sequence=index*size+i+1,u=chunk.rows[i];
        // A wallet that resumes inside a chunk has its first rows. The last of them created the saved state.
        if(sequence<=events.length){if(sequence===events.length)demand(u.txid+':0'===point,'pool chunk does not continue the saved state');continue;}
        demand(u.height>=last&&u.height<=height&&u.row.length<=MAX_ROW_BYTES,'pool chunk row');
        last=u.height;
        yield {row:decodeC7CompactRow(u.row),h:u.height,txid:u.txid};
      }
      onProgress?.({height:last,target:height,strategy:'pool-chunks'});
    }
    if(events.length>have){
      // The block of the last row, for the cursor of the rows that follow and for settle().
      const hash=await rpc('getblockhash',[last]);demand(typeof hash==='string'&&/^[0-9a-f]{64}$/.test(hash),'pool chunk block');
      if(anchors.has(last))demand(anchors.get(last)===hash,'chain changed during scan; retry');
      anchors.set(last,hash);rowBlock={height:last,hash};
      // With every listed chunk read, the node's own cursor for the tail names this state and this block.
      const tail=list.tail_cursor;
      if(index===list.chunks)demand(tail&&tail.sequence===events.length&&tail.position?.txid+':'+tail.position?.vout===point&&tail.anchor?.height===last&&tail.anchor.hash===hash,'pool chunks cursor');
    }
    return true;
  }
  async function* transitions(){
    for(const row of prefix){
      if(restored&&row.height<=startHeight)continue;
      check();const raw=readC7RawTransaction(row.raw);
      yield {tx:{txid:raw.txid,vin:raw.inputs.map(i=>({txid:i.txid,vout:i.vout}))},h:row.height,rawHex:row.raw,cached:true,blockHash:row.hash};
    }
    const start=Math.max(startHeight,prefix.at(-1)?.height??d.anchor.height);
    const rows=strategy==='pool-chunks'||strategy==='pool-rows',pages=rows||strategy==='pool-history';
    if(strategy==='pool-chunks'&&!(yield* poolChunks())&&!historyFallback)throw Object.assign(Error('C7 scan: pool chunks unavailable; read the pool rows'),{code:'C7_CHUNKS_UNAVAILABLE'});
    if(rows){
      if(yield* poolRows())return;
      if(!historyFallback)throw Object.assign(Error('C7 scan: pool rows unavailable; read the pool history'),{code:'C7_ROWS_UNAVAILABLE'});
    }
    if(pages){
      if(yield* poolHistory())return;
      if(!historyFallback)throw Object.assign(Error('C7 scan: pool history unavailable; use the spent index'),{code:'C7_HISTORY_UNAVAILABLE'});
    }
    if(strategy==='blocks'){
      if(start>d.anchor.height)previous=await rpc('getblockhash',[start-1]);
      for(let h=start;h<=height;h++){
        check();const hash=h===d.anchor.height?d.anchor.hash:await rpc('getblockhash',[h]),block=h===d.anchor.height?birth:await rpc('getblock',[hash,2]);
        demand(block.hash===hash&&block.height===h&&(h===d.anchor.height||block.previousblockhash===previous)&&Array.isArray(block.tx),'active-chain continuity');
        for(const tx of block.tx)if(tx.vin?.some(i=>i.txid+':'+i.vout===point))yield {tx,h,blockHash:hash};
        previous=hash;onProgress?.({height:h,target:height,strategy});
      }
      return;
    }
    let last=Math.max(start,pointBlock?.height??start);const blocks=new Map();
    const walk=pages?'spent-index':strategy;
    for(;;){
      check();const [txid,index]=point.split(':');let spent=null,lookupFailed=false;
      try{spent=await rpc('getspentinfo',[{txid,index:Number(index)}]);}catch(e){check();lookupFailed=true;}
      if(lookupFailed||spent===null||spent?.height===-1){
        // Unspent outputs and a disabled spent index both produce RPC errors.
        // Only an independently confirmed live state permits ending the walk.
        let coin;
        try{coin=await rpc('gettxout',[txid,Number(index),false]);}catch(e){check();throw Object.assign(Error('C7 scan: spent index unavailable; use block replay'),{code:'C7_INDEX_UNAVAILABLE'});}
        if(coin){await confirmLive(coin);break;}
        throw Object.assign(Error('C7 scan: spent index unavailable for consumed state; use block replay'),{code:'C7_INDEX_UNAVAILABLE'});
      }
      demand(spent&&Number.isSafeInteger(spent.height)&&spent.height>=last&&spent.index===0&&/^[0-9a-f]{64}$/.test(spent.txid),'invalid spent index entry');
      // Return a coherent snapshot at the captured height. A later block is
      // ordinary chain growth, not a reorganization of the scanned prefix.
      if(spent.height>height)demand(spent.height<=await rpc('getblockcount'),'spent index height exceeds active tip');
      const h=spent.height,hash=await rpc('getblockhash',[h]);
      if(anchors.has(h))demand(anchors.get(h)===hash,'chain changed during scan; retry');
      if(h<=height)anchors.set(h,hash);
      let block=blocks.get(hash);
      if(!block){block=await rpc('getblock',[hash,2]);blocks.set(hash,block);}
      demand(block.hash===hash&&block.height===h&&Array.isArray(block.tx),'indexed block mismatch');
      const tx=block.tx.find(t=>t.txid===spent.txid);
      demand(tx&&tx.vin?.[0]?.txid+':'+tx.vin?.[0]?.vout===point,'spent index disagrees with confirmed transaction');
      if(h>height)break;
      onProgress?.({height:h,target:height,strategy:walk});yield {tx,h,blockHash:hash};last=h;
    }
  }
  for await(const step of transitions()){
    check();
    if(step.row){
      // A compact row is taken as the node gives it and bound to the chain by settle().
      const {row,h,txid}=step;
      demand(row.rootIndex===null||row.rootIndex<roots.length,'historical root binding');
      for(const nf of row.nfs){const key=hex(nf);demand(!nullifiers.has(key),'confirmed double nullifier');nullifiers.add(key);}
      if(row.cms.length)publishing(h);
      row.cms.forEach((cm,i)=>{
        const key=hex(cm);demand(!seen.has(key),'duplicate commitment');seen.add(key);
        records.push({cm,record:row.records[i],index:tree.count,height:h,txid});tree.append(cm);
      });
      if(row.cms.length)published(h);
      events.push({form:row.form,cms:row.cms.map(hex),nfs:row.nfs.map(hex),rootIndex:row.rootIndex,transcript:null,txid,intentId:null});
      if(!unsettled)base=point;
      point=txid+':0';unsettled++;
      continue;
    }
    const {tx,h,rawHex,cached,blockHash}=step;
      demand(tx.vin[0].txid+':'+tx.vin[0].vout===point,'state must be input zero');
      const hexRaw=rawHex??await rpc('getrawtransaction',[tx.txid,false]),raw=readC7RawTransaction(hexRaw);
      demand(raw.txid===tx.txid&&raw.inputs[0].txid+':'+raw.inputs[0].vout===point&&raw.version===3&&raw.locktime===0&&raw.refs.length===0&&raw.inputs.every(i=>i.sequence===0xffffffff),'transaction binding/fixed fields');
      const parsed=statement(raw,d),before=opening(state),after=opening(parsed.next),out=raw.outputs[0]?.script;
      demand(parsed.old===state&&out?.slice(0,-66)===d.anchor.script.slice(0,-66)&&out.slice(-66,-2)===hex(poseidonBytes(unhex(parsed.next))),'state chain binding');
      if(parsed.rootIndex!==null)demand(parsed.rootIndex<roots.length&&same(parsed.root,roots[parsed.rootIndex]),'historical root binding');
      for(const nf of parsed.nfs){const key=hex(nf);demand(!nullifiers.has(key),'confirmed double nullifier');nullifiers.add(key);}
      if(parsed.cms.length)publishing(h);
      parsed.cms.forEach((cm,i)=>{
        const key=hex(cm);demand(!seen.has(key),'duplicate commitment');seen.add(key);
        records.push({cm:cm.slice(),record:parsed.records[i].slice(),index:tree.count,height:h,txid:tx.txid});tree.append(cm);
      });
      demand(after.notes===tree.count&&same(after.root,tree.root)&&after.nfs===before.nfs+parsed.nfs.length&&after.seen===before.seen+parsed.cms.length&&after.history===before.history+Number(parsed.cms.length>0),'public tree counters/root');
      if(parsed.cms.length)published(h);
      events.push({form:parsed.form,cms:parsed.cms.map(hex),nfs:parsed.nfs.map(hex),rootIndex:parsed.rootIndex,transcript:parsed.transcript,txid:tx.txid,intentId:c7Intent(hexRaw,d).operationId});
      reserveAtomic=after.mode?raw.outputs[1].valueAtomic:'0';reserveScript=after.mode?raw.outputs[1].script:null;reservePoint=after.mode?tx.txid+':1':null;
      state=parsed.next;point=tx.txid+':0';stateScript=out;pointBlock={height:h,hash:blockHash};
      if(checkpoint&&cacheWritable)saved.push({height:h,hash:blockHash,raw:hexRaw});
      // Persist each validated transition before requesting the next one. No
      // private balance is emitted until final active-chain checks succeed.
      if(checkpoint&&!cached&&cacheWritable)cacheWritable=await checkpoint.save(saved);
  }
  // Nothing changes the tree from here on, so the spendable tree can be the live one.
  if(ripe){eligible={tree,root:tree.root.slice(),index:roots.length-1};ripe=false;}
  const reservedCms=new Set(),reservedNfs=new Set();
  demand(Array.isArray(reserved),'reservations');
  for(const row of reserved){demand(/^[0-9a-f]{64}$/.test(row.cm)&&/^[0-9a-f]{64}$/.test(row.nf),'reservation identifiers');reservedCms.add(row.cm);reservedNfs.add(row.nf);}
  onProgress?.({height,target:height,strategy,phase:'recovering'});
  let recovered;
  const window={gap:identity.gap??null,issued:identity.issued??null};
  const reuse=restored&&JSON.stringify(window)===JSON.stringify(restored.window);
  const offset=reuse?recoveryStart:0,remaining=records.slice(offset);
  if(typeof identity.scanRecords==='function')recovered=identity.scanRecords(remaining,reuse?restored.recovered.map(r=>r.address).filter(Boolean):[]);
  else recovered=remaining.flatMap((entry,position)=>{try{const owned=identity.openRecord(entry.record,entry.cm);return owned?[{position,owned}]:[];}catch{return [];}});
  recovered=recovered.map(r=>({...r,position:r.position+offset}));
  if(reuse)recovered=[...restored.recovered,...recovered];
  // A new receiving address can extend the gap into older previously skipped
  // publications. Repeat recovery over all records in that case, preserving
  // already discovered addresses. Public trees still come from the checkpoint.
  const coverage=()=>typeof identity.scanRecords==='function'?Math.max(identity.gap-1,identity.issued,identity.maxUsed+identity.gap):null;
  if(reuse&&typeof identity.scanRecords==='function'&&coverage()>restored.coverage)recovered=identity.scanRecords(records,recovered.map(r=>r.address).filter(Boolean));
  const notes=recovered.filter(row=>!nullifiers.has(hex(row.owned.nf))).map(row=>{
    const entry=records[row.position],reserved=reservedCms.has(hex(entry.cm))||reservedNfs.has(hex(row.owned.nf));
    const mature=!!eligible&&entry.index<eligible.tree.count;
    return {...entry,...row.owned,address:row.address,amountAtomic:String(row.owned.amountAtomic),reserved,spendable:mature&&!reserved,
      root:mature?eligible.root.slice():null,path:mature?eligible.tree.path(entry.index):null};
  });
  check();
  // A new descendant block does not invalidate this snapshot. Check the
  // captured prefix and every indexed block, rather than demanding a static tip.
  onProgress?.({height,target:height,strategy,phase:'verifying'});
  for(const [h,hash] of anchors)demand(await rpc('getblockhash',[h])===hash,'chain changed during scan; retry');
  demand(await rpc('getblockhash',[height])===tip,'chain changed during scan; retry');
  check();
  if(snapshots)await snapshots.save({tip:{height,hash:tip},state,point,pointBlock,stateScript,tree:tree.snapshot(),roots,records,nullifiers:[...nullifiers],seen:[...seen],eligible:eligible?{...eligible,tree:eligible.tree.snapshot()}:null,events,reserveAtomic,reserveScript,reservePoint,lastPublicationHeight,recovered,window,coverage:coverage()});
  check();
  // The note tree and the root after each publication, for the transactions built on this scan: see C7PublicTrees.
  publicTrees?.scanned({opening:state,notes:{count:tree.count,get:(level,index)=>tree.get(level,index)},roots});
  onProgress?.({height,target:height,strategy,phase:'complete'});
  return {profile:C7_PROFILE,genesis:d.genesis,commitment:d.commitment,tip:{height,hash:tip},statePoint:point,opening:state,
    events,reserveAtomic,reserveScript,reservePoint,notes,records,nullifiers:[...nullifiers],root:eligible?.root??null,
    balanceAtomic:String(notes.reduce((n,row)=>n+BigInt(row.amountAtomic),0n)),spendableAtomic:String(notes.filter(row=>row.spendable).reduce((n,row)=>n+BigInt(row.amountAtomic),0n)),ignoredRecords:records.length-recovered.length};
}

/** Default auto mode reads the buried part of the state thread from sealed
 * chunks (getprivacypoolchunks) and the rest in pages (getprivacypoolupdates):
 * compact rows when the node serves them, whole transactions otherwise. It
 * continues with the confirmed spent index in the same pass when the node
 * cannot serve pages. A missing spent index falls back to full block replay;
 * contradictory index or history data fails closed. Each returned balance is a
 * snapshot at tip.height, even if a new block arrived.
 */
export async function scanC7Pool(options){
  const strategy=options.strategy??'auto';
  demand(['auto','blocks','spent-index','pool-history','pool-rows','pool-chunks'].includes(strategy),'unknown scan strategy');
  if(strategy!=='auto')return scanC7PoolMode({...options,strategy,historyFallback:false});
  try{return await scanC7PoolMode({...options,strategy:'pool-chunks',historyFallback:true});}
  catch(e){if(e.code!=='C7_INDEX_UNAVAILABLE'||options.signal?.aborted)throw e;return scanC7PoolMode({...options,strategy:'blocks',historyFallback:false});}
}
