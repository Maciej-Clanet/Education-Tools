// Use an isolated test browser; see docs/testing.md. Seeds only that profile.
import assert from 'node:assert/strict'
import { readFileSync, existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { createBrowserSession } from './helpers/browser-session.mjs'
import { cipherQuestion, transformCipher, transferComparison, encryptionScenarios, vigenereFrame } from '../javascript/data/encryption-model.js'

const slug = 'encryption-and-data-compression', path = `/pages/topics/${slug}.html`
const html = readFileSync(path.slice(1), 'utf8')
const links = [...html.matchAll(/(?:href|src)="([^"#?]+)(?:[?#][^"]*)?"/g)].map(m => m[1]).filter(x => !/^https?:/.test(x))
assert.deepEqual(links.filter(x => !existsSync(resolve(dirname(path.slice(1)), x))), [])
process.env.FLEXBOX_SCREENSHOTS ||= '.raid-checks/encryption'
const s = await createBrowserSession({ lessonPath: path, readyExpression: 'document.body.dataset.encryptionReady === "true"' })
const key = name => `education-tools:lesson-${name}`
const old = {
  [key('encryption-lab-v2')]: { mode:'vigenere', plain:'WICD', shift:3, key:'KEY', direction:'decrypt' },
  [key('encryption-cipher-tool')]: { mode: 'vigenere', plain: 'OLD MESSAGE 4', shift: 5, key: 'CODE' },
  [key('vigenere-square-tool')]: { mode: 'decode', step: 2 },
  [key('encryption-compression-tool')]: { fileType: 'image', tolerance: 'medium' },
}
const quiz = { answers: { q1:'c',q2:'a',q3:'b',q4:'c',q5:'a' }, lastScore:5, bestScore:5 }
const drafts = { 'question-1':'Saved key answer', 'question-2':'Saved compression answer', retired:'Keep this old draft' }
const slides = [], report = [], failures = []
const frame = () => s.ev('new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))')
const click = async selector => { await s.click(selector); await frame() }
const current = async () => Number((await s.text('[data-role=slide-status]')).match(/Slide (\d+)/)[1])
const goto = async id => { const n = slides.indexOf(id)+1; assert.ok(n>0,id); while(await current()!==n) await click(`[data-action=${await current()<n?'next-slide':'prev-slide'}]`) }
const fit = async label => {
  const b = await s.ev(`(()=>{const e=document.getElementById(location.hash.slice(1));return {id:e.id,w:e.clientWidth,sw:e.scrollWidth,h:e.clientHeight,sh:e.scrollHeight}})()`)
  report.push({label,...b})
  if (b.sw>b.w+2 || (!b.id.startsWith('exam-practice') && b.id!=='quiz' && b.sh>b.h+2)) failures.push({label,...b})
  await s.screenshot(label); return b.id
}
const value = selector => s.ev(`document.querySelector(${JSON.stringify(selector)}).value`)
const storage = name => s.ev(`JSON.parse(localStorage.getItem(${JSON.stringify(name)}))`)
const keyboard = async selector => {
  await s.ev(`document.querySelector(${JSON.stringify(selector)}).focus()`)
  for(const type of ['keyDown','keyUp']) await s.send('Input.dispatchKeyEvent',{type,key:' ',code:'Space',windowsVirtualKeyCode:32})
  await frame()
}
try {
  await s.send('Runtime.enable'); await s.send('Log.enable'); await s.send('Page.enable'); await s.send('Page.bringToFront')
  await s.send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]})
  await s.send('Emulation.setDeviceMetricsOverride',{width:1366,height:768,deviceScaleFactor:1,mobile:false})
  await s.load()
  await s.ev(`localStorage.removeItem('education-tools:${slug}-teacher-mode');localStorage.removeItem('${key('caesar-demo-v1')}');localStorage.removeItem('${key('vigenere-demo-v1')}')`)
  for(const [k,v] of Object.entries({...old,[key(`${slug}-quiz`)]:quiz,[key(`${slug}-exam-practice`)]:drafts})) await s.ev(`localStorage.setItem(${JSON.stringify(k)},${JSON.stringify(JSON.stringify(v))})`)
  await s.load()
  assert.equal(await s.ev('document.querySelectorAll("[data-question] input:checked").length'),5)
  assert.equal(await value('[data-exam-response=question-1]'),drafts['question-1'])
  assert.equal(await value('[data-vig-text]'),'WICD')
  assert.equal(await value('[data-vig-key]'),'KEY')
  assert.equal(await value('[data-vig-direction]'),'decrypt')
  assert.equal(await storage(key('vigenere-demo-v1')),null)
  assert.equal(await s.ev('document.querySelectorAll("[data-cipher-square] tbody tr").length'),52)
  assert.equal(await s.ev('document.querySelectorAll("#cipher-lab[data-lesson-section]").length'),0)
  const audit = await s.ev(`(()=>{const ids=[...document.querySelectorAll('[id]')].map(e=>e.id);return {duplicates:ids.filter((id,i)=>ids.indexOf(id)!==i),missing:[...document.querySelectorAll('[data-section-link]')].filter(a=>!document.querySelector(a.hash)).map(a=>a.hash)}})()`)
  assert.deepEqual(audit,{duplicates:[],missing:[]})
  for(const id of ['overview','ciphers','vigenere-square','system-encryption','compression','mistakes','quiz','exam-practice']) assert.equal(await s.ev(`!!document.getElementById('${id}')`),true)
  await click('[data-action=toggle-teacher-mode]')
  const count = Number((await s.text('[data-role=slide-status]')).match(/of (\d+)/)[1])
  for(const [width,height] of [[1366,768],[1920,1080]]) {
    await s.send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:false})
    while(await current()>1) await click('[data-action=prev-slide]')
    for(let i=1;i<=count;i++) {const id=await fit(`slide-${i}-${width}`);if(width===1366)slides.push(id);if(i<count)await click('[data-action=next-slide]')}
  }
  await s.send('Emulation.setDeviceMetricsOverride',{width:1366,height:768,deviceScaleFactor:1,mobile:false})
  await goto('caesar')
  assert.match(await s.text('[data-caesar-explain]'),/Z.*C/)
  await s.input('[data-caesar-text]','ZOO 4!','input')
  assert.equal(await s.text('[data-caesar-word]'),'CRR 4!')
  await s.input('[data-caesar-key]',25,'input');assert.match(await s.text('[data-caesar-explain]'),/Z.*Y/)
  await keyboard('[data-caesar-column="0"] button');assert.match(await s.text('[data-caesar-explain]'),/A.*Z/)
  await s.input('[data-caesar-key]',3,'input');await s.input('[data-caesar-direction]','decrypt');await s.input('[data-caesar-text]','PHHW','input')
  assert.equal(await s.text('[data-caesar-word]'),'MEET')
  assert.equal(await s.ev('location.hash'),'#caesar')
  await fit('caesar-editable')
  await goto('vigenere-square')
  for(const direction of ['encrypt','decrypt']) {
    const source=direction==='encrypt'?'MEET':'WICD'
    await s.input('[data-vig-direction]',direction)
    assert.equal(await value('[data-vig-text]'),source,'Direction switch converts the complete message')
    for(let i=0;i<12;i++) {
      const expected=vigenereFrame(source,'KEY',direction,i)
      assert.equal(await s.text('[data-vig-output]'),expected.output)
      assert.equal(await s.ev('document.querySelector("[data-vigenere-demo]").dataset.vigStage'),String(i))
      assert.equal(await s.ev('document.querySelector("#vigenere-square .is-key-row").dataset.squareRow'),expected.row)
      assert.equal(await s.ev('document.querySelectorAll("#vigenere-square .is-intersection").length'),expected.cell?1:0)
      assert.equal(await s.ev('document.querySelectorAll("#vigenere-square thead .is-plain-column").length'),expected.column?1:0)
      assert.equal(await s.ev('location.hash'),'#vigenere-square')
      if(i<3)await fit(`vigenere-${direction}-${i}`)
      await keyboard('[data-vig-next]')
    }
  }
  await keyboard('[data-vig-prev]');assert.equal(await s.text('[data-vig-output]'),'MEE·')
  await keyboard('[data-vig-reset]');assert.equal(await s.text('[data-vig-output]'),'····')
  await keyboard('[data-vig-pick="1"]');assert.equal(await s.ev('document.querySelector("[data-vigenere-demo]").dataset.vigStage'),'3')
  await keyboard('#vigenere-square [data-square-key="A"]');await keyboard('#vigenere-square [data-square-plain="Z"]')
  assert.match(await s.text('[data-vig-explain]'),/key A, plaintext Z.*ciphertext Z/)
  await keyboard('[data-vig-next]');assert.match(await s.text('[data-vig-explain]'),/Find ciphertext I/)
  await s.input('[data-vig-key]','','input');assert.match(await s.text('[data-vig-explain]'),/Enter a keyword/)
  await s.input('[data-vig-direction]','encrypt')
  assert.equal(await value('[data-vig-direction]'),'decrypt','Invalid keyword leaves direction and message intact')
  assert.equal(await value('[data-vig-text]'),'WICD')
  await s.input('[data-vig-key]','KEY','input')
  await s.input('[data-vig-direction]','encrypt')
  await s.input('[data-vig-text]','Attack at dawn 4!','input');await s.input('[data-vig-key]','LEMON','input')
  await keyboard('[data-vig-next]')
  await s.input('[data-vig-direction]','decrypt')
  assert.equal(await value('[data-vig-text]'),'LXFOPV EF RNHR 4!')
  assert.equal(await s.ev('document.querySelector("[data-vigenere-demo]").dataset.vigStage'),'0')
  await s.load()
  assert.equal(await value('[data-vig-text]'),'LXFOPV EF RNHR 4!')
  assert.equal(await value('[data-vig-direction]'),'decrypt')
  await s.input('[data-vig-direction]','encrypt');assert.equal(await value('[data-vig-text]'),'ATTACK AT DAWN 4!')
  await s.input('[data-vig-text]','MEET','input');await s.input('[data-vig-key]','KEY','input');await s.input('[data-vig-direction]','decrypt')
  await goto('cipher-practice')
  await click('[data-challenge-check]');assert.match(await s.text('[data-challenge-feedback]'),/Enter your answer/)
  await click('[data-check-alphabet]');assert.match(await s.text('[data-alphabet-feedback]'),/Enter letters/)
  await s.input('[data-practice-cipher="0"]','A','input');await click('[data-check-alphabet]')
  assert.equal(await s.ev('document.querySelector("[data-practice-cipher]").getAttribute("aria-invalid")'),'true')
  for(let i=0;i<26;i++)await s.input(`[data-practice-cipher="${i}"]`,String.fromCharCode(65+(i+3)%26),'input')
  await click('[data-check-alphabet]');assert.match(await s.text('[data-alphabet-feedback]'),/26 of 26/)
  assert.equal(await value('[data-challenge-answer]'),'')
  await fit('practice-caesar-alphabet')
  for(const method of ['caesar','vigenere']) for(const direction of ['encrypt','decrypt']) {
    await s.input('[data-challenge-method]',method);await s.input('[data-challenge-direction]',direction)
    if(method==='vigenere'){
      await keyboard('#cipher-practice [data-square-key="K"]')
      await keyboard('#cipher-practice [data-square-cell][data-row="K"][data-column="M"]')
      assert.match(await s.text('[data-practice-lookup]'),/Key K.*Plaintext M.*Ciphertext W/)
      assert.equal(await value('[data-challenge-answer]'),'')
    }
    await s.input('[data-challenge-answer]','WRONG','input');await keyboard('[data-challenge-check]')
    assert.match(await s.text('[data-challenge-feedback]'),/Not yet/)
    const q=cipherQuestion(0,method,direction)
    await s.input('[data-challenge-answer]',q.answer.toLowerCase(),'input');await click('[data-challenge-check]')
    assert.match(await s.text('[data-challenge-feedback]'),/Correct/)
    assert.equal(await s.ev('document.querySelector("[data-challenge-answer]").classList.contains("is-correct")'),true)
    await fit(`practice-${method}-${direction}`)
  }
  await click('[data-challenge-next]');assert.equal(await value('[data-challenge-answer]'),'');assert.equal(await s.text('[data-challenge-source]'),cipherQuestion(1,'vigenere','decrypt').source)
  assert.equal(await s.ev('document.querySelectorAll("#cipher-practice .is-intersection").length'),0)
  await goto('public-key')
  for(let i=0;i<3;i++) {
    assert.match(await s.text('[data-walkthrough-status]'),new RegExp(`Step ${i+1} of 3`))
    assert.equal(await s.ev('document.querySelectorAll("[data-walkthrough-step]:not([hidden]) .ec-key--private").length'),1)
    await fit(`public-key-${i+1}`);await keyboard('[data-walkthrough-next]')
  }
  await goto('transfer-time')
  for(const rate of [2,4,16,64]) for(const processing of [true,false]) {
    await s.input('[data-transfer-rate]',rate)
    await s.ev(`(()=>{const e=document.querySelector('[data-transfer-processing]');e.checked=${processing};e.dispatchEvent(new Event('change',{bubbles:true}))})()`)
    const model=transferComparison(rate,processing)
    assert.equal(Number(await s.ev('document.querySelector("[data-transfer-time]").max')),model.duration)
    assert.match(await s.ev('document.querySelector(".ec-timeline").getAttribute("aria-label")'),new RegExp(`At ${rate} Mbps`))
    await s.input('[data-transfer-time]',model.compressed,'input')
    assert.match(await s.text('[data-transfer-status]'),/compressed route is complete/)
    assert.match(await s.text('[data-transfer-verdict]'),model.compressed<model.original?/Compression finishes sooner/:/original finishes sooner/)
    await fit(`transfer-${rate}-${processing}`)
  }
  await click('[data-transfer-reset]');await keyboard('[data-transfer-play]')
  await s.waitFor('Number(document.querySelector("[data-compression-transfer]").dataset.transferElapsed)>0')
  await keyboard('[data-transfer-play]');assert.equal(await s.ev('document.querySelector("[data-compression-transfer]").dataset.transferPlaying'),'false')
  await keyboard('[data-transfer-play]');await click('[data-action=next-slide]')
  await s.waitFor('document.querySelector("[data-compression-transfer]").dataset.transferPlaying==="false"')
  await goto('transfer-time');await s.input('[data-transfer-time]',.99,'input');await keyboard('[data-transfer-play]')
  await s.waitFor('document.querySelector("[data-compression-transfer]").dataset.transferPlaying==="false"')
  assert.equal(await s.text('[data-transfer-play]'),'Replay')
  for(const [id,config] of Object.entries(encryptionScenarios)) {
    await goto(id);const root=`#${id}`
    await click(`${root} [data-check-pair]`);assert.equal(await s.text(`${root} [data-pair-feedback]`),config.incompleteMessage)
    const [plan,reason]=config.acceptedPairs[0]
    await s.input(`${root} [data-choice=type]`,plan)
    const wrong=await s.ev(`[...document.querySelector('${root} [data-choice=reason]').options].find(o=>o.value&&o.value!=='${reason}').value`)
    await s.input(`${root} [data-choice=reason]`,wrong);await click(`${root} [data-check-pair]`)
    assert.ok(!(await s.text(`${root} [data-pair-feedback]`)).startsWith('Suitable'))
    await s.input(`${root} [data-choice=reason]`,reason);await click(`${root} [data-check-pair]`)
    assert.match(await s.text(`${root} [data-pair-feedback]`),/Suitable/)
    await s.input(`${root} textarea`,'My reason for '+id,'input');await fit(`${id}-answered`)
    await click(`${root} [data-reset-pair]`);assert.equal(await value(`${root} textarea`),'My reason for '+id)
  }
  await click('[data-action=exit-teacher-mode]');await s.load()
  assert.equal(await value('[data-vig-text]'),'WICD');assert.equal(await value('[data-vig-direction]'),'decrypt');assert.equal(await s.text('[data-caesar-word]'),'MEET')
  for(const id of Object.keys(encryptionScenarios))assert.equal(await value(`#${id} textarea`),'My reason for '+id)
  assert.equal(await value('[data-exam-response=question-2]'),drafts['question-2'])
  assert.equal((await storage(key(`${slug}-exam-practice`))).retired,drafts.retired)
  assert.equal((await storage(key(`${slug}-quiz`))).bestScore,5)
  for(const [k,v] of Object.entries(old))assert.deepEqual(await storage(k),v)
  for(const width of [390,320]) {
    await s.send('Emulation.setDeviceMetricsOverride',{width,height:844,deviceScaleFactor:1,mobile:true})
    assert.equal(await s.ev('innerWidth'),width,`No mobile viewport expansion at ${width}`)
    assert.ok(await s.ev('document.documentElement.scrollWidth<=innerWidth+1'),`Mobile fits ${width}`)
    for(const id of ['overview','caesar','vigenere-square','cipher-practice','public-key','transfer-time','file-choice']) {
      await s.ev(`document.getElementById('${id}').scrollIntoView()`);await frame();await s.screenshot(`${id}-${width}`)
    }
  }
  await s.ev('document.querySelector("[data-vig-pick=\\"1\\"]").scrollIntoView({block:"center"})');await frame()
  const pt=await s.ev('(()=>{const r=document.querySelector("[data-vig-pick=\\"1\\"]").getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2}})()')
  await s.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[pt]});await s.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
  await s.waitFor('document.querySelector("[data-vig-pick=\\"1\\"]").getAttribute("aria-pressed")==="true"')
  await s.send('Emulation.setEmulatedMedia',{media:'print'})
  assert.equal(await s.ev('[...document.querySelectorAll("[data-walkthrough-step]")].every(e=>getComputedStyle(e).display!=="none")'),true)
  assert.equal(await s.ev('getComputedStyle(document.querySelector("[data-challenge-controls]")).display!=="none"'),true)
  await s.send('Emulation.setEmulatedMedia',{media:''})
  await s.send('Emulation.setScriptExecutionDisabled',{value:true});await s.send('Page.reload');await new Promise(r=>setTimeout(r,600))
  assert.equal(await s.ev('document.querySelectorAll("[data-walkthrough-step][hidden]").length'),0)
  assert.equal(await s.ev('[...document.querySelectorAll("[data-caesar-controls],[data-vig-controls],[data-challenge-controls],[data-transfer-controls],[data-walkthrough-controls]")].every(e=>e.hidden)'),true)
  assert.match(await s.text('[data-transfer-calculation]'),/16 s/)
  await s.send('Emulation.setScriptExecutionDisabled',{value:false})
  assert.deepEqual(s.errors.filter(e=>!e.includes('/favicon.ico')),[])
} finally {
  mkdirSync(process.env.FLEXBOX_SCREENSHOTS,{recursive:true})
  writeFileSync(`${process.env.FLEXBOX_SCREENSHOTS}/report.json`,JSON.stringify({report,failures,errors:s.errors},null,2))
  await s.close()
}
assert.deepEqual(failures,[],'Teaching slides fit')
console.log('PASS: slides, ciphers, keys, transfer timings, scenarios, saved work, keyboard/touch, reduced motion, mobile and static/print views.')
