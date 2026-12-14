(function(){
const jbWatch=window.jbWatch||(window.jbWatch=(()=>{
  const handlers=[],jobs=new Set(),items=new Map();
  let selectors='',frame=0,observer=null;
  function run(fn,arg){try{fn(arg)}catch(err){console.error('JB watch',err)}}
  function flush(){
    frame=0;
    const queued=Array.from(jobs),targets=Array.from(items);
    jobs.clear();
    items.clear();
    for(const fn of queued)run(fn);
    for(const [el,fns] of targets)for(const fn of fns)run(fn,el);
    if(observer)observer.takeRecords();
  }
  function mark(el,removed){
    for(const handler of handlers){
      if(!el.matches(handler.selector))continue;
      if(!handler.each)jobs.add(handler.fn);
      else if(!removed){
        let set=items.get(el);
        if(!set)items.set(el,set=new Set());
        set.add(handler.fn);
      }
    }
  }
  function scan(records){
    if(!selectors)return;
    for(const record of records){
      let owner=record.target.nodeType===1?record.target:record.target.parentElement;
      owner=owner&&owner.closest(selectors);
      while(owner){
        mark(owner,false);
        owner=owner.parentElement&&owner.parentElement.closest(selectors);
      }
      for(const el of record.addedNodes){
        if(el.nodeType!==1||!el.isConnected)continue;
        if(el.matches(selectors))mark(el,false);
        if(el.firstElementChild)for(const child of el.querySelectorAll(selectors))mark(child,false);
      }
      for(const el of record.removedNodes)if(el.nodeType===1&&el.matches(selectors))mark(el,true);
    }
    if((jobs.size||items.size)&&!frame)frame=requestAnimationFrame(flush);
  }
  function watch(selector,fn,each){
    const handler={selector,fn,each:!!each};
    handlers.push(handler);
    selectors=handlers.map(item=>item.selector).join(',');
    if(!observer){
      observer=new MutationObserver(scan);
      observer.observe(document.body,{childList:true,subtree:true});
    }
    return function unwatch(){
      const index=handlers.indexOf(handler);
      if(index>-1)handlers.splice(index,1);
      selectors=handlers.map(item=>item.selector).join(',');
    };
  }
  watch.drop=function(){if(observer)observer.takeRecords()};
  return watch;
})());
const jbAfterPaint=fn=>requestAnimationFrame(()=>setTimeout(fn,0));


try{$(function(){var e=[{label:"SK",code:"EUR"},{label:"CZ",code:"CZK"},{label:"PL",code:"PLN"},{label:"HU",code:"HUF"}];function getActiveCurrency(){if(!Array.isArray(window.dataLayer))return"EUR";for(var e=window.dataLayer.length-1;e>=0;e--){var t=window.dataLayer[e];if(t&&t.shoptet&&t.shoptet.currency){return String(t.shoptet.currency).toUpperCase()}}return"EUR"}function buildSwitcher(t){var n=$('<div class="'+t+'"></div>');e.forEach(function(e){$("<a></a>").attr("href","/action/Currency/changeCurrency/?currencyCode="+e.code).attr("data-code",e.code).text(e.label).appendTo(n)});return n}function setActive(e){var t=getActiveCurrency();e.find("a").removeClass("active");e.find('a[data-code="'+t+'"]').addClass("active")}function initDesktop(){var e=$(".container.navigation-wrapper.header-top-wrapper");if(!e.length)return;if(e.find(".customLangConatiner").length)return;var t=buildSwitcher("customLangConatiner");setActive(t);e.prepend(t)}function initMobile(){var e=$(".navigation-in.menu").first();if(!e.length)return;if(e.find(".customLangConatinerMobile").length)return;var t=buildSwitcher("customLangConatinerMobile");setActive(t);e.append(t)}function refreshActiveStates(){$(".customLangConatiner, .customLangConatinerMobile").each(function(){setActive($(this))})}function initAll(){initDesktop();initMobile();refreshActiveStates()}if(!$("#customLangConatinerStyle").length){$('<style id="customLangConatinerStyle">      .container.navigation-wrapper.header-top-wrapper{position:relative;}      .customLangConatiner{margin-top:-15px;display:flex;gap:5px;transform:translate(0,-100%);position:absolute;text-align:right;right:0;top:0;background:#CDCDCE;padding:5px;}      .customLangConatiner a,.customLangConatinerMobile a{color:inherit;text-decoration:none;}      .customLangConatiner a.active,.customLangConatinerMobile a.active{text-decoration:underline;}      .customLangConatinerMobile{display:flex;gap:5px;padding:12px 0 4px;}    </style>').appendTo("head")}initAll();jbWatch('.header-top-wrapper,.navigation-in.menu,.customLangConatiner,.customLangConatinerMobile',initAll);});}catch(err){console.error("JB 1",err)}
try{var parentElementNavigation=document.querySelector(".navigation-buttons");if(parentElementNavigation){parentElementNavigation.insertAdjacentHTML("afterbegin",'<a href="/login/?backTo=%2F" style="display:flex" class="pre-web-link login toggle-window" data-target="login" data-testid="signin" rel="nofollow"><span></span></a>')}
}catch(err){console.error("JB 2",err)}
try{document.addEventListener("DOMContentLoaded",function(){var e=document.querySelector(".top-navigation-bar ul"),t=document.querySelector(".header-top .navigation-buttons");if(e&&t)t.insertBefore(e,t.firstChild)});
}catch(err){console.error("JB 3",err)}
try{(function(){
  const moveDiscount=document.body.matches('.type-category,.type-product,.type-manufacturer-detail');
  const manufacturer=document.body.matches('.type-manufacturer-detail');
  const home=document.body.matches('.type-index,.in-index');
  const pending=new Set();
  let frame=0;
  function cleanDiscount(el){
    if(el.textContent.includes('('))el.textContent=el.textContent.replace('(','').replace(')','').trim();
  }
  function updateCard(card) {
    if(!card.isConnected)return;
    if(moveDiscount) {
      const badge=card.querySelector('.prices .price-save:not(.moved)');
      if(badge){
        const image=manufacturer?card.querySelector('.p .image'):card.querySelector('.p .image img')?.parentNode;
        if(image){
          if(manufacturer)badge.style.cssText='display:block!important;padding:2px 10px;background:#D55669;color:#fff;position:absolute;bottom:0;right:0;font-weight:500;z-index:10;';
          image.appendChild(badge);
          badge.classList.add('moved');
        }
      }
    }
    card.querySelectorAll('.price-save.moved').forEach(cleanDiscount);
    const stock=card.querySelector('.availability'), bottom=card.querySelector('.p-bottom');
    if(!stock||!bottom)return;
    const checks=card.querySelectorAll('.check-product');
    for(let i=1;i<checks.length;i++)checks[i].remove();
    let check=checks[0];
    if(!check){
      check=document.createElement('div');
      check.className='check-product';
    }
    if(check.dataset.jbCard!=='1'){
      check.style.cssText='text-align:left;margin-top:-20px;width:max-content;z-index:8;position:relative;';
      check.dataset.jbCard='1';
    }
    if(bottom.nextElementSibling!==check)bottom.after(check);
    if(check.nextElementSibling!==stock)check.after(stock);
    const href=card.querySelector('a.name')?.getAttribute('href')||'';
    let link=check.querySelector('a');
    if(!link||link.textContent!=='Pozrieť viac'){
      link=document.createElement('a');
      link.textContent='Pozrieť viac';
      link.style.cssText='font-weight:700;color:#000;font-size:12px;';
      check.replaceChildren(link);
    }
    if(link.getAttribute('href')!==href)link.setAttribute('href',href);
  }
  function more(){
    document.querySelectorAll('.loadMore[data-context="products"] .js-loadMore__button--products').forEach(el=>{
      if(el.textContent.trim()!=='Ďalšie')el.textContent='Ďalšie';
    });
  }
  function flush(){
    frame=0;
    if(!home){
      const cards=Array.from(pending);
      pending.clear();
      for(const card of cards)updateCard(card);
      return;
    }
    const start=performance.now();
    let count=0;
    for(const card of pending){
      pending.delete(card);
      updateCard(card);
      if(++count>=10||performance.now()-start>=4)break;
    }
    jbWatch.drop();
    if(pending.size)frame=requestAnimationFrame(flush);
  }
  function start(){
    const cards=document.querySelectorAll('.product');
    if(home){
      cards.forEach((card,index)=>{if(index<4)updateCard(card);else pending.add(card)});
      if(pending.size)frame=requestAnimationFrame(flush);
    }else cards.forEach(updateCard);
    more();
    jbWatch('.loadMore,.js-loadMore__button--products',more);
    jbWatch('.product',card=>{if(home){pending.add(card);if(!frame)frame=requestAnimationFrame(flush)}else updateCard(card)},true);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
}catch(err){console.error("JB 5",err)}
try{(function(){let t=false;let e=false;let r=false;const n=new Map;function getVariantLists(){return Array.from(document.querySelectorAll(".p-variants-block .variant-list"))}function getVariantSelects(){return Array.from(document.querySelectorAll(".p-variants-block .variant-list select.hidden-split-parameter"))}function getParamId(t){return(t.getAttribute("data-parameter-id")||(t.id||"").replace("parameter-id-","")||"").trim()}function rememberOriginalOrder(t){const e=getParamId(t);if(!e)return;if(n.has(e))return;const r=Array.from(t.options).map(t=>(t.value||"").trim()).filter(t=>t);n.set(e,r)}function getNecessaryVariantData(){try{return window.shoptet&&window.shoptet.variantsSplit&&window.shoptet.variantsSplit.necessaryVariantData||null}catch(t){return null}}function parseComboKeyToPairs(t){const e=String(t||"").split("-");const r=new Map;for(let t=0;t<e.length-1;t+=2){r.set(e[t],e[t+1])}return r}function setSelectValue(t,e){if(!t)return false;const r=String(e||"").trim();if(!r)return false;const n=Array.from(t.options).some(t=>String(t.value||"").trim()===r);if(!n)return false;t.value=r;t.dispatchEvent(new Event("change",{bubbles:true}));return true}function clearSelectValue(t){if(!t)return;t.value="";t.dispatchEvent(new Event("change",{bubbles:true}))}function detectPrimarySelect(t){const e=t.find(t=>getParamId(t)==="5");return e||t[0]||null}function buildPrimaryMap(t,e){const r=new Map;const n=getNecessaryVariantData();if(!n||!e)return r;const a=getParamId(e);if(!a)return r;const i=new Map;t.forEach(t=>{const e=getParamId(t);if(!e)return;Array.from(t.options).forEach(t=>{const r=String(t.value||"").trim();if(!r)return;i.set(e+"|"+r,String(t.textContent||"").trim())})});Object.keys(n).forEach(t=>{const e=parseComboKeyToPairs(t);const s=e.get(a);if(!s)return;const o=n[t]||{};const l=!!o.isNotSoldOut||String(o.availabilityName||"").toLowerCase().includes("skladom");if(!r.has(s)){r.set(s,{inStock:l,availabilityName:o.availabilityName||"",pairs:e,optTextByPidVal:i})}else{const t=r.get(s);if(!t.inStock&&l){r.set(s,{inStock:l,availabilityName:o.availabilityName||"",pairs:e,optTextByPidVal:i})}}});return r}function hideNonPrimaryVariantLists(t){const e=t?getParamId(t):null;getVariantLists().forEach(t=>{const r=t.querySelector("select.hidden-split-parameter");if(!r)return;const n=getParamId(r);if(!n)return;if(e&&n!==e){t.style.display="none"}else{t.style.display=""}})}function ensureInfoPanel(t){if(!t)return null;let e=t.querySelector(".custom-variant-info-panel");if(e)return e;e=document.createElement("div");e.className="custom-variant-info-panel";t.appendChild(e);return e}function renderInfo(t,e,r,n,a){if(!t)return;t.innerHTML="";const i=getParamId(r);if(!a||!n.has(a))return;const s=n.get(a);const o=s.pairs;const l=s.optTextByPidVal;const c=[];e.forEach(t=>{const e=getParamId(t);if(!e||e===i)return;const r=o.get(e);if(!r)return;const n=(t.getAttribute("data-parameter-name")||"").trim()||"Parameter "+e;const a=l.get(e+"|"+r)||r;c.push({name:n,valText:a})});if(!c.length)return;const u=document.createElement("div");u.className="custom-variant-info";c.forEach(t=>{const e=document.createElement("div");e.className="custom-variant-info-line";e.textContent=t.name+": "+t.valText;u.appendChild(e)});t.appendChild(u)}function getRequestedParameterValueId(){try{const t=new URL(window.location.href);return(t.searchParams.get("parameterValueId")||"").trim()}catch(t){return""}}function applyFullCombination(t,r,n,a){const i=String(a||"").trim();if(!i)return false;const s=n.get(i);if(!s)return false;const o=getParamId(r);if(!o)return false;e=true;t.forEach(clearSelectValue);setSelectValue(r,i);t.forEach(t=>{const e=getParamId(t);if(!e||e===o)return;const r=s.pairs.get(e);if(r){setSelectValue(t,r)}});e=false;return true}function applyInitialUrlSelection(t,e,n){if(r)return false;const a=getRequestedParameterValueId();if(!a)return false;if(!n.has(a))return false;const i=String(e.value||"").trim();const s=n.get(a);const o=getParamId(e);let l=i===a;if(l){t.forEach(t=>{const e=getParamId(t);if(!e||e===o)return;const r=String(s.pairs.get(e)||"").trim();const n=String(t.value||"").trim();if(r&&n!==r){l=false}})}if(!l){const r=applyFullCombination(t,e,n,a);if(!r)return false}r=true;return true}function buildPrimaryPills(t,e,r,a){if(!t||!e)return;rememberOriginalOrder(t);const i=e.querySelector(".custom-size-variants, .custom-variants");if(i)i.remove();t.style.display="none";t.classList.add("custom-variants-hidden");const s=document.createElement("div");s.classList.add("custom-size-variants","custom-variants");const o=getParamId(t);const l=(t.value||"").trim();const c=n.get(o)||[];const u=Array.from(t.options).filter(t=>(t.value||"").trim());const d=new Map(u.map(t=>[(t.value||"").trim(),t]));function clearActive(){s.querySelectorAll(".size-option, .custom-variant-pill").forEach(t=>{t.classList.remove("active","is-active");t.setAttribute("aria-pressed","false")})}function applySelection(e){applyFullCombination(r,t,a,e)}function createPill(e,r){const n=a.get(e)||null;const i=n?!!n.inStock:true;const o=n?!i:false;const c=document.createElement("div");c.classList.add("size-option","custom-variant-pill");if(n&&!i)c.classList.add("not-ava-combo");else c.classList.add("is-stock");c.textContent=r;c.setAttribute("data-value",e);c.setAttribute("data-tooltip",r);c.setAttribute("role","button");c.setAttribute("aria-pressed","false");c.tabIndex=o?-1:0;if(o)c.setAttribute("aria-disabled","true");if(!o){c.addEventListener("click",function(){const r=(t.value||"").trim()===e;if(r)return;clearActive();c.classList.add("active","is-active");c.setAttribute("aria-pressed","true");jbAfterPaint(function(){applySelection(e);rebuildAll()})});c.addEventListener("keydown",function(t){if(t.key==="Enter"||t.key===" "||t.key==="Spacebar"){t.preventDefault();c.click()}})}if(e===l){c.classList.add("active","is-active");c.setAttribute("aria-pressed","true")}s.appendChild(c)}const f=new Set;c.forEach(t=>{const e=d.get(t);if(!e)return;createPill(t,String(e.textContent||"").trim());f.add(t)});u.forEach(t=>{const e=(t.value||"").trim();if(!e||f.has(e))return;createPill(e,String(t.textContent||"").trim())});e.appendChild(s)}function rebuildAll(){const r=getVariantSelects();if(!r.length)return;const n=detectPrimarySelect(r);if(!n)return;const a=n.closest(".variant-list");if(!a)return;rememberOriginalOrder(n);const i=buildPrimaryMap(r,n);if(!i.size)return;const s=applyInitialUrlSelection(r,n,i);if(s){setTimeout(rebuildAll,0);return}hideNonPrimaryVariantLists(n);buildPrimaryPills(n,a,r,i);const o=ensureInfoPanel(a);renderInfo(o,r,n,i,(n.value||"").trim());r.forEach(r=>{if(r.dataset._customVariantsBound)return;r.addEventListener("change",function(){if(e)return;if(t)return;t=true;setTimeout(()=>{t=false;rebuildAll()},0)});r.dataset._customVariantsBound="1"})}document.addEventListener("DOMContentLoaded",rebuildAll);document.addEventListener("ShoptetDOMContentLoaded",rebuildAll);document.addEventListener("ShoptetDOMProductsLoaded",rebuildAll);document.addEventListener("ShoptetDOMSearchResultsLoaded",rebuildAll)})();
}catch(err){console.error("JB 6",err)}
try{(function(){function replaceText(){var e=document.querySelector(".category-header-pagination");if(!e||!e.textContent.includes("položiek celkom"))return;e.innerHTML=e.innerHTML.replace("položiek celkom","položiek skladom")}if(document.readyState==="loading"){document.addEventListener("DOMContentLoaded",replaceText)}else{replaceText()}document.addEventListener("ShoptetDOMPageLoaded",function(){setTimeout(replaceText,100)})})();
}catch(err){console.error("JB 12",err)}
try{(function(){var e=767;var t="adtl-mobile-collapse-css";var n="data-adtl-mobile-collapse-init";function isMobile(){return window.matchMedia("(max-width: "+e+"px)").matches}function injectCssOnce(){if(document.getElementById(t))return;var n=`\n      @media (max-width:${e}px){\n        .adtl-mc-wrap { margin: 10px 0; }\n        .adtl-mc-head{\n          width:100%;\n          display:flex;\n          align-items:center;\n          justify-content:space-between;\n          gap:10px;\n          padding:10px 12px;\n          border-radius:0px;\n          background: #fff;\n          border: 1px solid black;\n          cursor:pointer;\n          -webkit-tap-highlight-color: transparent;\n        }\n        .adtl-mc-title{ font-weight:600; font-size:14px; line-height:1.2; justify-self: flex-start;}\n        .adtl-mc-sub{ font-size:12px; opacity:.7; float: inline-start;}\n        .adtl-mc-chev{ transition: transform .2s ease; }\n        .adtl-mc-wrap.is-open .adtl-mc-chev{ transform: rotate(180deg); }\n        .adtl-mc-body{ margin-top:10px; }\n        .adtl-mc-wrap.is-closed .adtl-mc-body{ display:none !important; }\n      }\n    `;var a=document.createElement("style");a.id=t;a.appendChild(document.createTextNode(n));document.head.appendChild(a)}function makeChevron(){var e=document.createElement("span");e.className="adtl-mc-chev";e.setAttribute("aria-hidden","true");e.textContent="▾";return e}function wrapSection(e){if(!e||!e.el||e.el.closest(".adtl-mc-wrap"))return;var t=e.el;var n=document.createElement("div");n.className="adtl-mc-wrap is-closed";var a=document.createElement("button");a.type="button";a.className="adtl-mc-head";a.setAttribute("aria-expanded","false");var i=document.createElement("div");var r=document.createElement("div");r.className="adtl-mc-title";r.textContent=e.title||"Filtrovanie";var l=document.createElement("div");l.className="adtl-mc-sub";l.textContent=e.subtitle||"";i.appendChild(r);if(e.subtitle)i.appendChild(l);a.appendChild(i);a.appendChild(makeChevron());var d=document.createElement("div");d.className="adtl-mc-body";t.parentNode.insertBefore(n,t);d.appendChild(t);n.appendChild(a);n.appendChild(d);function setOpen(e){n.classList.toggle("is-open",e);n.classList.toggle("is-closed",!e);a.setAttribute("aria-expanded",e?"true":"false")}a.addEventListener("click",function(){var e=n.classList.contains("is-open");setOpen(!e)});if(e.shouldOpen&&e.shouldOpen(t))setOpen(true);return n}function initAvailabilityRow(){var e=document.querySelector(".adtl-availability-row");if(!e)return;wrapSection({el:e,title:"Dostupnosť / štítky",subtitle:"Zobraziť možnosti",shouldOpen:function(e){return!!e.querySelector(".adtl-av-item.is-active")}})}function initFilterBar(){var e=document.querySelector(".adtl-filter-bar");if(!e)return;wrapSection({el:e,title:"Filtre",subtitle:"Zobraziť filtre",shouldOpen:function(e){return!!e.querySelector('.adtl-pill[aria-expanded="true"]')}})}function run(){if(!isMobile())return;injectCssOnce();initAvailabilityRow();initFilterBar();document.documentElement.setAttribute(n,"1")}function onReady(e){if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",e);else e()}onReady(run);jbWatch(".adtl-availability-row,.adtl-filter-bar",run);window.matchMedia("(max-width: "+e+"px)").addEventListener("change",function(){if(isMobile())run()})})();
}catch(err){console.error("JB 13",err)}
try{/* handled by the product card updater */}catch(err){console.error("JB 19",err)}
try{/* handled by the product card updater */}catch(err){console.error("JB 20",err)}
try{document.addEventListener("DOMContentLoaded",function(){function updateText(){const e=[".box.box-md .extra.delivery span",".advanced-order .extra.delivery span"];e.forEach(function(e){const t=document.querySelector(e);if(!t)return;if(t.innerHTML.includes("budete mať dopravu <strong>ZADARMO</strong>")){t.innerHTML=t.innerHTML.replace("budete mať dopravu <strong>ZADARMO</strong>","budete mať dopravu na výdajné miesta <strong>ZADARMO</strong>")}if(t.innerHTML.includes("<strong>Dopravu máte zadarmo!</strong>")){t.innerHTML="<strong>Dopravu na výdajné miesta máte zadarmo!</strong>"}})}updateText();jbWatch(".extra.delivery,.advanced-order",updateText)});(function(){"use strict";var e=location.pathname.indexOf("/kosik")===0;var t=location.pathname.indexOf("/objednavka")===0;if(!e&&!t)return;var n="jb-free-shipping";var r=[".box.box-md .extra.delivery",".advanced-order .extra.delivery",".extra.delivery"];var o=[".cart-table",".cart-content table",".cart-items","#cart-wrapper .cart-content"];var a=["Celkom za tovar","Celkem za zboží"];var i=["Zvoľte spôsob platby","Zvolte způsob platby"];var d=["#checkoutSidebar",".order-summary","#content"];var u=null;var c=0;function getBox(){return document.getElementById(n)}function removeBox(){var e=getBox();if(e)e.remove()}function applyTexts(e){e.querySelectorAll("span").forEach(function(e){if(e.innerHTML.indexOf("budete mať dopravu <strong>ZADARMO</strong>")!==-1){e.innerHTML=e.innerHTML.replace("budete mať dopravu <strong>ZADARMO</strong>","budete mať dopravu na výdajné miesta <strong>ZADARMO</strong>")}if(e.innerHTML.indexOf("<strong>Dopravu máte zadarmo!</strong>")!==-1){e.innerHTML="<strong>Dopravu na výdajné miesta máte zadarmo!</strong>"}})}function findSource(e){var t=e.getElementById?e.getElementById(n):null;for(var o=0;o<r.length;o++){var a=e.querySelectorAll(r[o]);for(var i=0;i<a.length;i++){if(t&&t.contains(a[i]))continue;if(a[i].textContent.trim())return a[i]}}return null}function findTextElement(e,t){var n=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);var r=getBox();var o;while(o=n.nextNode()){var a=o.nodeValue.trim();if(!a||r&&r.contains(o))continue;for(var i=0;i<e.length;i++){if(t?a.indexOf(e[i])===0:a===e[i])return o.parentElement}}return null}function findTotalRow(){var e=findTextElement(a,true);if(!e)return null;var t=document.querySelector("#checkoutSidebar")||document.body;var n=t.getBoundingClientRect().width;for(var r=0;r<5&&e.parentElement&&e.parentElement!==t;r++){if(e.getBoundingClientRect().width>=n*.8)break;e=e.parentElement}return e}function findPaymentHeading(){var e=findTextElement(i,false);return e?e.closest("h1,h2,h3,h4,h5,h6")||e:null}function placeBefore(e,t){if(e.nextElementSibling!==t||e.parentNode!==t.parentNode){t.parentNode.insertBefore(e,t)}}function place(t){var n;if(e){for(var r=0;r<o.length;r++){var a=document.querySelector(o[r]);if(a&&!t.contains(a)){placeBefore(t,a);return true}}return false}n=findPaymentHeading()||findTotalRow();if(n){placeBefore(t,n);return true}for(var i=0;i<d.length;i++){var u=document.querySelector(d[i]);if(u){if(t.parentNode!==u)u.insertBefore(t,u.firstChild);return true}}return false}function render(e,t){if(!e){removeBox();return}var r=getBox();var o=false;if(!r){r=document.createElement("div");r.id=n;r.className="box box-md";o=true}var a=e.cloneNode(true);a.style.display="";applyTexts(a);var i=a.outerHTML;if(r.getAttribute("data-sig")!==i){r.innerHTML=i;r.setAttribute("data-sig",i)}var d=place(r);if(!d){if(!o)removeBox();return}if(t&&e.style.display!=="none")e.style.display="none"}function refreshCart(){render(findSource(document),true)}function refreshOrder(){var e=++c;fetch("/kosik/",{credentials:"same-origin",cache:"no-store"}).then(function(e){return e.ok?e.text():""}).then(function(t){if(e!==c)return;var n=t?findSource((new DOMParser).parseFromString(t,"text/html")):null;render(n,false)}).catch(function(){removeBox()})}var s=e?refreshCart:refreshOrder;function schedule(){clearTimeout(u);u=setTimeout(s,e?150:700)}document.addEventListener("DOMContentLoaded",function(){s();if(e){new MutationObserver(schedule).observe(document.body,{childList:true,subtree:true})}});document.addEventListener("ShoptetDOMContentLoaded",schedule);document.addEventListener("ShoptetDOMPageLoaded",schedule);if(t){document.addEventListener("change",schedule,true);document.addEventListener("click",function(e){if(e.target.closest&&e.target.closest('.js-voucher-form, [data-testid*="voucher"], [data-testid*="coupon"]'))schedule()},true)}})();(function(){"use strict";var e=false;function addStyle(){var e=document.createElement("style");e.textContent="@media (max-width: 991px){"+"#cart-widget.popup-widget{height:auto !important;bottom:0 !important;max-height:none !important;background:#fff}"+"#cart-widget .popup-widget-inner{height:100% !important;display:flex;flex-direction:column;min-height:0;background:#fff;padding-bottom:90px;box-sizing:border-box}"+"#cart-widget .cart-widget-products{height:auto !important;min-height:0 !important;max-height:none !important;flex:0 1 auto;overflow-y:auto}"+"#cart-widget .cart-free-shipping,#cart-widget .cart-widget-bottom{flex:0 0 auto}"+"}";(document.head||document.documentElement).appendChild(e)}function fixWidget(){e=false;var t=document.getElementById("cart-widget");if(!t)return;var n=t.querySelector(".cart-free-shipping");var r=t.querySelector(".cart-widget-bottom");if(!n||!r||!r.parentNode)return;var o=n.innerHTML;if(o.indexOf("budete mať dopravu <strong>ZADARMO</strong>")!==-1){n.innerHTML=o.replace("budete mať dopravu <strong>ZADARMO</strong>","budete mať dopravu na výdajné miesta <strong>ZADARMO</strong>")}if(r.previousElementSibling!==n)r.parentNode.insertBefore(n,r)}function schedule(){if(e)return;e=true;(window.requestAnimationFrame||setTimeout)(fixWidget)}document.addEventListener("DOMContentLoaded",function(){addStyle();fixWidget();jbWatch("#cart-widget,.cart-free-shipping,.cart-widget-bottom",fixWidget)})})();
}catch(err){console.error("JB 23",err)}
try{(function(){function initButtons(){var n=document.querySelectorAll(".express-checkout-button");n.forEach(function(n){if(!n.dataset.customized){n.innerHTML='<span class="fa-icon lightning"></span> Zrýchlený nákup';n.dataset.customized="1"}});var e=document.querySelectorAll(".add-to-cart-button");e.forEach(function(n){if(!n.dataset.customized){var e=document.createElement("span");e.className="fa-icon cart";n.prepend(e);n.dataset.customized="1"}})}function injectStyles(){if(document.getElementById("custom-fa-icons"))return;var n=document.createElement("style");n.id="custom-fa-icons";n.innerHTML=`\n      .fa-icon::before {\n        font-family: "Font Awesome 6 Free";\n        font-weight: 900;\n        display: inline-block;\n        margin-right: 6px;\n      }\n\n      .fa-icon.lightning::before {\n        content: "\\f0e7"; /* blesk */\n      }\n\n      .fa-icon.cart::before {\n        content: "\\f07a"; /* košík */\n      }\n    `;document.head.appendChild(n)}function run(){injectStyles();initButtons()}document.addEventListener("DOMContentLoaded",run);document.addEventListener("ShoptetDOMContentLoaded",run);document.addEventListener("ShoptetDOMPageLoaded",run)})();
}catch(err){console.error("JB 24",err)}
try{(function(){function initJbWatchdogModal(){if(document.getElementById("jb-watchdog-modal-css"))return;var n=document.createElement("style");n.id="jb-watchdog-modal-css";n.innerHTML=`\n      .content-modal {\n        font-family: Raleway, sans-serif;\n        color: #2f281f;\n      }\n\n      .content-modal #watchdog-form {\n        background: #ffffff;\n        border: 2px dashed #A38B68;\n        padding: 24px;\n        box-shadow: 0 10px 30px rgba(0,0,0,.06);\n      }\n\n      .content-modal .watchdog-title {\n        margin: 0 0 22px;\n        font-size: 30px;\n        line-height: 1.15;\n        font-weight: 700;\n        text-align: center;\n        color: #2f281f;\n      }\n\n      .content-modal .watchdog-title strong {\n        color: #02B19D;\n        font-weight: 800;\n      }\n\n      .content-modal .watchdog-messages {\n        margin-bottom: 16px;\n      }\n\n      .content-modal .watchdog-row {\n        display: flex;\n        flex-wrap: wrap;\n        align-items: center;\n        gap: 10px 12px;\n        margin-bottom: 16px;\n        padding: 16px;\n        border: 1px solid rgba(163, 139, 104, 0.22);\n        background: #fff;\n      }\n\n      .content-modal .watchdog-row label {\n        margin: 0;\n        color: #2f281f;\n        font-size: 15px;\n        font-weight: 700;\n      }\n\n      .content-modal .watchdog-row label[for="watchdogNotificationEmail"] {\n        width: 100%;\n      }\n\n      .content-modal .watchdog-checkbox {\n        appearance: none;\n        -webkit-appearance: none;\n        width: 20px;\n        height: 20px;\n        margin: 0;\n        border: 2px solid #A38B68;\n        background: #fff;\n        position: relative;\n        flex: 0 0 20px;\n        cursor: pointer;\n      }\n\n      .content-modal .watchdog-checkbox:checked {\n        background: #02B19D;\n        border-color: #02B19D;\n      }\n\n      .content-modal .watchdog-checkbox:checked::after {\n        content: "";\n        position: absolute;\n        left: 5px;\n        top: 1px;\n        width: 5px;\n        height: 10px;\n        border: solid #fff;\n        border-width: 0 2px 2px 0;\n        transform: rotate(45deg);\n      }\n\n      .content-modal .form-control {\n        width: 100%;\n        min-height: 48px;\n        border: 1px solid rgba(163, 139, 104, 0.35);\n        background: #fff;\n        color: #2f281f;\n        padding: 12px 14px;\n        font-size: 15px;\n        box-shadow: none;\n        border-radius: 0;\n      }\n\n      .content-modal select.form-control {\n        cursor: pointer;\n      }\n\n      .content-modal .form-control:focus {\n        outline: none;\n        border-color: #02B19D;\n        box-shadow: 0 0 0 3px rgba(2, 177, 157, 0.12);\n      }\n\n      .content-modal #watchdog-variants-select,\n      .content-modal .watchdog-row:has(#watchdogNotificationEmail) {\n        display: block;\n      }\n\n      .content-modal #watchdog-variants-select label,\n      .content-modal .watchdog-row:has(#watchdogNotificationEmail) label {\n        display: block;\n        margin-bottom: 8px;\n      }\n\n      .content-modal #priceUnder.form-control.inline-block {\n        width: 120px;\n        display: inline-block;\n        vertical-align: middle;\n      }\n\n      .content-modal .required-asterisk {\n        color: #2f281f;\n      }\n\n      .content-modal .disclaimer {\n        display: inline-block;\n        padding: 6px 10px;\n        border: 1px dashed #A38B68;\n        background: #f8f4ee;\n        color: #7a6244;\n        font-size: 13px;\n        font-weight: 600;\n      }\n\n      .content-modal .watchdog-action-buttons {\n        display: flex;\n        justify-content: space-between;\n        align-items: center;\n        gap: 12px;\n        margin-top: 22px;\n        padding-top: 8px;\n      }\n\n      .content-modal #watchdog-reset.btn,\n      .content-modal #watchdog-reset.btn-plain {\n        display: inline-flex;\n        align-items: center;\n        justify-content: center;\n        min-height: 46px;\n        padding: 10px 18px;\n        border: 2px dashed #A38B68;\n        background: #fff;\n        color: #2f281f;\n        font-weight: 700;\n        text-decoration: none;\n        border-radius: 0;\n        cursor: pointer;\n      }\n\n      .content-modal #watchdog-submit.btn,\n      .content-modal #watchdog-submit.btn-primary {\n        display: inline-flex;\n        align-items: center;\n        justify-content: center;\n        min-height: 48px;\n        padding: 12px 26px;\n        border: 2px solid #02B19D;\n        background: #02B19D;\n        color: #fff;\n        font-weight: 800;\n        text-transform: uppercase;\n        letter-spacing: .04em;\n        border-radius: 0;\n        box-shadow: none;\n      }\n\n      .content-modal #watchdog-submit.btn:hover,\n      .content-modal #watchdog-submit.btn-primary:hover {\n        background: #029684;\n        border-color: #029684;\n      }\n\n      .content-modal #watchdog-reset.btn:hover,\n      .content-modal #watchdog-reset.btn-plain:hover {\n        background: #A38B68;\n        color: #fff;\n      }\n\n      .content-modal .pull-right {\n        float: none !important;\n      }\n\n      @media (max-width: 767px) {\n        .content-modal #watchdog-form {\n          padding: 18px;\n        }\n\n        .content-modal .watchdog-title {\n          font-size: 24px;\n        }\n\n        .content-modal .watchdog-row {\n          padding: 14px;\n        }\n\n        .content-modal .watchdog-action-buttons {\n          flex-direction: column;\n          align-items: stretch;\n        }\n\n        .content-modal #watchdog-submit.btn,\n        .content-modal #watchdog-reset.btn,\n        .content-modal #watchdog-reset.btn-plain {\n          width: 100%;\n        }\n\n        .content-modal #priceUnder.form-control.inline-block {\n          width: 100%;\n        }\n      }\n    `;document.head.appendChild(n)}if(document.readyState==="loading"){document.addEventListener("DOMContentLoaded",initJbWatchdogModal)}else{initJbWatchdogModal()}})();
}catch(err){console.error("JB 25",err)}
try{(function(){const t=document.createElement("style");t.textContent=`\n    .jb-contact-block {position: absolute;top: -100%;display: flex;align-items: center;gap: 10px;}\n    .jb-contact-block img {width: 45px;height: 45px;border-radius: 50%;object-fit: cover;flex-shrink: 0;}\n    .jb-contact-text .jb-label {font-size: 13px;color: #888;}\n    .jb-contact-links {display: flex;flex-direction: row;gap: 12px;}\n    .jb-contact-links a {font-size: 13px;font-weight: 500;}\n    .jb-contact-block--inline {position: static;top: auto;margin-top: 15px;}\n  `;document.head.appendChild(t);function buildHtml(t,e){return`\n      <div class="jb-contact-block ${t}" ${e?'style="'+e+'"':""}>\n        <img src="https://www.jezkobezko.sk/user/documents/upload/homepage/header-contact-jezkobezko.png" alt="Poradíme vám">\n        <div class="jb-contact-text">\n          <div class="jb-label">Radi vám pomôžeme s výberom</div>\n          <div class="jb-contact-links">\n            <a href="tel:+421948123802">+421 948 123 802</a>\n            <a href="mailto:info@jezkobezko.sk">info@jezkobezko.sk</a>\n          </div>\n        </div>\n      </div>\n    `}function init(){const t=document.querySelector(".customLangConatiner");if(t&&window.innerWidth>=1200&&!document.querySelector(".jb-contact-block:not(.jb-contact-block--inline)")){const e=t.offsetParent;if(e&&!e.querySelector(".jb-contact-block:not(.jb-contact-block--inline)")){const n=t.getBoundingClientRect();const o=e.getBoundingClientRect();const i=o.right-n.left+12;e.style.position="relative";e.insertAdjacentHTML("beforeend",buildHtml("","right: "+i+"px"))}}const e=document.querySelector(".adtl-help-widget");if(e&&!e.querySelector(".jb-contact-block")){e.insertAdjacentHTML("beforeend",buildHtml("jb-contact-block--inline"))}}if(document.body.matches(".type-index,.in-index"))requestAnimationFrame(init);else init();jbWatch(".customLangConatiner,.adtl-help-widget,.jb-contact-block",init)})();
}catch(err){console.error("JB 27",err)}
try{if(document.getElementById("filters")||document.body.matches(".type-category,.type-search,.type-manufacturer")){(function(){"use strict";var e=true;var t=[".filter-section-parametric-id-5","#manufacturer-filter",".filter-section-parametric-id-16",".filter-section-parametric-id-132",".filter-section-parametric-id-19",".filter-section-parametric-id-51",".filter-section-parametric-id-54",".filter-section-parametric-id-36"];var r=false;var i=null;var n=null;function reorder(){var n=document.getElementById("filters");var o=document.getElementById("category-filter-hover");if(!n||!o)return;var a=[];t.forEach(function(e){var t=n.querySelector(e);if(t)a.push(t)});if(e){var c=n.querySelector(":scope > .slider-wrapper");var u=document.getElementById("price-filter-form");if(c)a.push(c);if(u)a.push(u)}var d=n.querySelector(".filter-section-count");var f=Array.prototype.filter.call(o.children,function(e){return a.indexOf(e)!==-1});var l=f.length===a.length&&f.every(function(e,t){return e===a[t]});if(l)return;r=true;if(i)i.disconnect();a.forEach(function(e){o.appendChild(e)});if(d)o.appendChild(d);if(i)i.observe(n,{childList:true,subtree:true});r=false}function init(){var e=document.getElementById("filters");if(!e)return;reorder();i=new MutationObserver(function(){if(r)return;clearTimeout(n);n=setTimeout(reorder,50)});i.observe(e,{childList:true,subtree:true})}function watchRoot(){function check(){var e=document.getElementById("filters");if(e&&!e.dataset.orderInit){e.dataset.orderInit="1";init()}}check();jbWatch("#filters",check)}if(document.readyState==="loading"){document.addEventListener("DOMContentLoaded",watchRoot)}else{watchRoot()}})();}
}catch(err){console.error("JB 30",err)}
try{document.addEventListener("DOMContentLoaded",function(){const e=document.querySelector("form#product-detail-form");const t=document.querySelectorAll(".products-alternative-wrapper .product");if(!e||t.length===0)return;const r=document.querySelector(".product-variants-thumbs-wrapper");if(r)r.remove();const o=document.createElement("div");o.className="product-variants-thumbs-wrapper";const a=document.createElement("h3");a.textContent="Ďaľšie varianty";Object.assign(a.style,{fontSize:"18px",marginTop:"25px",marginBottom:"10px"});const n=document.createElement("div");n.className="product-variants-thumbs";Object.assign(n.style,{display:"flex",flexWrap:"wrap",gap:"8px",marginTop:"15px",marginBottom:"30px"});const d=new Set;t.forEach(e=>{const t=e.querySelector(".image img");const r=e.querySelector("a.image");if(t&&r&&!d.has(r.href)){d.add(r.href);const e=document.createElement("a");e.href=r.href;e.className="variant-thumb";Object.assign(e.style,{display:"block",width:"60px"});const o=t.cloneNode(true);Object.assign(o.style,{width:"100%",height:"auto",border:"1px solid #ddd",borderRadius:"6px",transition:"border-color 0.2s"});o.addEventListener("mouseover",()=>o.style.borderColor="#000");o.addEventListener("mouseout",()=>o.style.borderColor="#ddd");e.appendChild(o);n.appendChild(e)}});o.appendChild(a);o.appendChild(n);e.insertAdjacentElement("beforebegin",o);document.querySelectorAll(".products-alternative-header.products-header, .products-alternative-wrapper.products-wrapper.product-slider-holder.has-navigation").forEach(e=>e.style.display="none")});
}catch(err){console.error("JB 32",err)}
try{(function(){var e="Zvoľte variant";var t="Zvoľte veľkosť";function replaceText(n){var r=n.querySelectorAll?n.querySelectorAll('.msg-error span, [data-testid="notifierMessage"] span'):[];r.forEach(function(n){if(n.children.length===0&&n.textContent.trim()===e){n.textContent=t}})}function init(){replaceText(document);jbWatch('.msg-error,[data-testid="notifierMessage"]',()=>replaceText(document))}if(document.readyState==="loading"){document.addEventListener("DOMContentLoaded",init)}else{init()}})();
}catch(err){console.error("JB 33",err)}
try{/* Mobilné menu (šírka do 767 px):
   1) MENO_NA_MOBILE – kategórie, ktoré sa na mobile volajú inak ako na desktope (vľavo názov z webu, vpravo názov na mobile).
      Nový riadok pridáte podľa vzoru, nezabudnite na čiarku na konci riadku.
   2) Do každej rozbalenej kategórie pridá prvú položku "Zobraziť všetko: <názov>" (odporúčanie Baymard Institute). */
(function () {
  var MENO_NA_MOBILE = {
    "Detské": "Detské topánky",
    "Dámske": "Dámske topánky",
    "Pánske": "Pánske topánky"
  };
  var mq = window.matchMedia("(max-width: 767px)");

  function init() {
    document.querySelectorAll(".navigation-in .menu-level-1 > li").forEach(function (li) {
      var a = li.querySelector(":scope > a");
      if (!a) return;
      var b = a.querySelector("b");
      var el = b || a;
      var orig = (el.getAttribute("data-orig") || el.textContent).trim();
      var mobile = MENO_NA_MOBILE[orig];
      el.setAttribute("data-orig", orig);

      function apply() {
        if (mobile && !el.children.length) el.textContent = mq.matches ? mobile : orig;
      }
      apply();
      if (mq.addEventListener) mq.addEventListener("change", apply);

      var ul = li.querySelector("ul.menu-level-2");
      if (ul && !ul.querySelector(".menu-all")) {
        var item = document.createElement("li");
        item.className = "menu-all";
        item.innerHTML = '<div><a href="' + a.getAttribute("href") + '">Zobraziť všetko: ' + (mobile || orig) + "</a></div>";
        ul.insertBefore(item, ul.firstChild);
      }
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();

}catch(err){console.error("JB 37",err)}
try{(function(){var e;function f(){clearTimeout(e);e=setTimeout(function(){document.querySelectorAll("#navigation .splitted").forEach(function(e){e.classList.remove("splitted")})},900)}addEventListener("resize",f);addEventListener("load",f)})();
}catch(err){console.error("JB 40",err)}
})();
