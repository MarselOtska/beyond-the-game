"""Static campaign plates. Hand-traced silhouettes on licensed press photos."""
import cv2,numpy as np,sys
from PIL import Image,ImageDraw,ImageFont,ImageOps
from pathlib import Path
from fontTools.ttLib import TTFont
from scipy.interpolate import splprep,splev
P=Path('site/assets');F=Path('direction')
srcs=[
('captain',553,280,0,2.52,[(0,399),(11,379),(52,369),(97,354),(165,328),(192,311),(195,280),(193,227),(183,225),(169,200),(166,169),(171,161),(184,165),(179,122),(181,91),(196,67),(211,51),(237,38),(265,27),(310,29),(344,45),(361,61),(375,96),(373,134),(369,169),(381,166),(387,177),(378,211),(367,230),(358,233),(357,312),(380,330),(452,370),(503,402),(528,427),(553,516)]),
('portugal',453,222,2,2.93,[(0,396),(18,379),(39,350),(62,329),(97,307),(157,273),(161,233),(160,186),(142,174),(132,148),(137,132),(148,134),(143,94),(152,63),(177,39),(200,34),(235,31),(261,34),(283,52),(294,78),(290,102),(291,145),(286,172),(284,209),(276,239),(282,254),(309,271),(383,313),(410,337),(430,379),(453,453)]),
('sochi',613,312,0,1.81,[(0,641),(45,612),(101,587),(142,566),(194,539),(192,491),(195,426),(177,418),(162,405),(156,384),(149,363),(146,336),(146,294),(145,264),(148,244),(160,212),(155,188),(154,172),(158,161),(166,152),(174,123),(183,102),(194,87),(214,71),(221,65),(224,49),(238,40),(263,33),(290,32),(322,35),(367,44),(400,55),(440,76),(458,94),(477,118),(491,152),(493,187),(488,225),(483,251),(483,268),(471,292),(451,326),(425,363),(422,395),(423,440),(435,470),(452,491),(473,505),(500,526),(536,541),(563,557),(613,602)])]
def smoothstep(t):
 a=np.clip(t,0,1);return a*a*(3-2*a)
def campaign(idx=0,ratio=1.78,mob=False):
 name,sw,cx,cy,scale,pts=srcs[idx];rng=np.random.default_rng(42+idx)
 H=1440 if not mob else 1664;W=round(H*ratio);Y,X=np.mgrid[0:H,0:W].astype('float32');x=X/W;y=Y/H
 # Stadium haze, layers, distant banks of out-of-focus match lights
 def noise(n,m):return cv2.resize(rng.standard_normal((m,n)).astype('float32'),(W,H),interpolation=cv2.INTER_CUBIC)
 dust=noise(6,5)*11+noise(17,12)*6+noise(30,26)*3+noise(69,60)*2+noise(129,103)*1.8
 atmosphere=np.exp(-((x-.764)/.32)**2-((y-.42)/.51)**2)
 bg=9+np.maximum(0,(88+dust*1.42)*atmosphere)+.26*dust
 bg*=1-.62*smoothstep((y-.55)/.4)
 for right in [False,True]:
  lamp=np.zeros((H,W),np.float32)
  bx=.89 if right else .40;by=.26 if right else .38
  for i in range(25 if right else 13):
   for j in range(3):
    lx=bx+.0078*i+.0011*j
    ly=by+(.012*j)+(-.0056 if right else -.0038)*i
    v=rng.uniform(100,480)
    cv2.circle(lamp,(int(lx*W),int(ly*H)),int(rng.uniform(5,10)),v,-1)
  for sigma,weight in [(4,.58),(15,.44),(55,1.19)]:
   bg+=cv2.resize(cv2.GaussianBlur(cv2.resize(lamp,(W//4,H//4)),(0,0),sigma/4),(W,H))*weight*(1 if right else .28)
 # Dark diagonal terraces in the middle distance
 for k in range(5):
  dist=y-.52-.072*k+.41*(x-.77)
  bg-=np.exp(-(dist/.028)**2)*atmosphere*12
 bg*=.86+.14*x
 raw=np.asarray(Image.open('art/'+name+'.jpg').convert('L'));fac=raw.shape[1]/sw
 mask=np.zeros(raw.shape,np.uint8)
 spline,_=splprep(np.array(pts).T,s=1.3,k=2)
 a=np.array(splev(np.linspace(0,1,1000),spline)).T*fac
 a=np.vstack([a,[raw.shape[1],raw.shape[0]],[0,raw.shape[0]]]);cv2.fillPoly(mask,[np.int32(a)],255)
 mask=cv2.GaussianBlur(mask,(0,0),max(1.2,fac*1.45))
 # The original is resampled once. Local contrast is applied to the printed plate.
 scale=scale*H/1000 if not mob else scale*H/1000*.62
 center=.719 if not mob else .59
 U=(X-center*W)/scale+cx;V=(Y-H*(.002 if not mob else .063))/scale+cy
 raw=cv2.remap(raw,U*fac,V*fac,cv2.INTER_LANCZOS4,borderMode=cv2.BORDER_REPLICATE).astype('float32')
 m=cv2.remap(mask,U*fac,V*fac,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)/255.
 high=raw-cv2.GaussianBlur(raw,(0,0),2.3);med=raw-cv2.GaussianBlur(raw,(0,0),10)
 z=(U-cx)/sw
 face=raw+high*.62+med*.36
 face=(face-135)*1.37+105
 # restrained burn on the far cheek and below the key
 face*=1-.50*smoothstep((z+.02)/.21)
 if idx==0:
  face+=np.exp(-((V-172)/34)**2-((U-274)/84)**2)*15
 face+=np.clip(143-face,0,110)*-.07
 face*=1-.54*smoothstep((y-.57)/.40)
 face+=np.clip(1-m,0,.7)*30
 face=np.clip(face,4,249)
 plate=bg*(1-m)+face*m
 plate*=1-.82*smoothstep((.59-x)/.25) if not mob else 1
 plate*=1-.78*smoothstep((y-(.66 if not mob else .36))/(.39 if not mob else .45))
 plate+=5 if not mob else 1
 # fine halftone along the shadow shoulder, away from the face
 dots=(np.cos(X*.96+Y*.29)+np.cos(Y*.96-X*.29))*8
 amount=smoothstep((y-.60)/.3)*smoothstep((x-.37)/.26)
 plate+=dots*amount+noise(W,H)*np.clip(plate/45,0.44,1)*5
 plate=np.clip(plate,5,251)
 return Image.fromarray(np.uint8(plate)).convert('L')
def font(name,size):return ImageFont.truetype('/tmp/'+name+'.ttf',size)
for n in ['anton','archivo','mono']:
 f=TTFont(P/(n+'.woff2'));f.flavor=None;f.save('/tmp/'+n+'.ttf')
def line(im,xy,txt,h,w,c):
 a=Image.new('L',(3000,350));d=ImageDraw.Draw(a);d.text((0,0),txt,font=font('anton',245),anchor='lt',fill=255)
 a=a.crop(a.getbbox()).resize((w,h),Image.Resampling.LANCZOS);im.paste(c,(*xy,xy[0]+w,xy[1]+h),a)
def proof(plate,k):
 light='#edeee7';lime='#d5ef35'
 im=ImageOps.fit(plate,(1440,900),centering=(.79,.5)).convert('RGB');d=ImageDraw.Draw(im)
 if k==1:im=ImageOps.colorize(ImageOps.invert(im.convert('L')),'#101210','#e8e8dc');light='#101210';lime='#a31e2d';d=ImageDraw.Draw(im)
 if k==2:im=ImageOps.colorize(im.convert('L'),'#170607','#ff6559',mid='#97101e');d=ImageDraw.Draw(im)
 line(im,(64,40),'CR7',33,80,light)
 d.text((720,52),'OVERVIEW        CAREER        MILESTONES        ARCHIVE',font=font('mono',14),fill=light,anchor='mm')
 d.text((1366,52),'SOUND OFF    ☰',font=font('mono',14),fill=light,anchor='rm')
 d.text((70,214),'///   C R I S T I A N O   R O N A L D O',font=font('mono',15),fill=lime)
 line(im,(68,263),'BEYOND',163,504,light)
 line(im,(68,444),'THE GAME',163,637,light)
 d.rectangle((720,578,746,606),fill=lime)
 d.rounded_rectangle((70,660,281,720),radius=30,fill=lime);d.text((175,690),'EXPLORE CAREER  ↓',fill='#0b0d0c' if k!=1 else 'white',font=font('mono',14),anchor='mm')
 d.text((70,850),'01   ━━━━━━━━━━━━   03',font=font('mono',14),fill=light,anchor='lm')
 if k==1:
  im=Image.new('RGB',(1440,900),'#eeeee9');d=ImageDraw.Draw(im);im.paste(ImageOps.fit(plate,(680,812),centering=(.89,.12)),(710,42));line(im,(46,50),'07',325,294,'#b61726');line(im,(45,480),'BEYOND',143,466,'#111313');line(im,(45,640),'THE GAME.',143,612,'#111313');d.text((48,830),'PORTUGAL   /   CRISTIANO RONALDO                  THE CONTACT SHEET',font=font('mono',16),fill='#111313')
 im.save(F/('ABC'[k]+'.jpg'),quality=92)
if __name__=='__main__':
 for i in range(3):
  plate=campaign(i);plate.save(F/f'plate{i}.png');proof(plate,i)
