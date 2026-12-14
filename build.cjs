const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const input=fs.readFileSync('jb-all.min.js','utf8');
assert.equal(require('node:crypto').createHash('sha256').update(input).digest('hex'),'9e3c06515310744e2af37ce4e6409670d8847df8117fcc4bf3f4ef782c87f6a1');
const blocks=[];
vm.runInNewContext(input,{document:{body:{classList:{contains:()=>true},appendChild:s=>blocks.push(s.text)},createElement:()=>({})}});
assert.equal(blocks.length,38);
const detail=new Set([7,8,9,10,15,16,17,18,19,27,36,37]);
for(const mode of ['core','product']){
 const product=mode==='product';
 let out=product?'(function(){function jbReady(fn){if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",fn);else fn()}\n':'';
 blocks.forEach((code,index)=>{
   const id=index+1;
   if(detail.has(id)!==product)return;
   if(product)code=code.replaceAll('document.addEventListener("DOMContentLoaded",','jbReady(');
   if(id===18)code=code.replace('moveHeader();const e=', 'moveHeader();if(window.innerWidth>1024){window.addEventListener("resize",moveHeader);return}const e=');
   if(id===32)return; // Shoptet addon configuration stays inline, before defer
   out+='try{'+code+'\n}catch(err){console.error("JB '+id+'",err)}\n';
 });
 out+=product?'})();':'';
 new vm.Script(out);
 fs.writeFileSync('jb-'+mode+'.min.js',out);
}
