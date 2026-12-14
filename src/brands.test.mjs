import test from 'node:test'
import assert from 'node:assert/strict'
import { brands, suggestBrands } from './brands.mjs'

test('100 marcas distintas e pesquisáveis pelo próprio nome', () => {
  assert.equal(brands.length, 100)
  assert.equal(new Set(brands).size, 100)
  for (const brand of brands) assert.equal(suggestBrands(brand)[0].name, brand)
})

test('aceita partes do nome, acentos e pontuação diferentes', () => {
  for (const [query, name] of [
    ['botica', 'O Boticário'], ["L'Oreal", 'L’Oréal Paris'], ['mac', 'M·A·C'],
    ['roche posay', 'La Roche-Posay'], ['NAT', 'Natura'], ['kerastase', 'Kérastase'],
  ]) assert.equal(suggestBrands(query)[0].name, name)
  assert.deepEqual(suggestBrands('   '), [])
  assert.deepEqual(suggestBrands('Minha marca local'), [])
})
