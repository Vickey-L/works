async function loadModel(){
 const read=id=>document.getElementById(id).textContent.trim();
 const bytes=id=>{
  if(Uint8Array.fromBase64)return Uint8Array.fromBase64(read(id));
  const str=atob(read(id)),out=new Uint8Array(str.length);
  for(let i=0;i<str.length;i++)out[i]=str.charCodeAt(i);
  return out
 };
 // A blob URL cannot resolve a relative .wasm path. The binary is supplied separately below.
 const glue=new TextDecoder().decode(bytes('mjs')).replace('new URL("ort-wasm-simd-threaded.wasm",import.meta.url)','new URL(import.meta.url)');
 const mjs=URL.createObjectURL(new Blob([glue],{type:'text/javascript'}));
 ort.env.wasm.numThreads=1;ort.env.wasm.proxy=false;
 ort.env.wasm.wasmPaths={mjs};ort.env.wasm.wasmBinary=bytes('wasm');
 const session=await ort.InferenceSession.create(bytes('onnx'),{executionProviders:['wasm']});
 URL.revokeObjectURL(mjs);
 const encode=makeEncoder(ort,session,new TextDecoder().decode(bytes('vocab')));
 for(let id of ['mjs','wasm','onnx','vocab'])document.getElementById(id).remove();
 let cache=new Map();
 return q=>{if(!cache.has(q)){if(cache.size>50)cache.delete(cache.keys().next().value);cache.set(q,encode(q))}return cache.get(q)}
}
