const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict');
const code=fs.readFileSync('v7/jb-home.js','utf8');
let scroll,measure,paint,calls=0;
const items=[0,1,2].map(n=>({offsetLeft:n*325}));
const row={querySelectorAll:()=>items,addEventListener(e,fn,opts){assert(opts.passive);scroll=fn},scrollLeft:0};
const dots=[];
const title={after(el){assert.equal(el.className,'custom-pagination')}};
const section={querySelector:s=>s==='h2'?title:s==='.WhyBarefootHomepage'?row:null};
const document={readyState:'complete',body:{classList:{contains:()=>true}},querySelector:s=>s==='.WhyBarefootHomepageContainer'?section:null,querySelectorAll:()=>[],getElementById:()=>null,addEventListener(){},createElement(){return {setAttribute(){},appendChild(o){dots.push(o)},classList:{add(){this.active=true},remove(){this.active=false}}}}};
class ResizeObserver{constructor(fn){measure=fn}observe(){}}
const ctx={document,window:{ResizeObserver},ResizeObserver,requestAnimationFrame:fn=>{paint=fn;return ++calls},console:{error(...args){throw Error(args)}}};
vm.runInNewContext(code,ctx);vm.runInNewContext(code,ctx);assert.equal(dots.length,3);measure();row.scrollLeft=650;scroll();scroll();assert.equal(calls,1);paint();assert(dots[2].classList.active);row.scrollLeft=325;scroll();paint();assert(dots[1].classList.active);assert(!dots[2].classList.active);console.log('OK');
