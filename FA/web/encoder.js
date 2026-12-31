// Minimal WordPiece tokenizer for the Chinese BERT vocabulary used by BGE.
function makeEncoder(ort,session,vocab) {
 const ids=new Map(vocab.trimEnd().split(/\r?\n/).map((s,i)=>[s,i]));
 function tokenize(s) {
  s=s.normalize('NFKC').toLowerCase().normalize('NFD').replace(/\p{Mn}/gu,'');
  const toks=s.match(/[\p{Script=Han}\p{P}\p{S}]|[^\s\p{Script=Han}\p{P}\p{S}\p{C}]+/gu)||[];
  let out=[ids.get('[CLS]')];
  for (const t of toks) {
   let sub=[],p=0;
   while (p<t.length && t.length<=100) {
    let end=t.length, id;
    while(end>p && (id=ids.get((p?'##':'')+t.slice(p,end)))===undefined)end--;
    if(end<=p)break;
    sub.push(id);p=end;
   }
   out.push(...(p===t.length?sub:[ids.get('[UNK]')]));
   if(out.length>=94)break;
  }
  return out.slice(0,95).concat(ids.get('[SEP]'));
 }
 return async function encode(s) {
  const seq=tokenize(s), feeds={};
  for (const k of session.inputNames) {
   const a=k==='input_ids'?seq:seq.map(()=>k==='attention_mask'?1:0);
   feeds[k]=new ort.Tensor('int64',BigInt64Array.from(a,BigInt),[1,a.length]);
  }
  const result=await session.run(feeds);
  const x=result.last_hidden_state||result[session.outputNames[0]];
  let v=Array.from(x.data.slice(0,x.dims.at(-1)));
  let len=Math.hypot(...v)||1;
  return v.map(i=>Math.round(i/len*1e5)/1e5);
 }
}
if(typeof module!=='undefined')module.exports=makeEncoder;
