const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:1280,height:900}});
const res=await p.goto('https://grab3d.com/tools/character-mixer',{waitUntil:'domcontentloaded',timeout:90000});
await p.waitForTimeout(20000);fs.mkdirSync('out',{recursive:true});
await p.screenshot({path:'out/probe.png'});
const info=await p.evaluate(()=>({text:document.body.innerText.slice(0,4000),controls:[...document.querySelectorAll('button,select,input,[role=button],[role=tab]')].map(x=>[x.tagName,(x.innerText||x.value||x.getAttribute('aria-label')||'').slice(0,40),x.id,(x.className+'').slice(0,40)])}));
fs.writeFileSync('out/probe.json',JSON.stringify({status:res.status(),...info}));await b.close()})();
