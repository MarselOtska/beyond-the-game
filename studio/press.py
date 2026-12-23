from plates import *
for i in range(3):campaign(i,.57,True).save(P/f'cover{i}-m.webp',quality=84)
im=Image.open('art/freekick.jpg').convert('L')
im=ImageOps.fit(im,(1080,1080));a=np.array(im.resize((148,148),Image.Resampling.LANCZOS)).astype(float)/255
y,x=np.indices((1080,1080));u=x/7.3;v=y/7.3
d=np.sqrt(((u%1)-.5)**2+((v%1)-.5)**2)
r=np.sqrt(1-a[np.int32(v),np.int32(u)])*.605
tone=np.clip((d-r)*8+.5,0,1)
Image.fromarray(np.uint8(14+tone*217)).save(P/'press.webp',quality=84)
