const {chromium}=require('playwright'),fs=require('fs')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 const p=await b.newPage({viewport:{width:1440,height:900}})
 await p.addInitScript(()=>{
  window.samples={long:[],events:[],draws:0,triangles:0}
  new PerformanceObserver(l=>samples.long.push(...l.getEntries().map(e=>[Math.round(e.startTime),Math.round(e.duration)]))).observe({type:'longtask',buffered:true})
  new PerformanceObserver(l=>samples.events.push(...l.getEntries().filter(e=>e.interactionId).map(e=>e.duration))).observe({type:'event',buffered:true,durationThreshold:16})
  for(const name of ['drawArrays','drawElements']){
   const fn=WebGL2RenderingContext.prototype[name]
   WebGL2RenderingContext.prototype[name]=function(...args){
    samples.draws++
    if(args[0]===this.TRIANGLES)samples.triangles+=(name==='drawArrays'?args[2]:args[1])/3
    return fn.apply(this,args)
   }
  }
 })
 try{
 const url='http://127.0.0.1:5173/'
 await p.goto(url+'#home');await p.waitForTimeout(500)
 await p.click('.covers button:nth-of-type(2)');await p.click('.covers button:nth-of-type(1)')
 await p.evaluate(()=>scrollTo({top:document.querySelector('#career').offsetTop,behavior:'instant'}))
 await p.waitForTimeout(400)
 const travel=await p.evaluate(async()=>{
  const base=scrollY,t=[]
  for(let i=0;i<121;i++){t.push(await new Promise(requestAnimationFrame));scrollTo({top:base+i*17,behavior:'instant'})}
  return t.slice(1).map((a,i)=>+(a-t[i]).toFixed(2))
 })
 await p.evaluate(()=>scrollTo({top:document.querySelector('#studio').offsetTop,behavior:'instant'}))
 await p.waitForSelector('canvas');await p.waitForTimeout(300)
 const meta=await p.evaluate(()=>{let c=document.querySelector('canvas'),gl=c.getContext('webgl2');let ext=gl.getExtension('WEBGL_debug_renderer_info');return [c.width,c.height,ext&&gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)]})
 const frame=async()=>p.evaluate(()=>[samples.draws,samples.triangles])
 const before=await frame();await p.waitForTimeout(600)
 const idle=await frame();await p.locator('canvas').press('ArrowRight');await p.waitForTimeout(520);const lens=await frame()
 await p.click('[data-mode="model"]');await p.waitForSelector('#controls:not([hidden])');await p.waitForTimeout(250)
 const model=await frame();await p.click('[data-turn="1"]');await p.waitForTimeout(300);const turn=await frame()
 const diff=(a,b)=>a.map((v,i)=>v-b[i]);const sorted=[...travel].sort((a,b)=>a-b)
 const stats={travel,median:sorted[60],p95:sorted[113],meta,idle:diff(idle,before),lens:diff(lens,idle),model:diff(turn,model),...await p.evaluate(()=>samples)}
 console.log(stats.median,stats.p95,stats.meta,stats.idle,stats.lens,stats.model,stats.long.length,Math.max(...stats.events))
 fs.writeFileSync('evidence/performance.json',JSON.stringify(stats,null,2))
 }finally{await b.close()}
})()
