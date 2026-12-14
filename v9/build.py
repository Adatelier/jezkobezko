import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'v9'
SANDBOX = 'https://754081.myshoptet.com'
LIVE = 'https://www.jezkobezko.sk'


def src(name):
    return (ROOT / name).read_text()


def save(name, text):
    (OUT / name).write_text(text)


def replace(text, old, new):
    assert text.count(old) == 1, old[:80]
    return text.replace(old, new)


ROUTER = r"""const jbWatch=window.jbWatch||(window.jbWatch=(()=>{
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
"""


def build_core():
    s = src('v8/jb-core.js')
    start = s.index('// Route DOM changes once')
    end = s.index('})();\n', start) + len('})();\n')
    s = s[:start] + ROUTER + s[end:]
    card_start = s.index('    const observer=new MutationObserver(records=>{\n      for(const record of records){\n        const target=')
    card_end = s.index("observer.observe(document.body,{childList:true,subtree:true,characterData:true});\n", card_start)
    card_end += len("observer.observe(document.body,{childList:true,subtree:true,characterData:true});\n")
    s = s[:card_start] + "    jbWatch('.product',card=>{if(home){pending.add(card);if(!frame)frame=requestAnimationFrame(flush)}else updateCard(card)},true);\n" + s[card_end:]
    s = replace(s, '    if(pending.size)frame=requestAnimationFrame(flush);\n  }\n  function start(){',
                '    jbWatch.drop();\n    if(pending.size)frame=requestAnimationFrame(flush);\n  }\n  function start(){')
    s = replace(s, 'c.setAttribute("aria-pressed","true");applySelection(e);rebuildAll()});',
                'c.setAttribute("aria-pressed","true");jbAfterPaint(function(){applySelection(e);rebuildAll()})});')
    s = replace(s,
                'function watchRoot(){var e=document.getElementById("filters");if(e){e.dataset.orderInit="1";init()}new MutationObserver(function(){var e=document.getElementById("filters");if(e&&!e.dataset.orderInit){e.dataset.orderInit="1";init()}}).observe(document.body,{childList:true,subtree:true})}',
                'function watchRoot(){function check(){var e=document.getElementById("filters");if(e&&!e.dataset.orderInit){e.dataset.orderInit="1";init()}}check();jbWatch("#filters",check)}')
    assert 'characterData' not in s
    save('jb-core.js', s)


def build_product():
    s = src('v6/jb-product.js')
    start = s.index('const jbProductWatch=(()=>{')
    end = s.index('})();\n', start) + len('})();\n')
    s = s[:start] + ROUTER + 'const jbProductWatch=jbWatch;\n' + s[end:]
    s = replace(s,
                'function startWatching(e){var t=Date.now();if(place()||window.innerWidth<=1024||!document.querySelector(".p-thumbnails-inner a.p-thumbnail"))return;var n=new MutationObserver(function(){if(place()){n.disconnect();return}if(Date.now()-t>e){n.disconnect()}});setTimeout(()=>n.disconnect(),e);n.observe(document.documentElement,{childList:true,subtree:true})}',
                'function startWatching(e){if(place()||window.innerWidth<=1024||!document.querySelector(".p-thumbnails-inner a.p-thumbnail"))return;var stop=jbWatch(".benefitBanner,.injected-gallery,.show-more-btn,.p-image-wrapper",function(){if(place())stop()});setTimeout(function(){stop()},e)}')
    s = replace(s,
                'function watchMove(e,n){var a=Date.now();if(moveActionIcons(e))return;var t=new MutationObserver(function(){if(moveActionIcons(e)){t.disconnect();return}if(Date.now()-a>n)t.disconnect()});setTimeout(()=>t.disconnect(),n);t.observe(document.documentElement,{childList:true,subtree:true})}',
                'function watchMove(e,n){if(moveActionIcons(e))return;var stop=jbWatch(".social-buttons-wrapper,.link-icons,.link-icon",function(){if(moveActionIcons(e))stop()});setTimeout(function(){stop()},n)}')
    s = replace(s,
                'function watchFav(e,n){var a=Date.now();if(moveFav(e))return;var t=new MutationObserver(function(){if(moveFav(e)){t.disconnect();return}if(Date.now()-a>n)t.disconnect()});setTimeout(()=>t.disconnect(),n);t.observe(document.documentElement,{childList:true,subtree:true})}',
                'function watchFav(e,n){if(moveFav(e))return;var stop=jbWatch("#dkLabFavouriteDiv",function(){if(moveFav(e))stop()});setTimeout(function(){stop()},n)}')
    s = replace(s, 'function pick(){applyComboPairs(e.pairs);closeModal()}',
                'function pick(){closeModal();jbAfterPaint(function(){applyComboPairs(e.pairs)})}')
    assert s.count('new MutationObserver') == 2
    save('jb-product.js', s)


def build_css():
    critical = src('v8/critical.css').replace(SANDBOX, '')
    layout = src('v5/jb-layout.css').replace('/usr/754081.myshoptet.com/', '/usr/www.jezkobezko.sk/').replace(SANDBOX, LIVE)
    for name, text in [('critical.css', critical), ('jb-layout.css', layout)]:
        assert '754081' not in text
        save(name, text)
    save('jb-deferred.css', src('v5/jb-deferred.css'))
    save('jb-home.css', src('v7/jb-home.css'))
    save('jb-home.js', src('v7/jb-home.js'))


def build_html(sha):
    base = f'https://cdn.jsdelivr.net/gh/Adatelier/jezkobezko@{sha}/v9/'
    mirror = f'https://fastly.jsdelivr.net/gh/Adatelier/jezkobezko@{sha}/v9/'
    old = src('v8/sandbox-head.html')
    product_style = re.search(r'<style>\.wide .*?</style>', old).group(0)
    fonts = old[old.index('<style>\n@font-face'):]
    critical = (OUT / 'critical.css').read_text()
    head = f'''<link rel="preconnect" href="https://cdn.jsdelivr.net">
<link rel="preconnect" href="https://cdn.jsdelivr.net" crossorigin>
<link rel="stylesheet" href="{base}jb-deferred.css" media="print" fetchpriority="low" onload="this.media='all'" onerror="this.onerror=null;this.href='{mirror}jb-deferred.css'">
<noscript><link rel="stylesheet" href="{base}jb-deferred.css"></noscript>
{product_style}
<style id="jb-first" media="not all">{critical}</style>
<link id="jb-layout" media="(min-width:768px)" onload="this.media='all'" rel="stylesheet" href="{base}jb-layout.css" onerror="this.onerror=null;this.href='{mirror}jb-layout.css'">
<link id="jb-home" media="not all" onload="if(this.media==='print')this.media='all'" rel="stylesheet" href="{base}jb-home.css" onerror="this.onerror=null;this.href='{mirror}jb-home.css'">
<script>(function(){{if(location.pathname==="/"){{document.getElementById("jb-first").media="all";document.getElementById("jb-home").media="print"}}else document.getElementById("jb-layout").media="all"}})()</script>
<noscript><link rel="stylesheet" href="{base}jb-layout.css"></noscript>
{fonts}'''
    body = f'''<script defer src="https://wiki.adatelier.sk/user/documents/upload/scripty/Podpis_uni_G.js"></script>
<script>
var product_salecode_config={{sk:{{copy_text:"Kód skopírovaný",text_start:"Vaša cena",text_end:"s&nbsp;kódom",tooltip:""}}}};
(function(){{
  var base="{base}",mirror="{mirror}";
  function load(src,fallback){{
    var s=document.createElement("script");
    s.async=false;
    s.src=src;
    if(fallback)s.onerror=function(){{load(fallback)}};
    document.head.appendChild(s);
  }}
  var body=document.body;
  if(body.matches(".type-product,.type-detail")){{
    load(base+"jb-product.js",mirror+"jb-product.js");
    load("https://www.jezkobezko.sk/user/documents/upload/CSSJS/jb-tabulka-v14.js?v=1",base+"jb-fallback.js");
  }}
  if(body.matches(".in-index,.type-index"))load(base+"jb-home.js",mirror+"jb-home.js");
  if(location.pathname==="/kamenna-predajna/")load(base+"jb-store.js",mirror+"jb-store.js");
}})();
</script>
<script defer src="{base}jb-core.js" onerror="var s=document.createElement('script');s.src='{mirror}jb-core.js';document.head.appendChild(s)"></script>'''
    assert '754081' not in head + body
    save('sandbox-head.html', head)
    save('sandbox-body.html', body)


if __name__ == '__main__':
    if len(sys.argv) > 1:
        build_html(sys.argv[1])
    else:
        build_core()
        build_product()
        build_css()
    print('ok')
