"""Blender 5.3 · offline object master, printable elevations and glTF delivery."""
import bpy as b,math,itertools
from mathutils import Vector
from pathlib import Path
from math import cos,sin,pi
root=Path.cwd()
b.ops.wm.read_factory_settings(use_empty=True)
sc=b.context.scene;sc.render.engine='CYCLES';sc.cycles.samples=6;sc.cycles.use_denoising=True
sc.render.resolution_percentage=100;sc.render.resolution_x=sc.render.resolution_y=650
sc.render.film_transparent=True
sc.world=b.data.worlds.new('Studio');sc.world.color=(.16,.17,.19)
def material(name,color,r):
 m=b.data.materials.new(name);m.use_nodes=True;p=m.node_tree.nodes.get('Principled BSDF');p.inputs['Base Color'].default_value=(*color,1);p.inputs['Roughness'].default_value=r;return m
ink=material('Carbon',(.009,.013,.017),.57);paper=material('Calfskin',(.89,.82,.65),.48);red=material('Vermilion',(.76,.044,.009),.36);gold=material('Number',(.97,.55,.036),.43);under=material('Seams',(.003,.003,.003),.8)
def aim(o,pos,target=(0,0,0)):
 o.location=pos;o.rotation_euler=(Vector(target)-Vector(pos)).to_track_quat('-Z','Y').to_euler()
def lamp(name,pos,size,power,col):
 l=b.data.lights.new(name,'AREA');l.energy=power;l.shape='DISK';l.size=size;l.color=col
 obj=b.data.objects.new(name,l);sc.collection.objects.link(obj);aim(obj,pos)
lamp('Key',(-.38,-.4,.51),.32,8,(1,.89,.76));lamp('Rim',(.38,.09,.28),.19,7,(.78,.85,1));lamp('Bounce',(.15,-.52,-.12),.41,1.3,(.98,.75,.66))
cam=b.data.cameras.new('Studio camera');ca=b.data.objects.new('View',cam);sc.collection.objects.link(ca);sc.camera=ca;cam.clip_start=.01;cam.lens=60;aim(ca,(0,-.485,.018))
def render(name,size=650):
 sc.render.resolution_x=sc.render.resolution_y=size;sc.render.filepath=str(root/'frames'/(name+'.png'));b.ops.render.render(write_still=True)
b.ops.mesh.primitive_ico_sphere_add(subdivisions=4,radius=.108);bladder=b.context.object;bladder.name='Bladder';b.ops.object.shade_smooth()
render('graybox',400);bladder.data.materials.append(under)
# Derive the 32 spherical patches from a truncated icosahedron.
axis=Vector((0,-1,0))
vertices=[axis,-axis]+[Vector((2*cos(k*pi/5)/math.sqrt(5),(-1)**(k+1)/math.sqrt(5),2*sin(k*pi/5)/math.sqrt(5))) for k in range(10)]
near=lambda a,c:(a-c).length<1.1 and a!=c
panels=[]
for v in vertices:panels.append(([2*v+w for w in vertices if near(v,w)],ink))
for tri in itertools.combinations(vertices,3):
 if all(near(v,w) for v,w in itertools.combinations(tri,2)):
  panels.append(([2*v+w for v,w in itertools.permutations(tri,2)],paper))
V=[];F=[];M=[]
def poly(vs,mat):
 axis=sum(vs,Vector()).normalized();u=axis.orthogonal().normalized();v=axis.cross(u)
 vs=sorted([p.normalized() for p in vs],key=lambda p:math.atan2(p.dot(v),p.dot(u)))
 if len(vs)==5 and axis.y<-.99:mat=red
 if len(vs)==5 and axis.y>.99:mat=red
 edges=[a.lerp(c,k/7).normalized() for a,c in zip(vs,vs[1:]+vs[:1]) for k in range(7)]
 n=len(edges);center=len(V);V.append(axis*.1105)
 for j,(f,r) in enumerate([(.26,.1105),(.52,.11045),(.8,.11038),(.938,.1103),(.97,.1101),(.981,.10965),(.983,.1077)]):
  start=len(V);V.extend(axis.lerp(e,f).normalized()*r for e in edges)
  for k in range(n):
   a=start+k;c=start+(k+1)%n;F.append((center,a,c) if not j else (a-n,a,c,c-n));M.append(mat)
for pts,m in panels:poly(pts,m)
def badge(x,z):return Vector((x,-math.sqrt(.11065**2-x*x-z*z),z))
for i in range(32):
 z=.018-i*.036/32;t=i/32;x=.0085-.018*t;w=.0085
 a,c=(-.013,.013) if i<7 else (x-w/2,x+w/2)
 for j in range(8):
  l=a+(c-a)*j/8;r=a+(c-a)*(j+1)/8
  shift=0 if i<7 else -.018/32
  p=len(V);V.extend([badge(l+shift,z-.036/32),badge(r+shift,z-.036/32),badge(r,z),badge(l,z)]);F.append((p,p+1,p+2,p+3));M.append(gold)
me=b.data.meshes.new('Stitched sphere');me.from_pydata(V,[],F);me.update()
mats=[ink,paper,red,gold]
for m in mats:me.materials.append(m)
for p,m in zip(me.polygons,M):p.material_index=mats.index(m);p.use_smooth=m!=gold
ob=b.data.objects.new('Panels',me);sc.collection.objects.link(ob)
b.ops.object.select_all(action='DESELECT');ob.select_set(True);bladder.select_set(True)
b.ops.export_scene.gltf(filepath=str(root/'site/assets/ball.glb'),export_format='GLB',use_selection=True,export_yup=True)
b.ops.wm.save_as_mainfile(filepath=str(root/'art/ball.blend'))
render('artifact',960);cam.type='ORTHO';cam.ortho_scale=.265
for name,pos in [('front',(0,-.5,0)),('side',(.5,0,0)),('top',(0,0,.5))]:
 aim(ca,pos);render(name,460)
cam.type='PERSP';aim(ca,(.04,-.268,.038));render('material',595)
