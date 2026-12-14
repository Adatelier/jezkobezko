from pathlib import Path
import re,gzip
from urllib.parse import quote
def read(name):return Path(name).read_text()
def save(f,s):
 Path('v5/'+f).write_text(s)
 print(f,len(s),len(gzip.compress(s.encode())))
s=read('v4/jb-base.css')
i=s.index('/*!');j=s.index('.advanced-filters-wrapper',s.rindex('@font-face'))
fa=s[i:j]
assert fa.rstrip().endswith('}') and fa.count('@font-face')==10
s=s[:i]+s[j:]
paths={
'f007':('.875','M12 1a5 5 0 1 1 0 10 5 5 0 1 1 0-10M2 21c0-5 4-8 9-8h2c5 0 9 3 9 8q0 2-2 2H4q-2 0-2-2'),
'f002':('1','M10 1a9 9 0 1 0 5 16.48L21 23a1.6 1.6 0 0 0 2-2l-5.55-6A9 9 0 0 0 10 1M10 4a6 6 0 1 1 0 12 6 6 0 1 1 0-12'),
'f004':('1','M12 22 2 12C-4 4 6-2 12 5 18-2 28 4 22 12Z'),
'f07a':('1.125','M1 2h4q1 0 1.3 1l.5 2H22q2 0 1.4 2l-2.5 8H8l.4 1h12v2H7L4 4H1ZM9 19a2 2 0 1 0 0 4 2 2 0 1 0 0-4M19 19a2 2 0 1 0 0 4 2 2 0 1 0 0-4'),
'f0e7':('.75','M14 0 2 14h8l-1 10L22 9h-8Z')}
def mask(code):
 width,d=paths[code]
 svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill-rule="evenodd" d="'+d+'"/></svg>'
 url='url("data:image/svg+xml,'+quote(svg,safe='/ :,.=-')+'") center/contain no-repeat'
 return 'content:""!important;display:inline-block;font-family:sans-serif!important;vertical-align:-.125em;width:'+width+'em;height:1em;background:currentColor;-webkit-mask:'+url+';mask:'+url+';'
def repl(m):
 return m[1]+'{font-size:20px!important;color:#B99365;'+mask(m[2])+('margin-right:0;' if m[2]=='f004' else '')+'}'
s,n=re.subn(r'([^{}]+)\{font-family: ?"Font Awesome 6 Free";font-weight: ?900;font-size:[^{}]*?content: ?"\\(f\w{3})"[^{}]*\}',repl,s)
assert n==4
s+='body .fa-icon.cart::before{'+mask('f07a')+'}body .fa-icon.lightning::before{'+mask('f0e7')+'}'
s=s.replace('.navigation-buttons a[data-target=login]:before{padding-right:10px}', '.navigation-buttons a[data-target=login]:before{margin-right:10px}')
# Keep the layout cascade intact. Only move isolated components off the critical path.
late=[]
def move(m):
 selector=m[1].strip()
 if all(q.strip().startswith(('.jb-barefoot-info','.footer-banners ','.homepage-blog-wrapper ','.blog-wrapper ','.jb-row-','.jb-col ','.content-modal ','.faq-')) for q in selector.split(',')):
  late.append(m[0]);return ''
 return m[0]
# Preserve media scopes by excluding nested rules.
for match in reversed(list(re.finditer(r'([^{}]+)\{[^{}]*\}',s))):
 if s[:match.start()].count('{')==s[:match.start()].count('}') and not move(match):
  s=s[:match.start()]+s[match.end():]
deferred=fa+read('v4/jb-icons.css')+'\n'+''.join(reversed(late))
for css in [s,deferred]:assert css.count('{')==css.count('}')
save('jb-layout.css',s)
save('jb-deferred.css',deferred)
product=read('v4/jb-product.js')
assert product.count('font-family:Raleway,')==3
save('jb-product.js',product.replace('font-family:Raleway,','font-family:JBRaleway,'))
critical=[]
for rule in ['.wide .p-detail-inner .p-detail-inner-header','.p-detail-inner-header h1','.ratings-and-brand .brand-wrapper','.ratings-and-brand .brand-wrapper span a']:
 m=re.search(re.escape(rule)+r'\s*\{[^{}]+\}',s)
 assert m and s[:m.start()].count('{')==s[:m.start()].count('}'),rule
 critical.append(m[0]);s=s[:m.start()]+s[m.end():]
critical.append('@media(max-width:991px){.p-data-wrapper{display:contents}.p-data-wrapper>*{order:2!important}.p-detail-inner-header{order:-2!important}.p-image-wrapper{order:-1!important}}')
critical.append('@media(min-width:992px){.wide .p-detail-inner .p-image-wrapper{width:66.6666%}.wide .p-detail-inner .p-data-wrapper{width:33.3333%}}')
critical.append('.type-product .p-main-image>img{max-width:100%;height:auto}')
save('critical.css',''.join(critical))
save('jb-layout.css',s)
