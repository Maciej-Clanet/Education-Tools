import { readStorage, writeStorage } from './storage.js'
import { ALPHABET, transformCipher, cipherQuestion, vigenereFrame } from '../data/encryption-model.js'

const el = (tag, text = '', className = '') => { const n = document.createElement(tag); n.textContent = text; n.className = className; return n }
const text = (host, selector, value) => { host.querySelector(selector).textContent = value }
const upper = value => value.replace(/[a-z]/g, c => c.toUpperCase())
const legacySeed = method => {
  const saved = readStorage('lesson-encryption-lab-v2', null) ?? readStorage('lesson-encryption-cipher-tool', {})
  return saved && saved.mode === method ? saved : {}
}

function revealInside(scroll, cell, leftMargin = 0) {
  if (!cell || !scroll.clientWidth) return
  const box = scroll.getBoundingClientRect(), target = cell.getBoundingClientRect()
  if (target.left < box.left + leftMargin || target.right > box.right) scroll.scrollLeft += target.left - box.left - leftMargin - (scroll.clientWidth - leftMargin - target.width) / 2
}

// Both squares use the same row/column convention. Clicking never fills an answer.
function squareTool(host, onInspect) {
  const table = host.querySelector('[data-cipher-square]'), scroll = table.parentElement
  const rows = [...table.querySelectorAll('[data-square-row]')]
  const columns = [...table.querySelectorAll('[data-square-column]')]
  const cells = [...table.querySelectorAll('[data-square-cell]')]
  let row = '', column = '', cell = ''
  const show = (r = '', c = '', intersection = '') => {
    row = r; column = c; cell = intersection
    rows.forEach(n => n.classList.toggle('is-key-row', n.dataset.squareRow === row))
    columns.forEach(n => n.classList.toggle('is-plain-column', n.dataset.squareColumn === column))
    cells.forEach(n => {
      const selected = n.dataset.row === row && n.dataset.column === cell
      n.classList.toggle('is-intersection', selected); n.setAttribute('aria-pressed', String(selected))
    })
    table.querySelectorAll('[data-square-key]').forEach(n => n.setAttribute('aria-pressed', String(n.dataset.squareKey === row)))
    table.querySelectorAll('[data-square-plain]').forEach(n => n.setAttribute('aria-pressed', String(n.dataset.squarePlain === column)))
    revealInside(scroll, table.querySelector('.is-intersection') ?? table.querySelector('thead .is-plain-column'), 28)
  }
  const inspect = () => {
    show(row, column, row && column ? column : '')
    const output = row && column ? ALPHABET[(ALPHABET.indexOf(row) + ALPHABET.indexOf(column)) % 26] : ''
    onInspect({ row, column, output })
  }
  table.addEventListener('click', event => {
    const button = event.target.closest('button'); if (!button) return
    if (button.hasAttribute('data-square-key')) { row = button.dataset.squareKey; column = '' }
    else if (button.hasAttribute('data-square-plain')) column = button.dataset.squarePlain
    else { row = button.dataset.row; column = button.dataset.column }
    inspect()
  })
  // A single tab stop per group; arrow keys allow movement through the full square.
  table.addEventListener('keydown', event => {
    if (!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'].includes(event.key)) return
    const button = event.target.closest('button'); if (!button) return
    event.preventDefault(); event.stopPropagation()
    let group, index
    if (button.hasAttribute('data-square-key')) { group = [...table.querySelectorAll('[data-square-key]')]; index = group.indexOf(button) }
    else if (button.hasAttribute('data-square-plain')) { group = [...table.querySelectorAll('[data-square-plain]')]; index = group.indexOf(button) }
    else { group = cells; index = group.indexOf(button) }
    const step = group === cells && ['ArrowUp','ArrowDown'].includes(event.key) ? 26 : 1
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? group.length - 1 : Math.max(0, Math.min(group.length - 1, index + (['ArrowLeft','ArrowUp'].includes(event.key) ? -step : step)))
    group.forEach(n => { n.tabIndex = -1 }); group[next].tabIndex = 0; group[next].focus(); group[next].click()
  })
  table.addEventListener('click', event => {
    const button = event.target.closest('button'); if (!button) return
    const selector = button.hasAttribute('data-square-key') ? '[data-square-key]' : button.hasAttribute('data-square-plain') ? '[data-square-plain]' : '[data-square-cell]'
    table.querySelectorAll(selector).forEach(n => { n.tabIndex = n === button ? 0 : -1 })
  })
  new ResizeObserver(() => revealInside(scroll, table.querySelector('.is-intersection') ?? table.querySelector('thead .is-plain-column'), 28)).observe(scroll)
  return { show }
}

function initCaesar(root) {
  const host = root.querySelector('[data-caesar-demo]'), storeKey = 'lesson-caesar-demo-v1'
  const legacy = legacySeed('caesar'), saved = readStorage(storeKey, null) ?? { text: legacy.plain, shift: legacy.shift, direction: legacy.direction }
  const input = host.querySelector('[data-caesar-text]'), shift = host.querySelector('[data-caesar-key]'), direction = host.querySelector('[data-caesar-direction]')
  input.value = typeof saved.text === 'string' ? saved.text.slice(0,80) : 'MEET'
  shift.value = Number.isInteger(Number(saved.shift)) && saved.shift >= 1 && saved.shift <= 25 ? saved.shift : 3
  direction.value = saved.direction === 'decrypt' ? 'decrypt' : 'encrypt'
  let selected = 25
  const scroll = host.querySelector('.ec-map-scroll')
  const reveal = () => revealInside(scroll, scroll.querySelector('.is-active'), 105)
  function render(save = false) {
    const amount = Number(shift.value), result = transformCipher(input.value, 'caesar', amount, direction.value)
    text(host, '[data-caesar-key-value]', amount)
    host.querySelectorAll('[data-caesar-column]').forEach(cell => {
      const i = Number(cell.dataset.caesarColumn), active = i === selected
      cell.classList.toggle('is-active', active); cell.querySelector('button').setAttribute('aria-pressed', String(active))
      cell.querySelector('[data-caesar-result]').textContent = ALPHABET[(i + amount) % 26]
    })
    const from = ALPHABET[selected], to = ALPHABET[(selected + amount) % 26]
    text(host, '[data-caesar-explain]', `Encrypt: ${from} → ${to} (${amount} places forward). Decrypt: ${to} → ${from} (${amount} places back).`)
    text(host, '[data-caesar-input-label]', direction.value === 'encrypt' ? 'Plaintext' : 'Ciphertext')
    text(host, '[data-caesar-output-label]', direction.value === 'encrypt' ? 'Ciphertext' : 'Plaintext')
    text(host, '[data-caesar-word]', result.output || '…')
    reveal()
    if (save) writeStorage(storeKey, { text: input.value, shift: amount, direction: direction.value })
  }
  shift.addEventListener('input', () => render(true)); direction.addEventListener('change', () => render(true))
  input.addEventListener('input', () => { const i = ALPHABET.indexOf(upper(input.value).at(-1)); if (i >= 0) selected = direction.value === 'encrypt' ? i : (i - Number(shift.value) + 26) % 26; render(true) })
  host.querySelectorAll('[data-caesar-column] button').forEach(button => button.addEventListener('click', () => { selected = Number(button.parentElement.dataset.caesarColumn); render() }))
  host.querySelector('[data-caesar-controls]').hidden = false
  input.disabled = false; new ResizeObserver(reveal).observe(scroll); render()
}

function initVigenere(root) {
  const host = root.querySelector('[data-vigenere-demo]'), storeKey = 'lesson-vigenere-demo-v1'
  const legacy = legacySeed('vigenere'), saved = readStorage(storeKey, null) ?? { text:legacy.plain, keyword:legacy.key, direction:legacy.direction }
  const input = host.querySelector('[data-vig-text]'), key = host.querySelector('[data-vig-key]'), direction = host.querySelector('[data-vig-direction]')
  input.value = typeof saved.text === 'string' ? saved.text.slice(0,80) : 'MEET'
  key.value = typeof saved.keyword === 'string' ? saved.keyword.slice(0,12) : 'KEY'
  direction.value = saved.direction === 'decrypt' ? 'decrypt' : 'encrypt'
  let index = 0, frame, currentDirection = direction.value
  const square = squareTool(host, ({row,column,output}) => {
    text(host, '[data-vig-explain]', output ? `Square lookup: key ${row}, plaintext ${column} → ciphertext ${output}. Next step continues the message.` : `Key row ${row || '…'}. Select a letter inside the row, or a plaintext heading.`)
  })
  function render(rebuild = false) {
    frame = vigenereFrame(input.value, key.value, direction.value, index); index = frame.index
    host.dataset.vigStage = index
    const encrypt = direction.value === 'encrypt', { letter, phase } = frame
    text(host, '[data-vig-input-label]', encrypt ? 'Plaintext' : 'Ciphertext')
    text(host, '[data-vig-output-label]', encrypt ? 'Ciphertext so far' : 'Plaintext so far')
    key.setAttribute('aria-invalid', String(!frame.valid))
    if (rebuild) {
      const strip = host.querySelector('[data-vig-letters]'); strip.replaceChildren()
      frame.letters.forEach((s,i) => {
        const button = el('button', '', 'ec-trace-letter'); button.type = 'button'; button.dataset.vigPick = i
        button.setAttribute('aria-label', `Letter ${i+1}: ${s.input}, key ${s.keyLetter}`)
        button.append(el('b',s.input),el('span',s.keyLetter),el('strong','·'))
        button.addEventListener('click', () => { index=i*3;render() }); strip.append(button)
      })
    }
    host.querySelectorAll('[data-vig-pick]').forEach((button,i) => {
      button.setAttribute('aria-pressed', String(i === frame.letterIndex))
      button.querySelector('strong').textContent = i < frame.letterIndex || (i === frame.letterIndex && phase === 2) ? frame.letters[i].output : '·'
    })
    square.show(frame.row, frame.column, frame.cell)
    const plaintext = letter && (encrypt ? letter.input : letter.output)
    const messages = letter ? encrypt ? [
      `1 · Choose key row ${letter.keyLetter}.`,
      `2 · Follow plaintext column ${plaintext} down to row ${letter.keyLetter}.`,
      `3 · Read ${letter.output} where they meet. Write it in the result.`
    ] : [
      `1 · Choose key row ${letter.keyLetter}.`,
      `2 · Find ciphertext ${letter.input} inside row ${letter.keyLetter}.`,
      `3 · Read the column heading: ${letter.output}. Write it in the result.`
    ] : []
    text(host, '[data-vig-explain]', !frame.valid ? 'Enter a keyword using letters A–Z.' : !letter ? 'Enter a message with at least one letter A–Z.' : messages[phase])
    text(host, '[data-vig-progress]', letter ? `Letter ${frame.letterIndex+1} of ${frame.letters.length} · Step ${phase+1} of 3` : 'No letter selected')
    text(host, '[data-vig-output]', frame.output || '…')
    for (const [selector,disabled] of [['[data-vig-prev]',index === 0],['[data-vig-next]',!letter || index === frame.last],['[data-vig-reset]',index === 0]]) host.querySelector(selector).setAttribute('aria-disabled', String(disabled))
    revealInside(host.querySelector('.ec-trace-scroll'), host.querySelector('[data-vig-pick][aria-pressed=true]'))
  }
  function updateMessage() {
    index=0;render(true);writeStorage(storeKey,{text:input.value,keyword:key.value,direction:direction.value})
  }
  for (const control of [input,key]) control.addEventListener('input', updateMessage)
  direction.addEventListener('change', () => {
    if (direction.value !== currentDirection) {
      const converted = transformCipher(input.value, 'vigenere', key.value, currentDirection)
      if (!converted.valid) { direction.value=currentDirection;render(true);return }
      input.value=converted.output
      currentDirection=direction.value
    }
    updateMessage()
  })
  host.querySelector('[data-vig-next]').addEventListener('click', () => { if (index < frame.last) {index++;render()} })
  host.querySelector('[data-vig-prev]').addEventListener('click', () => { if(index>0){index--;render()} })
  host.querySelector('[data-vig-reset]').addEventListener('click', () => {index=0;render()})
  host.querySelector('[data-vig-controls]').hidden=false; host.querySelector('[data-vig-static]').hidden=true
  render(true)
}

function initChallenge(root) {
  const host = root.querySelector('[data-cipher-challenge]')
  const method = host.querySelector('[data-challenge-method]'), direction = host.querySelector('[data-challenge-direction]'), answer = host.querySelector('[data-challenge-answer]'), feedback = host.querySelector('[data-challenge-feedback]')
  const alphabet = [...host.querySelectorAll('[data-practice-cipher]')]
  let index=0, question
  const square = squareTool(host, ({row,column,output}) => text(host,'[data-practice-lookup]',output ? `Key ${row} · Plaintext ${column} · Ciphertext ${output}` : row ? `Key row ${row}. Find the ciphertext letter in this row.` : `Plaintext column ${column}. Select the key row.`))
  function clearFeedback() { feedback.textContent='';answer.classList.remove('is-correct','is-incorrect');answer.removeAttribute('aria-invalid') }
  function render() {
    question=cipherQuestion(index,method.value,direction.value)
    text(host,'[data-challenge-source]',question.source)
    text(host,'[data-challenge-key]',`${question.method==='caesar'?'Shift':'Keyword'}: ${question.key}`)
    text(host,'[data-challenge-instruction]',`${question.direction==='encrypt'?'Encrypt the plaintext':'Decrypt the ciphertext'} using ${question.method==='caesar'?'Caesar':'Vigenère'}.`)
    text(host,'.ec-work-instruction',`Use the shift to fill the cipher alphabet. ${question.direction==='decrypt'?'To decrypt, find each ciphertext letter in your bottom row. Read the letter above it.':'To encrypt, find each plaintext letter in the top row. Read your cipher letter below it.'}`)
    host.dataset.practiceMethod=method.value
    host.querySelector('[data-practice-caesar]').hidden=method.value!=='caesar'
    host.querySelector('[data-practice-vigenere]').hidden=method.value!=='vigenere'
    answer.value='';clearFeedback();square.show()
    text(host,'[data-practice-lookup]','Repeat the keyword. For each letter, select its key row on the left. Select a heading or cell to inspect it.')
    alphabet.forEach(input=>{input.value='';input.classList.remove('is-correct','is-incorrect');input.removeAttribute('aria-invalid')})
    text(host,'[data-alphabet-feedback]','')
  }
  alphabet.forEach(input=>input.addEventListener('input',()=>{
    input.value=upper(input.value).replace(/[^A-Z]/g,'').slice(-1)
    input.classList.remove('is-correct','is-incorrect');input.removeAttribute('aria-invalid');text(host,'[data-alphabet-feedback]','')
  }))
  host.querySelector('[data-check-alphabet]').addEventListener('click',()=>{
    let correct=0,entered=0
    alphabet.forEach((input,i)=>{
      const filled=!!input.value, matches=input.value===ALPHABET[(i+Number(question.key))%26]
      if(filled)entered++;if(matches)correct++
      input.classList.toggle('is-correct',matches);input.classList.toggle('is-incorrect',filled&&!matches)
      input.setAttribute('aria-invalid',String(filled&&!matches))
    })
    text(host,'[data-alphabet-feedback]',entered ? `${correct} of ${entered} entered letters are correct.${entered<26?' You can fill the other boxes too.':''}` : 'Enter letters in the cipher alphabet first.')
  })
  for(const control of [method,direction])control.addEventListener('change',render)
  host.querySelector('[data-challenge-next]').addEventListener('click',()=>{index++;render()})
  host.querySelector('[data-challenge-check]').addEventListener('click',()=>{
    if(!answer.value.trim()){feedback.textContent='Enter your answer first.';return}
    const correct=answer.value.trim().toUpperCase()===question.answer
    answer.classList.toggle('is-correct',correct);answer.classList.toggle('is-incorrect',!correct);answer.setAttribute('aria-invalid',String(!correct))
    feedback.textContent=correct?'Correct. The key and letter order match.':'Not yet. Check the direction, the key and the alphabet wrap.'
  })
  answer.addEventListener('input',clearFeedback)
  host.querySelector('[data-challenge-controls]').hidden=false;render()
}

export function initCipherTools(root=document) { initCaesar(root);initVigenere(root);initChallenge(root) }
