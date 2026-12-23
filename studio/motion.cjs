const fs=require('fs'),{chromium}=require('playwright')
;(async()=>{const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
const ctx=await b.newContext({viewport:{width:1280,height:800},recordVideo:{dir:'evidence/motion',size:{width:1280,height:800}}})
const p=await ctx.newPage()
try{
 await p.goto('http://127.0.0.1:5173/#studio');await p.waitForSelector('canvas');await p.waitForTimeout(600)
 const r=await p.locator('canvas').boundingBox();let x=r.x+r.width/2,y=r.y+r.height/2
 await p.mouse.move(x+8,y-5)
 for(let i=0;i<60;i++){let t=i/60*Math.PI*2;await p.mouse.move(x+Math.sin(t)*126,y+96*Math.cos(t));await p.waitForTimeout(22)}
 await p.click('[data-mode="model"]');await p.waitForSelector('#controls:not([hidden])');await p.waitForTimeout(400)
 await p.mouse.move(x-125,y);await p.mouse.down();await p.mouse.move(x+165,y,{steps:75});await p.mouse.up()
 await p.waitForTimeout(360);await p.click('#reset');await p.waitForTimeout(400);await p.click('[data-mode="photo"]');await p.waitForTimeout(600)
}finally{await ctx.close();await b.close()}
})()
