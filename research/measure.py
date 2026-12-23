import cv2,numpy as np,json
from pathlib import Path
for d in sorted(Path('research/second').glob('timing-*')):
 v=cv2.VideoCapture(str(next(d.glob('*.webm'))));frames=[];last=None
 while True:
  ok,img=v.read()
  if not ok:break
  a=cv2.cvtColor(img,cv2.COLOR_BGR2GRAY);frames.append([round(v.get(cv2.CAP_PROP_POS_MSEC)),round(a.mean(),2),round(a.std(),2),round(float(cv2.absdiff(a,last).mean()),3) if last is not None else 0])
  last=a
 data=json.load(open(d/'times.json'));pre=[float(t)for t,y,x,z,*_ in data if z];rev=[t for t,y,*_ in data if y>0]
 print(d.name,len(frames),pre[:1],pre[-1:],next((t for t,y,x,z,*_ in data if z=='100'),None),max(x[1] for x in data),rev[:1],rev[-1:], 'last:',data[-1][1])
 json.dump(frames,open(d/'frames.json','w'))
 if d.name.endswith('1440'):print([r[:2]for i,r in enumerate(frames)if 80<i<127 and i%3==0])
