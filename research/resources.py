from concurrent.futures import ThreadPoolExecutor
import requests,json,bs4
repos='Motionsites-AI/claude-skill emilkowalski/skills mrdoob/three.js pmndrs/react-three-fiber pmndrs/drei greensock/GSAP darkroomengineering/lenis pmndrs/postprocessing N8python/n8ao zeux/meshoptimizer donmccurdy/glTF-Transform KhronosGroup/glTF-Validator KhronosGroup/KTX-Software BabylonJS/Spector.js microsoft/playwright GoogleChrome/lighthouse dequelabs/axe-core'.split()
sites='https://thebookofshaders.com/ https://practicaltypography.com/ https://www.pbr-book.org/ https://www.realtimerendering.com/ https://www.3drender.com/light/ https://egor.digital/blog/how-i-built-monet-100/'.split()
def study(name):
 try:
  if name in repos:
   url='https://api.github.com/repos/'+name
   data=requests.get(url,timeout=12).json()
   readme=requests.get('https://raw.githubusercontent.com/'+name+'/'+data.get('default_branch','main')+'/README.md',timeout=12)
   return name,dict(license=(data.get('license') or {}).get('spdx_id'),desc=data.get('description'),archived=data.get('archived'),readme=readme.status_code,summary=bs4.BeautifulSoup(readme.text,'html.parser').get_text(' ',strip=True)[:550],status=data.get('message'))
  r=requests.get(name,timeout=15)
  return name,dict(status=r.status_code,summary=' '.join(bs4.BeautifulSoup(r.content,'html.parser').stripped_strings)[:(16000 if 'egor' in name else 600)])
 except Exception as e:return name,str(e)[:120]
with ThreadPoolExecutor(5) as pool:
 json.dump(dict(pool.map(study,repos+sites)),open('research/resource-survey.json','w'),indent=2)
