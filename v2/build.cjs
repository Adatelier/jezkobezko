const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const read=f=>fs.readFileSync(f,'utf8');
const source=read('jb-all.js');
const blocks=source.split(/\r?\n/).filter(l=>l.startsWith('S(')).map(l=>JSON.parse('['+l.slice(2,-2)+']'));
assert.equal(blocks.length,40);
const lookup=JSON.parse(read('block-hashes.json'));
const old=[];
const previous=read('../jb-all.min.js');
assert.equal(crypto.createHash('sha256').update(previous).digest('hex'),'9e3c06515310744e2af37ce4e6409670d8847df8117fcc4bf3f4ef782c87f6a1');
vm.runInNewContext(previous,{document:{body:{classList:{contains:()=>true},appendChild:s=>old.push(s.text)},createElement:()=>({})}});
const groups={home:[4,11,21,22,28,29,34,38],product:[7,8,9,10,14,15,16,17,18,26,35],store:[39],fallback:[36],core:[]};
const bundles={};
for(const name in groups)bundles[name]=[];
blocks.forEach(([raw,condition],i)=>{
 const id=i+1;
 if(id===31)return; // inline addon config
 const name=Object.keys(groups).find(k=>groups[k].includes(id))||'core';
 if(condition)assert.equal(condition,({home:'in-index',store:'/kamenna-predajna/',product:'type-product',fallback:'type-product'})[name]);
 const match=lookup[crypto.createHash('sha256').update(raw).digest('hex')];
 let code=match?old[match-1]:raw;
 if(name!=='core')code=code.replace(/document\.addEventListener\(["']DOMContentLoaded["'],/g,'jbReady(').replace(/window\.addEventListener\(["']load["'],/g,'jbLoad(');
 if(id===17)code=code.replace('moveHeader();const e=', 'moveHeader();if(window.innerWidth>1024){window.addEventListener("resize",moveHeader);return}const e=');
 if(id===30)code='if(document.getElementById("filters")||document.body.matches(".type-category,.type-search,.type-manufacturer")){'+code+'}';
 new vm.Script(code);
 bundles[name].push('try{'+code+'\n}catch(err){console.error("JB '+id+'",err)}');
});
for(const [name,parts] of Object.entries(bundles)){
 const helpers=name==='core'?'':'function jbReady(f){if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",f);else f()}function jbLoad(f){if(document.readyState==="complete")f();else window.addEventListener("load",f)}';
 const out='(function(){'+helpers+'\n'+parts.join('\n')+'\n})();\n';
 new vm.Script(out);
 fs.writeFileSync('jb-'+name+'.js',out);
}
const css=read('jb-all.css'),head=read('head-aktualne.html');
const offset=css.lastIndexOf('#header .navigation-buttons a[data-target=cart]:before');
assert(offset>0);
const custom=Array.from(head.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g),m=>m[1].replace(/@import[^;]*;/,''));
assert.equal(custom.length,3);
let out=(css.slice(0,offset)+custom.join('\n')).replaceAll('url(/user/','url(https://754081.myshoptet.com/user/');
out=out.replace(/"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\/\*[\s\S]*?\*\/|\s+/g,x=>x.startsWith('/*')?(x.includes('Font Awesome')||x.startsWith('/*!')?x:' '):/^\s/.test(x)?' ':x);
assert(!out.includes('url(/user/'));assert.equal(out.split('{').length,out.split('}').length);
fs.writeFileSync('jb-sandbox.css',out);
