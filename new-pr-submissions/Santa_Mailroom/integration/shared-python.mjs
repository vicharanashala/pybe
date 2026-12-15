/** Study-owned adapter for a shared, isolated Python runner. Not an upstream API. */
export const MODULES = ['postal_rules','regex_core','code_lab','request_router'];
export async function loadSources(fetcher=fetch) {
  const pairs=await Promise.all(MODULES.map(async name=>{
    const r=await fetcher(new URL(`../${name}.py`,import.meta.url));
    if(!r.ok)throw Error(`Could not load authored Python module: ${name}`);
    return [name,await r.text()];
  }));
  return Object.fromEntries(pairs);
}
// Use ASCII base64 for unambiguous Python string literals, including Unicode inputs.
function encode(v){const bytes=new TextEncoder().encode(JSON.stringify(v));let raw='';for(const b of bytes)raw+=String.fromCharCode(b);return btoa(raw);}
export function buildProgram(sources,payload){
  for(const name of MODULES)if(typeof sources[name]!=='string')throw Error('Missing authored Python source: '+name);
  if(!payload||typeof payload!=='object'||Array.isArray(payload))throw Error('Invalid request object');
  const packed=encode({sources,payload});
  // The authored module sources must come from trusted packaged assets, never learner input. Learner code is data passed to the guided interpreter.
  return `import json as _mr_json, base64 as _mr_b64, types as _mr_types, sys as _mr_sys\n_mr_data = _mr_json.loads(_mr_b64.b64decode('${packed}'))\n_mr_names = ${JSON.stringify(MODULES)}\n_mr_previous = {n: _mr_sys.modules.get(n) for n in _mr_names}\ntry:\n    for _mr_name in _mr_names:\n        _mr_module = _mr_types.ModuleType(_mr_name)\n        _mr_sys.modules[_mr_name] = _mr_module\n        exec(compile(_mr_data['sources'][_mr_name], _mr_name + '.py', 'exec'), _mr_module.__dict__)\n    _mr_result = _mr_sys.modules['request_router'].evaluate_request(_mr_data['payload'])\n    print(_mr_json.dumps(_mr_result, ensure_ascii=True, default=str))\nfinally:\n    for _mr_name, _mr_old in _mr_previous.items():\n        if _mr_old is None:\n            _mr_sys.modules.pop(_mr_name, None)\n        else:\n            _mr_sys.modules[_mr_name] = _mr_old\n`;
}
/** runPython(program) must resolve with {stdout:string}, enforce timeouts, and run in the maintainer-approved platform isolation boundary. Never use a web-server exec endpoint. */
export function createExecutor(runPython,sources){
  if(typeof runPython!=='function')throw Error('A shared runner callback is required.');
  return async payload=>{
    const result=await runPython(buildProgram(sources,payload));
    if(!result||typeof result.stdout!=='string')throw Error('Shared runner must return stdout.');
    const parsed=JSON.parse(result.stdout.trim());
    if(!parsed||typeof parsed!=='object'||Array.isArray(parsed))throw Error('Invalid Mailroom response.');
    return parsed;
  };
}
