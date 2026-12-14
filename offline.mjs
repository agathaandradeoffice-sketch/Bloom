import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { createHash } from 'node:crypto'

// Cada versão guarda todos os arquivos gerados pelo Vite, inclusive as fontes.
const files = readdirSync('dist', { recursive: true, withFileTypes: true })
  .filter(file => file.isFile())
  .map(file => (file.parentPath + '/' + file.name).replaceAll('\\', '/').slice(5))
  .sort()
const hash = createHash('sha256')
const worker = readFileSync('src/sw.js', 'utf8')
hash.update(worker)
for (const file of files) hash.update(file).update(readFileSync('dist/' + file))
writeFileSync('dist/sw.js',
  'const files = ' + JSON.stringify(files) + '\n' +
  'const version = "' + hash.digest('hex') + '"\n' + worker)
