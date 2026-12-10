import test from 'node:test'
import assert from 'node:assert/strict'
import { parityBit, parityPasses, additiveChecksum, crcRemainder, flipBits } from '../javascript/core/error-detection-model.js'

test('both parity rules detect every single flip and miss every double flip in these frames', () => {
  for (let data = 0; data < 128; data++) {
    const bits = data.toString(2).padStart(7, '0')
    for (const mode of ['even', 'odd']) {
      const frame = bits + parityBit(bits, mode)
      assert.equal(parityPasses(frame, mode), true)
      for (let first = 0; first < 8; first++) {
        assert.equal(parityPasses(flipBits(frame, [first]), mode), false)
        for (let second = first + 1; second < 8; second++) {
          assert.equal(parityPasses(flipBits(frame, [first, second]), mode), true)
        }
      }
    }
  }
})

test('the stated checksum rule wraps and exposes cancelling changes', () => {
  assert.equal(additiveChecksum([100, 90, 80]), 14)
  assert.equal(additiveChecksum([101, 90, 80]), 15)
  assert.equal(additiveChecksum([101, 89, 80]), 14)
  assert.equal(additiveChecksum([80, 90, 100]), 14)
  assert.equal(additiveChecksum([72, 94, 95]), 5)
  assert.equal(additiveChecksum([72, 93, 95]), 4)
  assert.equal(additiveChecksum([0, 0, 0]), 0)
  assert.equal(additiveChecksum([255, 255, 255]), 253)
})

test('CRC examples are real binary polynomial remainders, including collisions', () => {
  assert.equal(crcRemainder('110100'), '100')
  assert.equal(crcRemainder('10110010'), '110')
  assert.equal(crcRemainder('10000010'), '101')
  assert.equal(crcRemainder('00000000'), '000')
  // Independent integer division verifies all eight-bit inputs.
  for (let data = 0; data < 256; data++) {
    let remainder = data << 3
    for (let bit = 10; bit >= 3; bit--) {
      if (remainder & (1 << bit)) remainder ^= 0b1011 << (bit - 3)
    }
    assert.equal(crcRemainder(data.toString(2).padStart(8, '0')), remainder.toString(2).padStart(3, '0'))
  }
  const original = '10110010'
  // An error pattern divisible by 1011 escapes this CRC, even though data changed.
  const collision = flipBits(original, [4, 6, 7])
  assert.notEqual(collision, original)
  assert.equal(crcRemainder(collision), crcRemainder(original))
  for (let index = 0; index < 8; index++) {
    assert.notEqual(crcRemainder(flipBits(original, [index])), crcRemainder(original))
  }
  for (let start = 0; start < 6; start++) {
    for (const indexes of [[start, start + 2], [start, start + 1, start + 2]]) {
      assert.notEqual(crcRemainder(flipBits(original, indexes)), crcRemainder(original))
    }
  }
  assert.throws(() => crcRemainder('1021'), TypeError)
  assert.throws(() => crcRemainder('1010', '0011'), TypeError)
})
