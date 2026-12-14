from pathlib import Path
import gzip,re
s=Path('v2/jb-sandbox.css').read_text()
i=s.index('.fa-0:before{');j=s.index('.fa-sr-only,',i)
k=s.index('.fa-monero:before{',j);l=s.index(':host,:root{--fa-font-regular',k)
icons=s[i:j]+s[k:l]
assert all('content:' in x for x in icons.split('}') if x.strip())
base=s[:i]+s[j:k]+s[l:]
assert len(s)==len(base)+len(icons)
license=s[s.index('/*!'):s.index('*/',s.index('/*!'))+2]
Path('v4/jb-icons.css').write_text(license+'\n'+icons)
for n in [s,base,icons]:print(len(n),len(gzip.compress(n.encode())))
Path('v4/jb-base.css').write_text(base)
p=Path('v2/jb-product.js').read_text()
def sub(a,b):
 global p
 assert p.count(a)==1,a
 p=p.replace(a,b)
sub('if(!e||t.length===0)return;const n=document.createElement("div");n.className="injected-gallery"','if(!e||!t.length||e.querySelector(".injected-gallery"))return;const n=document.createElement("div");n.className="injected-gallery"')
sub('r.className="show-more-btn";','r.type="button";r.className="show-more-btn";')
sub('a.src=e.url;a.alt=e.alt;a.loading="lazy";','a.alt=e.alt;a.loading="lazy";a.decoding="async";a.fetchPriority="low";if(t<4)a.src=e.url;else a.dataset.jbSrc=e.url;')
sub('forEach(e=>e.style.display="block")','forEach(e=>{const img=e.querySelector("img[data-jb-src]");if(img){img.src=img.dataset.jbSrc;delete img.dataset.jbSrc}e.style.display="block"})')
Path('v4/jb-product.js').write_text(p)
