import test from 'node:test'
import assert from 'node:assert/strict'
import { expiryInfo } from './expiry.mjs'

test('produtos sem validade não geram aviso', () => {
  assert.equal(expiryInfo(undefined, new Date()), null)
  assert.equal(expiryInfo('', new Date()), null)
})

test('o alerta começa a 30 dias do último dia do mês', () => {
  assert.deepEqual(expiryInfo('2027-03', new Date(2027, 1, 28)), {
    label: 'março de 2027', status: null,
  })
  assert.equal(expiryInfo('2027-03', new Date(2027, 2, 1)).status, 'soon')
})

test('a validade inclui o último dia, mesmo no ano bissexto', () => {
  assert.equal(expiryInfo('2028-02', new Date(2028, 1, 29, 23, 59)).status, 'soon')
  assert.equal(expiryInfo('2028-02', new Date(2028, 2, 1)).status, 'expired')
  assert.equal(expiryInfo('2026-12', new Date(2027, 0, 1)).status, 'expired')
})
