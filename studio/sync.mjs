import {readFile,writeFile} from 'node:fs/promises'
const data=JSON.parse(await readFile('CAREER_DATA.json','utf8'))
if(data.chapters.length!==7 || data.competitions.reduce((sum,c)=>sum+c[1],0)!==451)throw Error('Check record count and Madrid total')
await writeFile('site/content.js','export default '+JSON.stringify(data,null,2)+'\n')
