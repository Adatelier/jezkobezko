from pathlib import Path
import re
def src(f):return Path(f).read_text()
def save(f,s):Path('v8/'+f).write_text(s)
layout=src('v5/jb-layout.css')
# Extract mobile header rules in their original cascade order.
rules=[]
for m in re.finditer(r'([^{}]+)\{([^{}]*)}',layout):
 sel=m[1].strip()
 if not re.search(r'header-top|#header|site-name|\.search-input-icon|navigation-buttons|\.site-msg|oblibeneBtn|^\.top-navigation-bar$|^\.carousel-control|^\.next-to-carousel-banners|^\.overall-wrapper$',sel):continue
 if 'in-kosik' in sel or 'li.top-navigation' in sel:continue
 prefix=layout[:m.start()]
 if prefix.count('{')-prefix.count('}'):
  media=prefix[prefix.rfind('@media'):].split('{')[0]
  if 'min-width' in media:continue
 rule=m[0].strip()
 # Reuse the same image for both mask declarations.
 rule=re.sub(r'-webkit-mask:(url\(.*?\) center/contain no-repeat);mask:\1;',r'--jb-mask:\1;-webkit-mask:var(--jb-mask);mask:var(--jb-mask);',rule)
 rules.append(rule)
critical='@media(max-width:767px){'+''.join(rules)+'.welcome-wrapper.container-narrow{display:none}}'
assert critical.count('{')==critical.count('}')
save('critical.css',critical)
print('critical',len(critical))
s=src('v6/jb-core.js')
def replace(old,new):
 global s
 assert s.count(old)==1,old
 s=s.replace(old,new)
replace('  const pending=new Set();',"""  const home=document.body.matches('.type-index,.in-index');
  const pending=new Set();""")
replace('''    const cards=Array.from(pending);
    pending.clear();
    for(const card of cards)updateCard(card);''','''    if(!home){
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
    if(pending.size)frame=requestAnimationFrame(flush);''')
replace("    document.querySelectorAll('.product').forEach(updateCard);","""    const cards=document.querySelectorAll('.product');
    if(home){
      cards.forEach((card,index)=>{if(index<4)updateCard(card);else pending.add(card)});
      if(pending.size)frame=requestAnimationFrame(flush);
    }else cards.forEach(updateCard);""")
# Delay the contact block measurement on the homepage until layout has settled.
replace('}}init();jbWatch(".customLangConatiner,.adtl-help-widget,.jb-contact-block",init)', '''}}if(document.body.matches(".type-index,.in-index"))requestAnimationFrame(init);else init();jbWatch(".customLangConatiner,.adtl-help-widget,.jb-contact-block",init)''')
save('jb-core.js',s)
