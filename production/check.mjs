import validator from 'gltf-validator'
import { readFile, writeFile } from 'node:fs/promises'
const bytes = await readFile('site/assets/ball.glb')
const report = await validator.validateBytes(new Uint8Array(bytes))
await writeFile('evidence/validation.json', JSON.stringify(report, null, 2))
console.log(
  'Ball',
  bytes.length,
  'bytes,',
  report.issues.numErrors,
  'errors,',
  report.issues.numWarnings,
  'warnings',
)
if (report.issues.numErrors || bytes.length > 1572864) process.exitCode = 1
