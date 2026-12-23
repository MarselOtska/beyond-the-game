const {chromium}=require('playwright'),fs=require('fs');
(async()=>{let b=await chromium.launch({channel:'chrome'})
for(const [width,height] of [[1440,900],[390,844],[1024,768],[360,800],[1920,1080]]){
const dir='research/second/timing-'+width;fs.mkdirSync(dir,{recursive:true})
const ctx=await b.newContext({viewport:{width,height},recordVideo:{dir,size:{width:Math.floor(width*.5),height:Math.floor(height*.5)}}}),p=await ctx.newPage()
try{
await p.addInitScript(()=>{window.snap=[];let last=0;function sample(t){if(t-last>75){
const v=document.querySelector('video'),a=document.querySelector('nav a'),key=document.querySelector('.hero__client'),pre=[...document.querySelectorAll('body *')].find(x=>x.childNodes.length==1&&/^\d{3}$/.test(x.textContent.trim())&&x.getBoundingClientRect().width>0)
const state=x=>x?[getComputedStyle(x).opacity,getComputedStyle(x).transform,x.getBoundingClientRect().x]:null
window.snap.push([+t.toFixed(1),Math.round(scrollY),v?.currentTime,pre?.textContent?.trim(),state(a),state(key)]);last=t}if(t<15500)requestAnimationFrame(sample)};requestAnimationFrame(sample)})
await p.goto('https://bushkoppies.com/',{waitUntil:'domcontentloaded',timeout:24000});await p.waitForTimeout(5100)
if(width===1440){await p.locator('nav a').nth(1).hover({timeout:1500}).catch(()=>{});await p.screenshot({path:dir+'/hover.jpg'});}
await p.mouse.wheel(0,height*4.8);await p.waitForTimeout(1500);await p.screenshot({path:dir+'/forward.jpg'});await p.mouse.move(width*.8,height*.55);await p.mouse.down();await p.mouse.move(width*.23,height*.55,{steps:10});await p.mouse.up();await p.waitForTimeout(300);await p.screenshot({path:dir+'/drag.jpg'});await p.mouse.wheel(0,-height*5);await p.waitForTimeout(1650);await p.screenshot({path:dir+'/reverse.jpg'});fs.writeFileSync(dir+'/times.json',JSON.stringify(await p.evaluate(()=>window.snap)))
}catch(e){console.log(width,e.message.slice(0,125))}
await ctx.close();console.log(width)
}await b.close()})()
