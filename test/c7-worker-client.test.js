/* Host transport regressions: no keys, signing or broadcast are involved. */
import test from 'node:test';import assert from 'node:assert/strict';
import {C7WorkerClient} from '../src/c7-worker-client.js';
const flush=()=>new Promise(r=>setTimeout(r,0));
function make(rpc=async()=>null){const sent=[],worker={postMessage:m=>sent.push(m),terminate(){this.closed=true;}},store={read:async()=>null,compareAndSwap:async()=>true};const client=new C7WorkerClient({worker,rpc,store});return {sent,worker,client};}
test('C7 bridge never serializes an empty rejected error as success',async()=>{
 const h=make(async()=>{throw Error();});await h.worker.onmessage({data:{type:'rpc',id:1,method:'getspentinfo',params:[]}});await flush();assert.ok(h.sent[0].error);assert.match(h.sent[0].error,/failed/);h.client.terminate();
});
test('C7 bridge preserves nested proxy RPC failures and rejects missing results',async()=>{
 for(const rpc of [async()=>{throw {error:{error:{message:'Unable to get spent info'}}};},async()=>({error:{error:{message:'Unable to get spent info'}}}),async()=>undefined]){
  const h=make(rpc);h.worker.onmessage({data:{type:'rpc',id:1,method:'getspentinfo',params:[]}});await flush();assert.match(h.sent[0].error,/Unable to get spent info|no result/);h.client.terminate();
 }
});
test('C7 bridge keeps legitimate null UTXOs as successful results',async()=>{const h=make();h.worker.onmessage({data:{type:'rpc',id:1,method:'gettxout',params:[]}});await flush();assert.equal(h.sent[0].result,null);assert.equal(h.sent[0].error,undefined);h.client.terminate();});
test('C7 message decode failure rejects pending work and terminates the worker',async()=>{const h=make(),request=h.client.scan();const rejection=assert.rejects(request,/could not be decoded/);h.worker.onmessageerror();await rejection;assert.equal(h.client.stopped,true);assert.equal(h.worker.closed,true);});
test('C7 postMessage failure never leaves a pending operation stuck',async()=>{const h=make();h.worker.postMessage=()=>{throw Error('DataCloneError');};await assert.rejects(h.client.scan(),/DataCloneError/);assert.equal(h.client.stopped,true);});
test('C7 termination suppresses late RPC replies',async()=>{let finish;const h=make(()=>new Promise(r=>{finish=r;}));h.worker.onmessage({data:{type:'rpc',id:1,method:'getblockcount',params:[]}});h.client.terminate();finish(100);await flush();assert.deepEqual(h.sent,[]);});
test('C7 bridge removes only the pages of the pool state, and says when its store keeps them',async()=>{
 const removed=[],sent=[],worker={postMessage:m=>sent.push(m),terminate(){}},base={read:async()=>null,compareAndSwap:async()=>true};
 const page='c7-pool-page-v1:'+'a'.repeat(64)+':'+'b'.repeat(64),legacy='c6-scan-state-v2:'+'c'.repeat(64);
 const ask=async keys=>{sent.length=0;for(const [i,key] of keys.entries())worker.onmessage({data:{type:'journal-remove',id:i,key}});await flush();return sent.sort((a,b)=>a.id-b.id).map(m=>m.error??m.result);};
 new C7WorkerClient({worker,rpc:async()=>null,store:{...base,remove:async key=>{removed.push(key);}}});
 // Never the head, the shared state parts or the journal.
 assert.deepEqual(await ask([page,legacy,'c7-pool-head-v1:'+'a'.repeat(64),'c7-pool-state-v1:'+'d'.repeat(64),'c6-private-journal-v1:x']),
  [true,true,'C7 worker may not remove this entry','C7 worker may not remove this entry','C7 worker may not remove this entry']);
 assert.deepEqual(removed,[page,legacy]);
 new C7WorkerClient({worker,rpc:async()=>null,store:base});
 assert.deepEqual(await ask([page]),[null]);
 new C7WorkerClient({worker,rpc:async()=>null,store:{...base,remove:async()=>{throw Error('quota');}}});
 assert.deepEqual(await ask([page]),['quota']);
});
test('C7 bridge hands every balance to the host, and the last one to the request',async()=>{
 const scans=[],sent=[],worker={postMessage:m=>sent.push(m),terminate(){}};
 const client=new C7WorkerClient({worker,rpc:async()=>null,store:{read:async()=>null,compareAndSwap:async()=>true},onScan:m=>scans.push(m.result.balanceAtomic)});
 const request=client.scan();
 for(const balanceAtomic of ['5','7'])worker.onmessage({data:{type:'scan',result:{balanceAtomic}}});
 worker.onmessage({data:{type:'done'}});
 assert.equal((await request).scan.result.balanceAtomic,'7');assert.deepEqual(scans,['5','7']);
 // A balance outside a request, from a scan the worker started, reaches the host too.
 worker.onmessage({data:{type:'scan',result:{balanceAtomic:'9'}}});assert.deepEqual(scans,['5','7','9']);client.terminate();
});
