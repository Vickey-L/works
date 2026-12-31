// Optional offline indexer. Only read assets you trust, including the ONNX JS runtime.
const fs = require('node:fs');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const {doc} = require('../web/search.js');
const makeEncoder = require('../web/encoder.js');
const cards = require('../data/ace.json').concat(require('../data/action4.json'));
const folder = path.resolve(process.argv[2]);
const asset = name => path.join(folder, name);

async function createIndex() {
  const ort = require(asset('ort.wasm.min.js'));
  ort.env.wasm.numThreads = 1;
  const wasm = asset('ort-wasm-simd-threaded.wasm');
  const mjs = pathToFileURL(asset('ort-wasm-simd-threaded.mjs')).href;
  ort.env.wasm.wasmPaths = {wasm, mjs};
  ort.env.wasm.wasmBinary = fs.readFileSync(wasm);
  const session = await ort.InferenceSession.create(
    new Uint8Array(fs.readFileSync(asset('model_quantized.onnx'))),
    {executionProviders: ['wasm']}
  );
  const encode = makeEncoder(ort, session, fs.readFileSync(asset('vocab.txt'), 'utf8'));
  const index = {};
  for (const card of cards) {
    index[card.id] = [];
    for (const text of doc(card)) index[card.id].push(await encode(text));
  }
  process.stdout.write(JSON.stringify(index));
}
createIndex().catch(error => {console.error(String(error).slice(-800)); process.exitCode = 1});
