from pathlib import Path
import re
s=Path('v3/jb-home.js').read_text()
css=Path('v3/jb-home.css').read_text()
def repl(a,b):
 global s
 assert s.count(a)==1,a
 s=s.replace(a,b)
def block(i):
 return next(b for b,n in re.findall(r'try\{(.*?)\}catch\(err\)\{console.error\("JB (\d+)",err\)\}',s,re.S) if n==str(i))
for i,var in [(11,'s'),(34,'n')]:
 b=block(i)
 m=re.search(r'(?:const|var) '+var+r'=document.createElement\("style"\);.*?\.textContent=`(.*?)`;document.head.appendChild\('+var+r'\);',b)
 assert m and '${' not in m[1]
 css+='\n'+m[1].replace('\\n','\n')+'\n'
 repl(m[0],'')
css+="""
.WhyBarefootHomepageContainer .custom-pagination{display:none}
@media(max-width:768px){
 .WhyBarefootHomepageContainer{overflow:visible;max-width:100%}
 .WhyBarefootHomepage{flex-flow:row nowrap;overflow-x:auto;scroll-snap-type:x mandatory;-webkit-overflow-scrolling:touch;width:100%}
 .WhyBarefootHomepage .WhyBarefootitem{min-width:80vw;scroll-snap-align:start;flex-shrink:0;box-sizing:border-box}
 .WhyBarefootHomepageContainer .custom-pagination{display:flex;justify-content:center;gap:8px;margin-bottom:12px}
 .WhyBarefootHomepageContainer .custom-dot{width:24px;height:3px;border-radius:2px;background:#bfbfbf;transition:background .3s}
 .WhyBarefootHomepageContainer .custom-dot.active{background:#222}
}
"""
repl('try{'+block(21)+'}catch(err){console.error("JB 21",err)}','')
repl(block(22),"""jbReady(function(){
  const section=document.querySelector('.WhyBarefootHomepageContainer');
  if(!section||section.querySelector('.custom-pagination'))return;
  const row=section.querySelector('.WhyBarefootHomepage'),title=section.querySelector('h2');
  if(!row||!title)return;
  const items=Array.from(row.querySelectorAll('.WhyBarefootitem'));
  if(items.length<2)return;
  const pager=document.createElement('div');
  pager.className='custom-pagination';
  pager.setAttribute('aria-hidden','true');
  const dots=items.map((_,i)=>{
    const dot=document.createElement('span');
    dot.className=i?'custom-dot':'custom-dot active';
    pager.appendChild(dot);
    return dot;
  });
  title.after(pager);
  let frame=0,active=0,step=0;
  function paint(){
    frame=0;
    if(!step)return;
    const index=Math.max(0,Math.min(items.length-1,Math.round(row.scrollLeft/step)));
    if(index===active)return;
    dots[active].classList.remove('active');
    dots[index].classList.add('active');
    active=index;
  }
  function queue(){if(!frame)frame=requestAnimationFrame(paint)}
  function measure(){step=items[1].offsetLeft-items[0].offsetLeft;queue()}
  row.addEventListener('scroll',queue,{passive:true});
  if('ResizeObserver' in window){
    const resize=new ResizeObserver(measure);
    resize.observe(row);resize.observe(items[0]);
  }else{window.addEventListener('resize',measure);requestAnimationFrame(measure)}
});
""")
repl('if(moveBanner())return;var e=new MutationObserver(function(){if(moveBanner()){e.disconnect()}});e.observe(document.body,{childList:true,subtree:true})','if(!moveBanner()){jbLoad(moveBanner);document.addEventListener("ShoptetDOMPageLoaded",moveBanner)}')
repl("slider=D.querySelector('.type-index .products-wrapper.product-slider-holder.has-navigation');if(!title||!slider||title.nextElementSibling!==slider)return;", """slider=title&&title.nextElementSibling;if(!slider||!slider.matches('.products-wrapper.product-slider-holder.has-navigation')||title.closest('.BrandOfTheWeekContainer'))return;""")
repl("img.loading='lazy';","img.loading='lazy';img.fetchPriority='low';")
repl('if(!t&&!n)return;', 'if(!t||!n)return;')
repl("var banners=document.querySelector('.footer-banners.row.banner-wrapper.banners-row');", """var banners=document.querySelector('.footer-banners.row.banner-wrapper.banners-row');
  var why=blog&&blog.previousElementSibling;
  if(why&&why.matches('.WhyBarefootHomepageContainer')&&banners&&!why.contains(banners))banners.before(why);""")
repl('i.appendChild(d);i.appendChild(r);const p=t&&t.title||n&&n.title;if(p&&p.parentNode)p.parentNode.insertBefore(a,p);if(t){d.appendChild(t.title);d.appendChild(t.products)}else{d.innerHTML=""}if(n){r.appendChild(n.title);r.appendChild(n.products)}else{r.innerHTML=""}', 'i.append(d,r);const marker=document.createComment("JB tabs");t.title.before(marker);d.append(t.title,t.products);r.append(n.title,n.products);marker.replaceWith(a);')
repl('try{/* Ježko Bežko – FAQ','try{jbReady(function(){/* Ježko Bežko – FAQ')
repl('}catch(err){console.error("JB 38",err)}','});}catch(err){console.error("JB 38",err)}')
css=re.sub(r'\s+',' ',css)
css=re.sub(r'\s*([{};,])\s*',r'\1',css)
assert css.count('{')==css.count('}') and '\\n' not in css
Path('v7/jb-home.css').write_text(css)
Path('v7/jb-home.js').write_text(s)
