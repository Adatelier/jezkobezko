(function(){function jbReady(f){if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",f);else f()}function jbLoad(f){if(document.readyState==="complete")f();else window.addEventListener("load",f)}
if(window.__JB_HOME_V3__)return;
window.__JB_HOME_V3__=true;
function arrangeHomepage(){
  var main=document.getElementById('content');
  var brand=main&&main.querySelector('.BrandOfTheWeekContainer');
  if(brand){
    var separator=main.querySelector('.jezkobezko-home-separator');
    if(!separator){
      separator=document.createElement('div');
      separator.className='jezkobezko-home-separator';
      var img=new Image();
      img.alt='';
      img.loading='lazy';img.fetchPriority='low';
      img.decoding='async';
      img.src='https://www.jezkobezko.sk/user/documents/upload/homepage-separator.png';
      separator.appendChild(img);
    }
    if(brand.previousElementSibling!==separator)brand.before(separator);
  }
  var blog=document.querySelector('.container-narrow .homepage-blog-wrapper.row.blog-wrapper');
  if(blog&&blog.nextElementSibling&&blog.nextElementSibling.matches(".jb-faqh,a[href='/novinky-a-tipy/']"))return;
  var banners=document.querySelector('.footer-banners.row.banner-wrapper.banners-row');
  var why=blog&&blog.previousElementSibling;
  if(why&&why.matches('.WhyBarefootHomepageContainer')&&banners&&!why.contains(banners))banners.before(why);
  if(blog&&banners&&blog.nextElementSibling!==banners&&!blog.contains(banners))banners.before(blog);
}
document.addEventListener('ShoptetDOMPageLoaded',arrangeHomepage);
try{jbReady(function(){var D=document,title=D.querySelector('.homepage-group-title.homepage-products-heading-3.h4'),slider=title&&title.nextElementSibling;if(!slider||!slider.matches('.products-wrapper.product-slider-holder.has-navigation')||title.closest('.BrandOfTheWeekContainer'))return;var img=D.querySelector('#footer img[alt="ZnackaTyzdna"]'),promoA=img&&img.closest('a'),BADGE='Akcia týždňa',href=(promoA&&promoA.getAttribute('href'))||'/akcia-tyzdna/',t=promoA&&promoA.querySelector('.extended-banner-title'),text=(t&&t.textContent.trim())||'';if(text.toLowerCase()===BADGE.toLowerCase())text='';var headline=text.replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]}).replace(/([-–−]?\s?\d+\s?%)/g,'<em>$1</em>'),cta='Pozri celú Akciu <span aria-hidden="true">→</span>';slider.classList.add('container');var w=D.createElement('div');w.className='BrandOfTheWeekContainer';title.parentNode.insertBefore(w,title);w.appendChild(title);var h=D.createElement('div');h.className='BrandOfTheWeekHead container';h.innerHTML='<span class="BrandOfTheWeekHeading">'+BADGE+'</span>'+(headline?'<h2 class="BrandOfTheWeekTitle">'+headline+'</h2>':'<span class="BrandOfTheWeekTitle"></span>')+'<a class="BrandOfTheWeekLink" href="'+href+'">'+cta+'</a>';w.appendChild(h);w.appendChild(slider);var b=D.createElement('a');b.className='BrandOfTheWeekLink BrandOfTheWeekLinkBottom';b.href=href;b.innerHTML=cta;w.appendChild(b);var row=D.querySelector('#content .row.banners-row');if(row)row.insertAdjacentElement('afterend',w)});
}catch(err){console.error("JB 4",err)}
arrangeHomepage();
if(document.readyState==="loading")jbReady(arrangeHomepage);
try{jbReady(()=>{const norm=e=>(e||"").trim().toLowerCase().normalize("NFD").replace(/\p{Diacritic}/gu,"");const e=Array.from(document.querySelectorAll(".homepage-group-title"));const pick=t=>{const n=e.find(e=>norm(e.textContent)===norm(t));if(!n)return null;const s=n.nextElementSibling;if(!s||!s.classList.contains("products-wrapper")||!s.classList.contains("product-slider-holder")||!s.classList.contains("has-navigation"))return null;return{title:n,products:s}};const t=pick("Novinky");const n=pick("Bestsellery")||pick("Bestseller")||pick("Bestsellers");if(!t||!n)return;const a=document.createElement("div");a.className="Bestsellers_News_box";const i=document.createElement("div");i.className="Besseller_News_container container";a.appendChild(i);const o=document.createElement("div");o.className="BN_tabs";const l=document.createElement("button");l.type="button";l.className="BN_tab is-active";l.textContent="Novinky";const c=document.createElement("button");c.type="button";c.className="BN_tab";c.textContent="Bestsellery";o.appendChild(l);o.appendChild(c);i.appendChild(o);const d=document.createElement("div");d.className="BN_panel is-active";const r=document.createElement("div");r.className="BN_panel";i.append(d,r);const marker=document.createComment("JB tabs");t.title.before(marker);d.append(t.title,t.products);r.append(n.title,n.products);marker.replaceWith(a);const setActive=e=>{const t=e==="news";l.classList.toggle("is-active",t);c.classList.toggle("is-active",!t);d.classList.toggle("is-active",t);r.classList.toggle("is-active",!t)};l.addEventListener("click",()=>setActive("news"));c.addEventListener("click",()=>setActive("best"))});
}catch(err){console.error("JB 11",err)}

try{jbReady(function(){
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
}catch(err){console.error("JB 22",err)}
try{jbReady(function(){if(!document.body.classList.contains("type-index"))return;function moveBanner(){var e=document.querySelector(".benefitBanner.position--benefitHomepage");var n=document.querySelector(".row.banners-row");if(!e||!n)return false;if(e.previousElementSibling===n)return true;n.parentNode.insertBefore(e,n.nextSibling);return true}if(!moveBanner()){jbLoad(moveBanner);document.addEventListener("ShoptetDOMPageLoaded",moveBanner)}});
}catch(err){console.error("JB 28",err)}
try{jbLoad(function(){const e=document.querySelector(".homepage-blog-wrapper.row.blog-wrapper");if(!e)return;const t=document.createElement("a");t.href="/novinky-a-tipy/";t.textContent="Ďalšie články";t.style.cssText="display: block;width: fit-content;margin: 0px auto;padding: 10px 28px;background: #A38B67;color: #fff;text-decoration: none;cursor: pointer;margin-bottom: 30px;";t.addEventListener("mouseenter",function(){this.style.textDecoration="underline"});t.addEventListener("mouseleave",function(){this.style.textDecoration="none"});e.parentNode.insertBefore(t,e.nextSibling)});
}catch(err){console.error("JB 29",err)}
try{(function(){if(document.querySelector(".trust-bar"))return;var t=`\n    <div class="trust-bar">\n      <div class="trust-bar__inner">\n        <div class="trust-bar__item">\n          <div class="trust-bar__stars"><span></span><span></span><span></span><span></span><span></span></div>\n          <div class="trust-bar__text"><strong>4.9 / 5</strong><span>z 2 480+ recenzií</span></div>\n        </div>\n        <div class="trust-bar__divider"></div>\n        <div class="trust-bar__item">\n          <div class="trust-bar__icon">\n            <svg viewBox="0 0 16 16" fill="none"><path d="M8 1.5C4.41 1.5 1.5 4.41 1.5 8S4.41 14.5 8 14.5 14.5 11.59 14.5 8 11.59 1.5 8 1.5zm3.47 5.64l-4 4a.75.75 0 01-1.06 0l-2-2a.75.75 0 111.06-1.06l1.47 1.47 3.47-3.47a.75.75 0 111.06 1.06z" fill="#0F6E56"></path></svg>\n          </div>\n          <div class="trust-bar__text"><strong>130 000+</strong><span>spokojných zákazníkov</span></div>\n        </div>\n      </div>\n    </div>`;function init(){var n=document.querySelector(".row.banners-row");if(!n||document.querySelector(".trust-bar"))return;n.insertAdjacentHTML("afterend",t);document.documentElement.style.overflowX="hidden"}if(document.readyState==="loading"){jbReady(init)}else{init()}})();
}catch(err){console.error("JB 34",err)}
try{jbReady(function(){/* Ježko Bežko – FAQ na hlavnej stránke v1.2 (len hlavná strana, vykreslí sa až pri scrollovaní) */
(function(){
 if(!document.body.classList.contains('in-index'))return;
 if(document.querySelector('.jb-faqh'))return;
 var anchor=document.querySelector('.homepage-blog-wrapper')||document.querySelector('.footer-banners');
 if(!anchor||!anchor.parentNode)return;
 if(anchor.nextElementSibling&&anchor.nextElementSibling.tagName==='A')anchor=anchor.nextElementSibling;
 var ph=document.createElement('section');ph.className='jb-faqh';ph.style.minHeight='560px';
 anchor.parentNode.insertBefore(ph,anchor.nextSibling);
 var done=0;
 function build(){if(done)return;done=1;
 var T=[
 {id:'velkost',n:'Veľkosť a výber',q:[
  ['Ako zistím správnu veľkosť?','Zmerajte chodidlo od päty po najdlhší prst a pripočítajte nadmerok. Postup nájdete v návode [[L:/novinky-a-tipy/ako-spravne-zmerat/|Ako správne zmerať nohu]]. Každá karta produktu má aj veľkostnú tabuľku a nadmerkový ťahák.'],
  ['Aký nadmerok mám počítať?','Pri detskej obuvi zvyčajne 0,6 až 1,2 cm podľa typu topánky a veľkosti, presné rozpätie vidíte na karte produktu. Dospelým zvyčajne stačí približne 0,6 cm. Všetko rozpísané nájdete v článku [[L:/novinky-a-tipy/vsetko-o-nadmerku--kolko-volneho-miesta-potrebuje-dieta-v-topankach-pre-zdravy-vyvoj/|Všetko o nadmerku]].'],
  ['Pomôžete mi vybrať topánky podľa dĺžky a šírky nohy?','Áno. Na stránke [[L:/vyberieme-topanky-za-vas/|Vyberieme topánky za vás]] zadáte dĺžku nohy, šírku a sezónu a ukážeme vám modely, ktoré sedia a máme ich skladom.'],
  ['Kedy dieťa potrebuje prvé topánky?','Topánky sú potrebné až keď dieťa začne samostatne chodiť po priestore. Kým nechodí, stačia capačky alebo ponožky. Viac v článku [[L:/novinky-a-tipy/ake-topanky-na-prve-kroky/|Aké topánky na prvé kroky]].']]},
 {id:'znacky',n:'Ponuka a značky',q:[
  ['Aké značky predávate?','Ponúkame <b>overené značky</b>, ktoré poznáme a skúšame, napríklad [[L:/znacka/protetika/|Protetika]], [[L:/znacka/froddo/|Froddo]], [[L:/znacka/d-d-step/|D.D.Step]], [[L:/znacka/biomecanics/|Biomecanics]], [[L:/znacka/bundgaard/|Bundgaard]], [[L:/znacka/primigi/|Primigi]], [[L:/znacka/jonap/|Jonap]], [[L:/znacka/garvalin/|Garvalin]], [[L:/znacka/reima/|Reima]] a [[L:/znacka/mikk-line/|Mikk-Line]].'],
  ['Prinášate aj novinky a trendy značky?','Áno. Okrem overených značiek hľadáme aj trendy novinky, ktoré prinášame na náš trh, napríklad [[L:/znacka/beppi/|Beppi]], [[L:/znacka/muris/|Muris]] alebo [[L:/znacka/chetto/|Chetto]]. Každú značku si pred zaradením do ponuky preverujeme.'],
  ['Predávate aj obuv pre dospelých?','Áno, u nás sa kvalitne obuje celá rodina. Pozrite si [[L:/damske-topanky/|dámske topánky]] a [[L:/panske-topanky/|pánske topánky]].']]},
 {id:'doprava',n:'Doprava a platba',q:[
  ['Kedy objednávku odošlete?','Objednávky odosielame <b>v ten istý deň, najneskôr do 24 hodín</b> od prijatia platby, aby ste balíček mali čo najskôr. Objednávky z piatka poobede a cez víkend odosielame v pondelok.'],
  ['Koľko stojí doprava po Slovensku?','Packeta výdajné miesto <b>2,90 €</b>, DPD výdajné miesto <b>3,50 €</b> (obe od 75 € zdarma), Packeta kuriér <b>3,90 €</b>, GLS alebo DPD kuriér <b>4,90 €</b>. Do Česka a zahraničia nájdete ceny na stránke [[L:/doprava-tovaru/|Doprava tovaru]].'],
  ['Ako dlho trvá doručenie?','Na výdajné miesto (Packeta, DPD) <b>1 – 3 pracovné dni od odoslania</b>, kuriérom do 2 pracovných dní, väčšinou nasledujúci deň. Do zahraničia 2 – 4 pracovné dni od odovzdania kuriérovi.'],
  ['Aké možnosti platby máte?','Ponúkame širokú ponuku bezpečných foriem platby za nákup. Kartou online, Apple Pay, Google Pay, rýchla platba cez banku, prevodom na účet, dobierkou (pri objednávkach <b>do 250 €</b>) a v predajni v hotovosti alebo kartou. Pri platbe prevodom odosielame tovar po pripísaní platby na náš účet.']]},
 {id:'vratenie',n:'Vrátenie a reklamácia',q:[
  ['Ako môžem vrátiť alebo reklamovať tovar?','Všetko vybavíte online cez formulár na stránke [[L:/vratenie-a-reklamacia-tovaru/|Vrátenie a reklamácia]]. Tovar môžete vrátiť do <b>14 dní od doručenia</b>. Reklamácie vybavujeme čo najrýchlejšie, <b>najneskôr do 30 dní</b>, a pri uznanej reklamácii hradíme dopravu. Ak si s niečím nebudete vedieť rady, radi vám pomôžeme.'],
  ['Dá sa tovar vrátiť, ak nesedí?','Áno. Topánky musia byť nenosené, nepoškodené, s visačkami a v originálnej krabici. Peniaze vraciame do 14 dní od prijatia zásielky. Vrátiť môžete aj osobne v predajni bez poplatku.'],
  ['Dá sa vymeniť veľkosť?','Priama výmena nie je možná. Tovar vrátite, peniaze vám vrátime a vytvoríte si novú objednávku vo veľkosti, ktorá sedí.'],
  ['Ako vrátim tovar cez Packetu?','Vyplníte online formulár, kód na podanie zásielky vám príde ihneď e-mailom a balík odnesiete na ktorékoľvek výdajné miesto Packety, štítok netlačíte. Poplatok 2,80 € sa odpočíta z vrátenej sumy.']]},
 {id:'predajna',n:'Predajňa',q:[
  ['Kde vás nájdem a aké sú otváracie hodiny?','Na prvom poschodí OC Retro, <b>Nevädzova 6, 821 01 Bratislava</b>. Otvorené máme Po – Pi <b>9:30 – 19:00</b>, v sobotu <b>10:00 – 18:00</b>, v nedeľu zatvorené. V objekte je podzemné parkovisko, prvé 2 hodiny zadarmo.'],
  ['Dá sa tovar vyskúšať alebo rezervovať v predajni?','Áno. Vyberte si topánky v e-shope, v objednávke zvoľte <b>osobný odber v predajni</b> a platbu v predajni. Objednávku pripravíme najneskôr nasledujúci pracovný deň a rezervujeme ju 3 pracovné dni. V predajni si topánky vyskúšate a zaplatíte len to, čo vám sadne.']]}
 ];
 function L(s){return s.replace(/\[\[L:([^|]+)\|([^\]]+)\]\]/g,'<a href="$1">$2</a>');}
 function P(s){return s.replace(/\[\[L:[^|]+\|([^\]]+)\]\]/g,'$1').replace(/<[^>]+>/g,'');}
 var css='.jb-faqh{max-width:960px;margin:48px auto;padding:0 16px;font-family:inherit;color:#1f1f1f}'+
 '.jb-faqh .jbf-k{text-transform:uppercase;letter-spacing:.08em;font-size:12px;color:#777;margin:0 0 4px;text-align:center}'+
 '.jb-faqh h2{text-align:center;margin:0 0 8px;font-size:28px}'+'.jbf-sub{text-align:center;margin:0 0 20px;color:#555}'+
 '.jbf-tabs{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin:0 0 20px;padding:0;list-style:none}'+
 '.jbf-tabs button{border:1px solid #d6d6d6;background:#fff;color:#1f1f1f;padding:9px 16px;border-radius:999px;font:inherit;font-size:14px;cursor:pointer}'+
 '.jbf-tabs button[aria-selected=true]{background:#1f1f1f;color:#fff;border-color:#1f1f1f}'+
 '.jbf-pane[hidden]{display:none}'+
 '.jbf-pane details{border-bottom:1px solid #e6e6e6}'+
 '.jbf-pane summary{cursor:pointer;list-style:none;padding:16px 28px 16px 0;font-weight:600;position:relative}'+
 '.jbf-pane summary::-webkit-details-marker{display:none}'+
 '.jbf-pane summary:after{content:"+";position:absolute;right:4px;top:12px;font-size:22px;font-weight:400}'+
 '.jbf-pane details[open] summary:after{content:"\\2212"}'+
 '.jbf-pane details p{margin:0 0 16px;line-height:1.6;color:#444}'+
 '.jbf-pane a{text-decoration:underline}'+
 '.jbf-help{margin-top:28px;background:#f6f4f1;border-radius:12px;padding:22px;text-align:center}'+
 '.jbf-help b{display:block;font-size:18px;margin-bottom:6px}'+
 '.jbf-help p{margin:0 0 10px;color:#444}'+
 '.jbf-help a{display:inline-block;margin:2px 10px;font-weight:600}';
 var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
 var w=document.createElement('section');w.className='jb-faqh';w.setAttribute('aria-label','Časté otázky');
 var h='<p class="jbf-k">na čo sa nás pýtate</p><h2>Časté otázky</h2><p class="jbf-sub">Predávame overené značky a hľadáme aj trendy novinky, ktoré prinášame na náš trh.</p><ul class="jbf-tabs" role="tablist">';
 T.forEach(function(t,i){h+='<li><button type="button" role="tab" data-t="'+t.id+'" aria-selected="'+(i==0)+'">'+t.n+'</button></li>';});
 h+='</ul>';
 T.forEach(function(t,i){h+='<div class="jbf-pane" role="tabpanel" data-p="'+t.id+'"'+(i?' hidden':'')+'>';
  t.q.forEach(function(q){h+='<details><summary>'+q[0]+'</summary><p>'+L(q[1])+'</p></details>';});h+='</div>';});
 h+='<div class="jbf-help"><b>Nenašli ste odpoveď?</b><p>Radi poradíme, pondelok až piatok 9:00 – 16:00.</p><a href="tel:+421948123802">+421 948 123 802</a><a href="mailto:info@jezkobezko.sk">info@jezkobezko.sk</a></div>';
 w.innerHTML=h;
 if(ph.parentNode)ph.parentNode.replaceChild(w,ph);
 w.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('button[data-t]');if(!b)return;
  w.querySelectorAll('button[data-t]').forEach(function(x){x.setAttribute('aria-selected',x===b);});
  w.querySelectorAll('.jbf-pane').forEach(function(p){p.hidden=p.getAttribute('data-p')!==b.getAttribute('data-t');});});
 var ld={'@context':'https://schema.org','@type':'FAQPage',mainEntity:[]};
 T.forEach(function(t){t.q.forEach(function(q){ld.mainEntity.push({'@type':'Question',name:q[0],acceptedAnswer:{'@type':'Answer',text:P(q[1])}});});});
 var s=document.createElement('script');s.type='application/ld+json';s.text=JSON.stringify(ld);document.head.appendChild(s);
 }
 if('IntersectionObserver' in window){var io=new IntersectionObserver(function(e){if(e[0].isIntersecting){io.disconnect();build();}},{rootMargin:'600px 0px'});io.observe(ph);}
 else{jbLoad(build);}
})();

});}catch(err){console.error("JB 38",err)}
})();
