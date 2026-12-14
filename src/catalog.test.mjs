import test from 'node:test'
import assert from 'node:assert/strict'
import { artwork, catalog, suggest } from './catalog.mjs'

test('as 100 sugestões são únicas e mantêm a figura no cartão', () => {
  assert.equal(catalog.length, 100)
  assert.equal(new Set(catalog.map(p => p.name)).size, 100)
  for (const p of catalog) {
    assert.equal(suggest(p.name)[0], p)
    assert.equal(artwork(p.name), p.art)
  }
})

test('busca por palavras, sinônimos e nomes sem acentos', () => {
  assert.equal(suggest('masc cil')[0].name, 'Máscara de cílios')
  assert.equal(suggest('RÍMEL')[0].category, 'Maquiagem')
  assert.equal(suggest('protetor solar')[0].category, 'Skincare')
  assert.equal(suggest('hidra')[0].name, 'Hidratante facial')
  assert.deepEqual(suggest(' '), [])
})

test('nomes antigos e personalizados', () => {
  assert.equal(artwork('Batom vermelho Chanel'), 'lipstick')
  assert.equal(artwork('Pó solto Huda beauty'), 'jar')
  assert.equal(artwork('Meu batom líquido vermelho'), 'gloss')
  assert.equal(artwork('Produto surpresa'), 'generic')
})
