const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const script=fs.readFileSync('v8/jb-core.js','utf8');
new vm.Script(script);
const cardModule=script.slice(script.indexOf('(function(){\n  const moveDiscount'),script.indexOf('}catch(err){console.error("JB 5",err)}'));
assert(cardModule.includes('function updateCard'));
for(const home of [true,false]){
 const hits=[],frames=[],cards=Array.from({length:117},(_,i)=>({isConnected:true,querySelectorAll:()=>[],querySelector(sel){if(sel==='.availability')hits.push(i)}}));
 let notify;
 const document={body:{matches:s=>home&&s.includes('.type-index')},querySelectorAll:s=>s==='.product'?cards:[]};
 vm.runInNewContext(cardModule,{document,performance:{now:()=>0},jbWatch(){},MutationObserver:class{constructor(cb){notify=cb}observe(){}},requestAnimationFrame:cb=>frames.push(cb)});
 assert.equal(hits.length,home?4:117);
 while(frames.length){let before=hits.length;frames.shift()();assert(hits.length-before<=10)}
 assert.deepEqual(hits,cards.map((_,i)=>i));
 const record={target:{nodeType:1,closest:()=>cards[8]},addedNodes:[]};
 notify([record,record]);frames.shift()();assert.equal(hits.length,118);assert.equal(hits.at(-1),8);
}
console.log("117 cards, homepage batches, other pages and repeated updates OK");
