from pathlib import Path
from base64 import b64encode
from PIL import Image
from io import BytesIO
html="""<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><title>Beyond the Game · Web proofs</title><style>*{box-sizing:border-box}body{margin:0;background:#0b0d0c;color:#edede5;font:700 12px Arial,sans-serif}nav{display:flex;align-items:center;gap:4px;padding:8px;flex-wrap:wrap}button{background:none;border:0;color:inherit;font:inherit;cursor:pointer;padding:9px 10px}button[aria-pressed=true]{color:#0b0d0c;background:#d5ef35}img{width:100%;display:block;aspect-ratio:1.6;object-fit:contain}img[hidden]{display:none}</style><nav>"""
imgs=''
for i,(name,shot) in enumerate([('Cover','home-1440'),('Mobile','home-390'),('Print','print-1440'),('Career','era3-1440'),('Pitch','pitch-1440'),('Studio','lens-1440'),('Archive','refined-1440-archive')]):
 im=Image.open('evidence/'+shot+'.jpg');im.thumbnail((1260,1000));b=BytesIO();im.save(b,'WEBP',quality=90)
 imgs+='<img '+('hidden' if i else '')+' src="data:image/webp;base64,'+b64encode(b.getvalue()).decode()+'" alt="'+name+'">'
 html+='<button aria-pressed="'+('false' if i else 'true')+'" onclick="selectFrame('+str(i)+')">'+name+'</button>'
html+='</nav>'+imgs+'''<script>function selectFrame(i){Array.from(document.images).forEach((x,j)=>x.hidden=i!==j);document.querySelectorAll('button').forEach((x,j)=>x.setAttribute('aria-pressed',j===i))}</script>'''
Path('evidence/preview.html').write_text(html)
