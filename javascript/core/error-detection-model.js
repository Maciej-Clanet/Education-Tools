// Small teaching examples. CRC uses polynomial division over GF(2), with
// zero initial state, no reflection and no final XOR. It is not Ethernet CRC-32.
export function parityBit(bits, mode = "even") {
  const oddCount = [...bits].filter(bit => Number(bit) === 1).length % 2
  return mode === "odd" ? 1 - oddCount : oddCount
}

export function parityPasses(frame, mode = "even") {
  return parityBit(frame, mode) === 0
}

export function additiveChecksum(bytes) {
  return bytes.reduce((total, byte) => total + byte, 0) % 256
}

export function crcRemainder(data, divisor = "1011") {
  if (!/^[01]+$/.test(data) || !/^1[01]*1$/.test(divisor)) {
    throw new TypeError("CRC needs binary data and a divisor that starts and ends with 1.")
  }
  const width = divisor.length - 1
  const work = [...data, ..."0".repeat(width)].map(Number)
  for (let index = 0; index < data.length; index += 1) {
    if (work[index] === 0) continue
    for (let offset = 0; offset < divisor.length; offset += 1) {
      work[index + offset] ^= Number(divisor[offset])
    }
  }
  return work.slice(-width).join("")
}

export function flipBits(bits, indexes) {
  return [...bits].map((bit, index) => indexes.includes(index) ? String(1 - Number(bit)) : String(bit)).join("")
}
