const wsURL=(await (await fetch('http://127.0.0.1:18844/json/new?about:blank',{method:'PUT'})).json()).webSocketDebuggerUrl;
const ws=new WebSocket(wsURL); await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j});
let id=0,pending=new Map(),loaded;
ws.onmessage=e=>{let m=JSON.parse(e.data);if(m.id){const p=pending.get(m.id);if(p){pending.delete(m.id);m.error?p.reject(Error(JSON.stringify(m.error))):p.resolve(m.result)}}else if(m.method==='Page.loadEventFired'&&loaded){let f=loaded;loaded=null;f()}};
function send(method,params={}){return new Promise((resolve,reject)=>{const n=++id;pending.set(n,{resolve,reject});ws.send(JSON.stringify({id:n,method,params}))})}
async function ev(expression){let r=await send('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true});if(r.exceptionDetails)throw Error(JSON.stringify(r.exceptionDetails));return r.result.value}
async function navigate(url){let p=new Promise(r=>loaded=r);await send('Page.navigate',{url});await p}
const metrics=async()=>Object.fromEntries((await send('Performance.getMetrics')).metrics.map(x=>[x.name,x.value]));
await send('Page.enable');await send('Runtime.enable');await send('Network.enable');await send('Performance.enable');
await send('Network.setCacheDisabled',{cacheDisabled:true});await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:false});
let results=[], distinct={js:new Set(),css:new Set()},invalid={js:0,css:0},repeat={js:0,css:0},unstable={js:0,css:0},sameYear={js:0,css:0};
const sample=`(()=>{let s=getComputedStyle(document.documentElement), roles=['bg','1','2','3','4','5','blog'], root=roles.map(k=>s.getPropertyValue('--mbd-'+k).trim()), painted=[getComputedStyle(document.body).backgroundColor,...roles.slice(1).map((_,i)=>getComputedStyle(document.querySelector('.c'+(i+1))).backgroundColor)];return {root,painted,year:[...document.querySelectorAll('a.c6')].every(a=>getComputedStyle(a).backgroundColor===painted[6]),nodes:document.querySelectorAll('*').length}})()`;
const hex=['c084fc','f472b6','fb7185','e879f9','a78bfa','818cf8','60a5fa','38bdf8','22d3ee','2dd4bf','34d399','4ade80','a3e635','facc15','fb923c','f87171'];
const colors=new Set(hex.map(x=>'rgb('+[0,2,4].map(i=>parseInt(x.slice(i,i+2),16)).join(', ')+')'));
for(let i=0;i<42;i++){for(let mode of (i%2?['css','js']:['js','css'])){
 await navigate('about:blank');let before=await metrics();await navigate('http://127.0.0.1:18843/'+mode+'.html');let a=await ev(sample);let after=await metrics();
 // Style mutation and read again: random state must remain stable.
 await ev('document.body.classList.toggle("test-recalc"); document.body.style.paddingLeft="1px"; document.body.offsetWidth');
 let b=await ev(sample);if(i===0)console.log(mode+' first '+JSON.stringify(a));
 if(!a.painted.every(c=>colors.has(c)))invalid[mode]++;if(new Set(a.painted).size!==7)repeat[mode]++;if(JSON.stringify(a.painted)!==JSON.stringify(b.painted))unstable[mode]++;if(a.year)sameYear[mode]++;
 distinct[mode].add(a.painted.join('|'));
 if(i>=2)results.push({mode,i, ...Object.fromEntries(['ScriptDuration','RecalcStyleDuration','LayoutDuration','TaskDuration','RecalcStyleCount'].map(k=>[k,(after[k]-before[k])*(k.endsWith('Count')?1:1000)]))});
}}
console.log('CORRECTNESS '+JSON.stringify({invalid,repeat,unstable,sameYear,distinct:Object.fromEntries(Object.entries(distinct).map(([k,v])=>[k,v.size]))}));
console.log('SAMPLES '+JSON.stringify(results));
await send('Emulation.setScriptExecutionDisabled',{value:true});await navigate('http://127.0.0.1:18843/css.html');await send('Emulation.setScriptExecutionDisabled',{value:false});console.log('NO_JS '+JSON.stringify(await ev(sample)));ws.close();
