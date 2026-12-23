from pathlib import Path
from PIL import Image
from math import gcd
import csv,json
out=open('ASSET_MANIFEST.csv','w',encoding='utf-8-sig');w=csv.writer(out)
w.writerow('Filename|Subject|Era|Author|Source|License|Resolution|Aspect ratio|Crop and treatment|Use|Fallback|Historical verification'.split('|'))
photos=json.load(open('CAREER_DATA.json'))['photos'];studio='Original editorial design'
def add(f,p,crop,use,alt,status):
 wdt,h=Image.open(f).size;d=gcd(wdt,h)
 w.writerow([f,p['caption'][0],p['year'],p['author'],p['url'],'https://creativecommons.org/licenses/'+p['license']+'/',str(wdt)+' × '+str(h),f'{wdt//d}:{h//d}',crop,use,alt,status])
for key,p in photos.items():
 status='Commons caption, date and attribution checked. Photographs retain source license.'
 source='art/'+key+'.jpg';dst='site/assets/'+key
 add(source,p,'As obtained','Source master',dst+'.webp',status)
 add(dst+'.webp',p,'Proportional resize. CSS crops per spread.','Archive and editorial spreads',dst+'-sm.webp',status)
 add(dst+'-sm.webp',p,'Proportional preview','Contact sheet and pitch',dst+'.webp',status)
for i,key in enumerate(['captain','portugal','sochi']):
 p=photos[key]
 for tag in ['1680','2400','m']:
  add('site/assets/cover'+str(i)+'-'+tag+'.webp',p,'Hand mask, monochrome editorial composite and invented stadium. '+('Portrait crop' if tag=='m' else 'Subject at 72% width'),'Cover','site/assets/'+key+'.webp','Documented portrait with illustrated surroundings. Same license as source.')
 add('site/assets/thumb'+str(i)+'.webp',p,'Cover crop','Manual selector',f'site/assets/cover{i}-1680.webp','Composite')
add('site/assets/press.webp',photos['freekick'],'Square black and white dot screen','Print toggle','site/assets/freekick.webp','Adapted from 2009 source, same license')
for n in ['A','A-first','B','C','phone']:
 add('direction/'+n+'.jpg',photos[{'B':'portugal','C':'sochi'}.get(n,'captain')],'Layout proof','Art direction','Cover plates','Illustrative study, same photo license')
for key,name,license in [('anton','Anton authors','OFL 1.1'),('archivo','Omnibus-Type','OFL 1.1'),('mono','IBM Plex authors','OFL 1.1'),('three','Three.js authors','MIT')]:
 w.writerow(['site/assets/'+('viewer.js' if key=='three' else key+'.woff2'),key,'Current',name,'site/assets/'+key+'-license.txt',license,'—','—','Bundle' if key=='three' else 'Latin subset','Graphics' if key=='three' else 'Typography','Offline poster' if key=='three' else 'System fallback','Not historical'])
for f in ['art/ball.blend','site/assets/ball.glb','site/assets/ball.webp','site/icon.svg','site/main.js']:
 w.writerow([f,'Ambient sound synthesis' if f.endswith('.js') else 'Seven mark' if f.endswith('svg') else '32-panel ball design','Current',studio,'production/studio.py or site source','Project original','960 × 960' if f.endswith('.webp') else '—','1:1' if f.endswith('.webp') else '—','Original design','Studio, identity or sound','site/assets/ball.webp' if 'ball' in f else 'Silence or plain text','Interpretive, no historical claim'])
out.close()
