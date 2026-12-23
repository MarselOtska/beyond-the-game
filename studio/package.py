from pathlib import Path
import zipfile,json
extras=['production/'+n for n in ['viewer.js','check.mjs','portable.mjs','serve.mjs','studio.py','requirements.txt']]
extras+=['research/'+n for n in ['resource-survey.json','citations.json','first-analysis.md','inspect.cjs','followup.cjs','timing.cjs','graphics.cjs','measure.py','resources.py','verify-facts.py']]
extras+=['package.json','package-lock.json','README.md','QA_REPORT.md','DESIGN_SYSTEM.md','STORYBOARD.md','CREATIVE_DIRECTION.md','REFERENCE_ANALYSIS.md','PERFORMANCE_BUDGET.md','ACCESSIBILITY_PLAN.md','SHADER_PLAN.md','MOTION_SYSTEM.json','CAMERA_PLAN.json','ASSET_MANIFEST.csv','CAREER_DATA.json']
paths=[Path(f) for f in extras]
for group in ['site','studio','art','direction','evidence','frames']:
 paths.extend(f for f in Path(group).glob('**/*') if f.is_file()and f.suffix not in ['.blend1','.pyc','.webm']and f.name!='content.py'and not f.name.startswith('.')and (group!='frames' or f.suffix=='.png')and not f.name.startswith('plate') or (f.is_file() and f.name=='plates.py'))
for name,base in [('Beyond-the-Game-deploy','site'),('Beyond-the-Game-source','.')]:
 with zipfile.ZipFile(name+'.zip','w',zipfile.ZIP_DEFLATED,compresslevel=7) as z:
  for f in sorted(set(paths)):
   if base=='site' and f.parts[0]!='site':continue
   z.write(f,f.relative_to(Path(base)))
 with zipfile.ZipFile(name+'.zip') as z:
  assert z.testzip() is None
  assert ('index.html' if base=='site' else 'site/index.html')in z.namelist()
  print(name,len(z.namelist()),'verified')
