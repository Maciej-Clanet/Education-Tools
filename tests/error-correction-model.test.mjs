import test from 'node:test'
import assert from 'node:assert/strict'
import { arqFrame, decodeTriple } from '../javascript/data/error-correction-model.js'

test('a damaged copy is replaced, then acknowledged', () => {
  assert.equal(arqFrame('retry', 0).token.bits, '1010')
  assert.equal(arqFrame('retry', 1).token.bits, '1000')
  assert.equal(arqFrame('retry', 2).receiver, '1000')
  assert.equal(arqFrame('retry', 2).token.label, 'NAK 7')
  assert.ok(arqFrame('retry', 3).token.x < arqFrame('retry', 2).token.x)
  assert.equal(arqFrame('retry', 4).token.bits, '1010')
  assert.equal(arqFrame('retry', 3.99).sent, 1)
  assert.equal(arqFrame('retry', 4).sent, 2)
  assert.equal(arqFrame('retry', 6).receiver, '1010')
  assert.equal(arqFrame('retry', 6).accepted, true)
  assert.equal(arqFrame('retry', 6).acknowledged, false)
  assert.equal(arqFrame('retry', 8).acknowledged, true)
  assert.equal(arqFrame('retry', 8).token.visible, false)
})

test('a lost block causes a local timeout, not a receiver message', () => {
  assert.equal(arqFrame('timeout', .9).token.visible, true)
  for(const time of [1, 2, 3, 3.99]) {
    const f = arqFrame('timeout', time)
    assert.equal(f.token.visible, false)
    assert.equal(f.accepted, false)
    assert.equal(f.failed, false)
    assert.equal(f.timer.expired, false)
  }
  const retry = arqFrame('timeout', 4)
  assert.equal(retry.timer.expired, true)
  assert.equal(retry.token.label, 'Block 7')
  assert.equal(retry.token.reply, false)
  assert.equal(retry.sent, 2)
  assert.equal(arqFrame('timeout', 8).acknowledged, true)
  assert.equal(arqFrame('timeout', 100).time, 8)
  assert.equal(arqFrame('retry', -5).time, 0)
})

test('three-copy majority repairs any single flip; two or more can decode wrongly', () => {
  for(const original of [0, 1]) for(let mask=0; mask<8; mask++) {
    const bits = [0,1,2].map(i => original ^ ((mask>>i)&1))
    const changed = bits.filter(bit => bit !== original).length
    assert.equal(decodeTriple(bits).value, changed<=1 ? original : original^1)
    assert.equal(decodeTriple(bits).ones + decodeTriple(bits).zeros, 3)
  }
  for(const bits of [null, [], [1,0], [1,0,2], ['1',0,0]]) assert.throws(() => decodeTriple(bits), TypeError)
})
