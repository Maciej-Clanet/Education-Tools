import test from 'node:test'
import assert from 'node:assert/strict'
import { ALPHABET, transformCipher, cipherQuestion, transferComparison, vigenereFrame } from '../javascript/data/encryption-model.js'

test('Caesar wraps both ways and preserves non-letters', () => {
  for (let shift = 1; shift <= 25; shift++) {
    const encrypted = transformCipher(ALPHABET, 'caesar', shift).output
    assert.equal(encrypted, ALPHABET.slice(shift) + ALPHABET.slice(0, shift))
    assert.equal(transformCipher(encrypted, 'caesar', shift, 'decrypt').output, ALPHABET)
  }
  assert.equal(transformCipher('zoo! 4 \u00e9 \ud83d\udd11', 'caesar', 3).output, 'CRR! 4 \u00e9 \ud83d\udd11')
})

test('Vigenere uses successive key letters only for A-Z', () => {
  assert.equal(transformCipher('ATTACKATDAWN', 'vigenere', 'LEMON').output, 'LXFOPVEFRNHR')
  assert.equal(transformCipher('MEET', 'vigenere', 'KEY').output, 'WICD')
  const result = transformCipher('Meet at 4!', 'vigenere', 'key')
  assert.equal(result.output, 'WICD ER 4!')
  assert.equal(transformCipher(result.output, 'vigenere', 'KEY', 'decrypt').output, 'MEET AT 4!')
  assert.equal(result.steps[4].shift, null)
  assert.equal(result.steps[5].keyLetter, 'E')
})

test('Invalid keys do not silently produce a result', () => {
  for (const key of ['', 'KEY1', 'K EY', '\u00e9']) assert.equal(transformCipher('TEST', 'vigenere', key).valid, false)
  for (const key of [0, 26, -1, 1.5, NaN]) assert.equal(transformCipher('TEST', 'caesar', key).valid, false)
})

test('Generated encrypt and decrypt tasks are consistent', () => {
  for (const method of ['caesar', 'vigenere']) for (let i = 0; i < 32; i++) {
    const encrypt = cipherQuestion(i, method, 'encrypt'), decrypt = cipherQuestion(i, method, 'decrypt')
    assert.equal(encrypt.answer, decrypt.source)
    assert.equal(encrypt.source, decrypt.answer)
    assert.equal(transformCipher(decrypt.source, method, decrypt.key, 'decrypt').output, decrypt.answer)
  }
})

test('Square tracing reveals one result after each three-step lookup', () => {
  for (const direction of ['encrypt','decrypt']) {
    const source = direction === 'encrypt' ? 'ME ET!' : 'WI CD!', expected = direction === 'encrypt' ? 'WICD' : 'MEET'
    for (let i = 0; i < 12; i++) {
      const frame = vigenereFrame(source, 'KEY', direction, i)
      assert.equal(frame.row, 'KEYK'[Math.floor(i / 3)])
      assert.equal(frame.output.replace(/[^A-Z·]/g,''), expected.slice(0,Math.floor((i+1)/3)) + '·'.repeat(4-Math.floor((i+1)/3)))
      assert.equal(Boolean(frame.column), direction === 'encrypt' ? i%3 >= 1 : i%3 === 2)
      assert.equal(Boolean(frame.cell), direction === 'encrypt' ? i%3 === 2 : i%3 >= 1)
    }
    assert.equal(vigenereFrame(source,'KEY',direction,999).index,11)
  }
  assert.equal(vigenereFrame('MEET','', 'encrypt').valid,false)
  assert.equal(vigenereFrame('4 !','KEY').letter,undefined)
})

test('Comparison includes both processing stages and can reverse the winner', () => {
  const slow = transferComparison(4), fast = transferComparison(64), sendOnly = transferComparison(64, false)
  assert.equal(slow.original, 16); assert.equal(slow.compressed, 6)
  assert.equal(fast.original, 1); assert.equal(fast.compressed, 2.25)
  assert.equal(sendOnly.compressed, .25); assert.equal(sendOnly.encode, 0); assert.equal(sendOnly.decode, 0)
  for (const rate of [0, -1, NaN, Infinity]) assert.throws(() => transferComparison(rate), RangeError)
})
