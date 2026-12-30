const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:1280,height:900},acceptDownloads:true});
await p.goto('https://grab3d.com/tools/character-mixer',{waitUntil:'domcontentloaded',timeout:90000});await p.waitForTimeout(15000);
const wait=()=>p.waitForTimeout(900);
const tris=async()=>+((await p.innerText('body')).match(/([\d,]+) triangles/)[1].replace(/,/g,''));
const click=async l=>{await l.evaluate(e=>e.click());await wait()};
await click(p.locator('button',{hasText:'Brave Knight'}).first());
const names=(await p.locator('.cm-slot').allInnerTexts()).map(s=>s.trim().split('\n')[0]);
const slot=i=>p.locator('.cm-slot').nth(i), part=k=>p.locator('.cm-part').nth(k);
const picks={};
async function scan(i){await click(slot(i));const n=await p.locator('.cm-part').count(),out=[];
 for(let k=0;k<n;k++){const t=(await part(k).innerText()).trim();if(/^none|wizard/i.test(t))continue;await click(part(k));out.push({k,t,v:await tris()})}return out}
for(const mode of ['min','max'])for(let i=0;i<names.length;i++){
 if((await slot(i).getAttribute('class')).includes('is-hidden'))continue;
 const o=await scan(i);if(!o.length)continue;o.sort((a,c)=>a.v-c.v);
 const fit=o.filter(x=>x.v<=20000);const c=mode=='min'?o[0]:(fit.length?fit[fit.length-1]:o[0]);
 await click(part(c.k));picks[names[i]]=c.t}
const total=await tris();fs.mkdirSync('out',{recursive:true});
await p.screenshot({path:'out/character.png'});
const [d]=await Promise.all([p.waitForEvent('download',{timeout:90000}),p.locator('button',{hasText:'Download GLB'}).first().evaluate(e=>e.click())]);
await d.saveAs('out/max-cozy.glb');
fs.writeFileSync('out/result.json',JSON.stringify({total,picks,bytes:fs.statSync('out/max-cozy.glb').size}));await b.close()})();
