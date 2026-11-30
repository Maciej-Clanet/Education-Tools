export const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
const upperAscii = text => String(text ?? '').replace(/[a-z]/g, c => c.toUpperCase())

// Teaching ciphers only. Non-letters keep their position and do not consume a key letter.
export function transformCipher(text, method = 'caesar', key = 3, direction = 'encrypt') {
  const keyword = upperAscii(key).trim()
  if (method === 'vigenere' && !/^[A-Z]+$/.test(keyword)) return { valid: false, output: '', steps: [] }
  const shift = Number(key)
  if (method !== 'vigenere' && (!Number.isInteger(shift) || shift < 1 || shift > 25)) return { valid: false, output: '', steps: [] }
  let keyIndex = 0
  const steps = Array.from(upperAscii(text)).map(input => {
    const value = ALPHABET.indexOf(input)
    if (value < 0) return { input, output: input, keyLetter: '', shift: null }
    const keyLetter = method === 'vigenere' ? keyword[keyIndex++ % keyword.length] : ''
    const amount = method === 'vigenere' ? ALPHABET.indexOf(keyLetter) : shift
    const output = ALPHABET[(value + (direction === 'decrypt' ? -amount : amount) + 26) % 26]
    return { input, output, keyLetter, shift: amount }
  })
  return { valid: true, output: steps.map(s => s.output).join(''), steps }
}

const WORDS = ['GATE', 'LAMP', 'TRAIN', 'HELLO', 'ZEBRA', 'PAPER', 'LIGHT', 'ROOM']
// One letter has three visible stages: key row, lookup, then result.
export function vigenereFrame(text, key, direction = 'encrypt', requested = 0) {
  const result = transformCipher(text, 'vigenere', key, direction)
  const letters = result.steps.map((step, position) => ({ ...step, position })).filter(s => s.shift !== null)
  const last = Math.max(0, letters.length * 3 - 1)
  const index = Math.max(0, Math.min(last, Math.trunc(requested) || 0))
  const phase = index % 3, letterIndex = Math.floor(index / 3), letter = letters[letterIndex]
  const plaintext = letter && (direction === 'decrypt' ? letter.output : letter.input)
  const output = result.steps.map((s, i) => s.shift === null || (letter && (i < letter.position || (i === letter.position && phase === 2))) ? s.output : '·').join('')
  return { ...result, output, letters, last, index, phase, letterIndex, letter,
    row: letter?.keyLetter ?? '',
    column: letter && (direction === 'decrypt' ? phase === 2 : phase >= 1) ? plaintext : '',
    cell: letter && (direction === 'decrypt' ? phase >= 1 : phase === 2) ? plaintext : '' }
}

const KEYS = ['KEY', 'CODE', 'SUN', 'MAP']
export function cipherQuestion(index = 0, method = 'caesar', direction = 'encrypt') {
  const i = Math.max(0, Math.trunc(index) || 0)
  const plain = WORDS[i % WORDS.length]
  const key = method === 'vigenere' ? KEYS[i % KEYS.length] : 1 + (i * 7 + 2) % 25
  const cipher = transformCipher(plain, method, key).output
  return { method, direction, key, source: direction === 'encrypt' ? plain : cipher, answer: direction === 'encrypt' ? cipher : plain }
}

export function transferComparison(rate = 4, processing = true) {
  const mbps = Number(rate)
  if (!Number.isFinite(mbps) || mbps <= 0) throw new RangeError('A positive link rate is required')
  const encode = processing ? 1 : 0, decode = processing ? 1 : 0
  const original = 8 * 8 / mbps, compressedTransfer = 2 * 8 / mbps
  return { rate: mbps, original, encode, decode, compressedTransfer,
    compressed: encode + compressedTransfer + decode,
    duration: Math.max(original, encode + compressedTransfer + decode) }
}

export const encryptionScenarios = {
  'file-choice': { acceptedPairs: [['lossless-encrypt', 'exact-private']], explanation: 'Link both needs to the two separate processes.', incompleteMessage: 'Choose a plan and a reason.', successMessage: 'Suitable plan and reason.', retryMessage: 'Check both exact data and privacy.' },
  'audio-choice': { acceptedPairs: [['lossy', 'delay-quality']], explanation: 'Explain the benefit and the cost.', incompleteMessage: 'Choose a method and a reason.', successMessage: 'Suitable choice and reason.', retryMessage: 'Use the stated purpose of this copy.' },
}
