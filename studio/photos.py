from plates import *
for i in range(3):
 plate=campaign(i);plate.save(F/f'plate{i}.png');proof(plate,i)
 for width,quality in [(2400,84),(1680,85)]:
  plate.resize((width,round(width/1.78)),Image.Resampling.LANCZOS).save(P/f'cover{i}-{width}.webp',quality=quality)
 phone=campaign(i,.57,True);phone.save(P/f'cover{i}-m.webp',quality=84)
 if i==0:phone.save(F/'phone.jpg',quality=90)
 ImageOps.fit(plate,(208,144),centering=(.98,.3)).save(P/f'thumb{i}.webp',quality=85)
for f in Path('art').glob('*.jpg'):
 im=Image.open(f).convert('RGB');im.thumbnail((1500,1850),Image.Resampling.LANCZOS)
 im.save(P/(f.stem+'.webp'),quality=85)
 im.thumbnail((525,670),Image.Resampling.LANCZOS);im.save(P/(f.stem+'-sm.webp'),quality=77)
