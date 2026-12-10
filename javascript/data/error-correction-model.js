const clamp = (n, max) => Math.max(0, Math.min(max, Number(n) || 0))

// A small teaching exchange, not a simulation of a specific network protocol.
export function arqFrame(kind = 'retry', requested = 0) {
  const time = clamp(requested, 8), lost = kind === 'timeout'
  const stage = Math.min(4, Math.floor(time / 2)), progress = (time % 2) / 2
  const reply = stage === 1 && !lost || stage === 3
  const visible = stage < 4 && !(lost && (stage === 1 || stage === 0 && progress >= .5))
  const accepted = time >= 6, acknowledged = time >= 8
  const failed = !lost && time >= 2 && !accepted
  const labels = lost ? [
    'The block is lost on the way. The sender keeps its original copy.',
    'No ACK has arrived. The sender waits until its timer runs out.',
    'Timeout at the sender. It sends the original block again.',
    'The new copy passes the check. The receiver sends ACK 7.',
    'ACK 7 reaches the sender. This exchange is complete.'
  ] : [
    'The sender sends block 7. One bit changes on the way.',
    'The check fails. The receiver sends NAK 7 to request another copy.',
    'NAK 7 reaches the sender. It sends its original block again.',
    'The new copy passes the check. The receiver sends ACK 7.',
    'ACK 7 reaches the sender. This exchange is complete.'
  ]
  return { time, stage, progress, accepted, acknowledged, failed,
    receiver: accepted ? '1010' : failed ? '1000' : '— — — —',
    receiverStatus: accepted ? 'Check passes · keep this copy' : failed ? 'Check fails · reject this copy' : 'Waiting for block 7',
    senderStatus: acknowledged ? 'ACK 7 received' : stage >= 2 ? 'Original sent again' : 'Keep original · wait for reply',
    sent: time >= 4 ? 2 : 1, label: labels[stage],
    fault: time >= 1 && time < 4 ? (lost ? '× Block lost' : '1 bit changed') : '',
    token: { visible, x: reply ? 750 - 400 * progress : 350 + 400 * progress,
      y: reply ? 215 : 105, reply, corrupt: !lost && stage === 0 && progress >= .5,
      label: stage === 1 ? 'NAK 7' : stage === 3 ? 'ACK 7' : 'Block 7',
      bits: !lost && stage === 0 && progress >= .5 ? '1000' : '1010' },
    timer: { remaining: Math.max(0, 4 - time), expired: time >= 4, fraction: Math.max(0,1-time/4) } }
}

export function decodeTriple(bits) {
  if (!Array.isArray(bits) || bits.length !== 3 || bits.some(bit => bit !== 0 && bit !== 1)) throw new TypeError('Use three binary bits')
  const ones = bits.reduce((sum, bit) => sum + bit, 0)
  return { value: ones >= 2 ? 1 : 0, ones, zeros: 3 - ones }
}

export const correctionScenarios = {
  'file-choice': {
    acceptedPairs: [['arq','wait-reply']], incompleteMessage:'Choose a method and a reason.',
    successMessage:'Suitable choice.', retryMessage:'Use the need for a complete file and the available reply path.',
    explanation:''
  },
  'broadcast-choice': {
    acceptedPairs: [['fec','no-return']], incompleteMessage:'Choose a method and a reason.',
    successMessage:'Suitable choice.', retryMessage:'Check whether these headsets can request another copy.',
    explanation:''
  }
}
