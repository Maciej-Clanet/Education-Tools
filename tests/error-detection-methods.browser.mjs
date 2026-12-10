// Isolated local profile only. Setup and origin overrides: docs/testing.md.
import assert from 'node:assert/strict'
import { mkdirSync, writeFileSync } from 'node:fs'
import { createBrowserSession } from './helpers/browser-session.mjs'
const lessonPath = '/pages/topics/error-detection-methods.html?context=btec-level-3-unit-2'
const readyExpression = 'document.querySelector("[data-parity-preset]") && !document.querySelector("[data-parity-preset]").parentElement.hidden && document.querySelector("[data-role=lesson-sequence]").children.length'
const s = await createBrowserSession({ lessonPath, readyExpression })
const frame = () => s.ev('new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))')
const store = key => s.ev(`JSON.parse(localStorage.getItem('education-tools:${key}'))`)
const report = [], failures = []
const key = async (key, code, windowsVirtualKeyCode) => {
  await s.send('Input.dispatchKeyEvent', {type:'keyDown',key,code,windowsVirtualKeyCode,text:key==='Enter'?'\r':key===' '?' ':undefined})
  await s.send('Input.dispatchKeyEvent', {type:'keyUp',key,code,windowsVirtualKeyCode})
}
try {
  await s.send('Page.enable'); await s.send('Runtime.enable'); await s.send('Log.enable')
  await s.send('Emulation.setDeviceMetricsOverride', {width:1366,height:768,deviceScaleFactor:1,mobile:false})
  await s.send('Emulation.setEmulatedMedia', {features:[{name:'prefers-reduced-motion',value:'reduce'}]})
  await s.load()
  await s.ev(`localStorage.clear();
    localStorage.setItem('education-tools:lesson-error-detection-methods-quiz',JSON.stringify({answers:{q1:'a'},lastScore:5}));
    localStorage.setItem('education-tools:lesson-error-detection-methods-exam-practice',JSON.stringify({'question-1':'Keep my parity answer.','question-2':'Keep the retired comparison.'}));
    localStorage.setItem('education-tools:lesson-error-detection-parity-lab',JSON.stringify({mode:'odd',bits:[0,0,0,0,0,0,0]}));
    localStorage.setItem('education-tools:lesson-error-detection-checksum-lab',JSON.stringify({message:'OLD'}));`)
  await s.load()
  assert.equal(await s.ev('document.querySelectorAll(".quiz-question input:checked").length'), 0)
  assert.equal(await s.ev('document.querySelector("[data-exam-response=question-1]").value'), 'Keep my parity answer.')
  assert.equal(await s.ev('document.querySelector("[data-exam-response=crc-repetition-noisy-link]").value'), '')
  assert.deepEqual(await s.ev(`(() => {const ids=[...document.querySelectorAll('[id]')].map(e=>e.id);return ids.filter((id,i)=>ids.indexOf(id)!==i)})()`), [])
  assert.deepEqual(await s.ev(`[...document.querySelectorAll('a[href^="#"]')].map(e=>e.hash.slice(1)).filter(id=>id&&!document.getElementById(id))`), [])

  await s.click('[data-parity-preset=one]')
  assert.match(await s.text('[data-parity-status]'), /3 ones.*1 changed bit.*Error detected/)
  await s.click('[data-parity-preset=two]')
  assert.match(await s.text('[data-parity-status]'), /2 ones.*2 changed bits.*No error detected, although/)
  await s.click('[data-parity-preset=reset]')
  const parityBit = '[data-parity-lab] button[data-bit-index="7"]'
  await s.ev(`document.querySelector('${parityBit}').focus()`)
  await key('Enter','Enter',13)
  assert.equal(await s.ev(`document.activeElement.matches('${parityBit}')`), true)
  assert.match(await s.text('[data-parity-status]'), /5 ones.*Error detected/)
  await key(' ','Space',32)
  assert.equal(await s.ev(`document.querySelector('${parityBit}').getAttribute('aria-pressed')`), 'false')

  await s.click('[data-checksum-preset=one]')
  assert.match(await s.text('[data-checksum-status]'), /15 ≠ 14.*Error detected/)
  await s.click('[data-checksum-preset=cancel]')
  assert.match(await s.text('[data-checksum-status]'), /14 = 14.*although the data changed/)
  for(const value of ['', '-1','256','1.5']) {
    await s.input('[data-checksum-byte="0"]', value, 'input')
    assert.equal(await s.ev('document.querySelector("[data-checksum-byte]").getAttribute("aria-invalid")'),'true')
    assert.match(await s.text('[data-checksum-status]'), /Enter three valid bytes/)
  }
  await s.click('[data-checksum-preset=reset]')
  for(let i=0;i<3;i++)await s.input(`[data-checksum-byte="${i}"]`,255,'input')
  assert.match(await s.text('[data-checksum-calculation]'), /765 → remainder 253/)
  await s.click('[data-checksum-preset=reset]')

  await s.click('[data-repetition-preset=one]')
  assert.match(await s.text('[data-repetition-status]'), /copies differ.*cannot tell which copy/)
  await s.click('[data-repetition-preset=both]')
  assert.match(await s.text('[data-repetition-status]'), /same changed bit.*no error is detected/)
  await s.click('[data-repetition-preset=reset]')
  assert.match(await s.text('[data-repetition-status]'), /unchanged/)
  assert.deepEqual(await s.ev('[...document.querySelectorAll("[data-repetition-lab] .ed-bits")].map(e=>e.getAttribute("aria-label"))'), ['10110010','10110010'])

  await s.click('[data-crc-preset=burst]')
  assert.match(await s.text('[data-crc-parity-result]'), /error missed/)
  assert.match(await s.text('[data-crc-result]'), /error detected/)
  assert.match(await s.text('[data-crc-value]'), /110.*101/)
  await s.click('[data-crc-preset=reset]')
  for(const index of [4,6,7])await s.click(`[data-crc-lab] button[data-bit-index="${index}"]`)
  assert.match(await s.text('[data-crc-result]'), /error missed/)
  assert.match(await s.text('[data-crc-parity-result]'), /error detected/)

  await s.input('[data-exam-response=parity-even-1100101]', '0', 'input')
  await s.input('[data-exam-response=checksum-72-94-95]', '5', 'input')
  await s.input('[data-exam-response=crc-repetition-noisy-link]', 'CRC adds fewer bits for large blocks.', 'input')
  await s.load()
  assert.equal(await s.ev('document.querySelector("[data-exam-response=parity-even-1100101]").value'), '0')
  assert.equal(await s.ev('document.querySelector("[data-exam-response=checksum-72-94-95]").value'), '5')
  assert.equal((await store('lesson-error-detection-methods-exam-practice'))['question-2'], 'Keep the retired comparison.')
  assert.equal((await store('lesson-error-detection-parity-lab')).mode, 'odd')
  assert.equal((await store('lesson-error-detection-checksum-lab')).message, 'OLD')
  assert.match(await s.text('[data-parity-status]'), /0 changed bits/)
  assert.match(await s.text('[data-crc-note]'), /0 changed bits/)
  await s.ev(`document.querySelectorAll('.quiz-question').forEach(q=>q.querySelector('input[value="'+q.dataset.answer+'"]').click())`)
  await s.click('#lesson-quiz button[type=submit]')
  assert.match(await s.text('[data-role=quiz-result]'), /8\s*\/\s*8|8 out of 8/)
  assert.equal((await store('lesson-progress:v1'))['error-detection-methods'].quizVersion,2)
  await s.load()
  assert.equal(await s.ev('document.querySelectorAll(".quiz-question input:checked").length'), 8)
  await s.load('/pages/units/btec-level-3-unit-2.html', 'document.querySelector("[data-role=lesson-progress]")')
  assert.match(await s.ev('document.querySelector("a[href*=error-detection-methods]").closest("li").textContent'), /Error detection/)
  assert.match(await s.ev('document.querySelector("a[href*=error-detection-methods]").closest("li").querySelector("[data-role=lesson-progress]").getAttribute("aria-label")'), /8.*8|complete/i)
  await s.load()
  await s.click('[data-action=reset-quiz]')
  await s.load()
  assert.equal(await s.ev('document.querySelectorAll(".quiz-question input:checked").length'), 0)
  assert.equal((await store('lesson-error-detection-methods-exam-practice'))['parity-even-1100101'], '0')
  assert.equal((await store('lesson-error-detection-methods-quiz')).lastScore, 5)

  await s.click('[data-action=toggle-teacher-mode]')
  const total=Number((await s.text('[data-role=slide-status]')).match(/of (\d+)/)[1])
  for(const [width,height] of [[1366,768],[1920,1080]]) {
    await s.send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:false})
    for(let i=1;i<total;i++)await s.click('[data-action=prev-slide]')
    for(let i=1;i<=total;i++) {
      await frame()
      const box=await s.ev(`(() => {const e=document.getElementById(location.hash.slice(1));return {id:e.id,w:e.clientWidth,sw:e.scrollWidth,h:e.clientHeight,sh:e.scrollHeight}})()`)
      report.push({width,height,index:i,...box})
      if(i===1)assert.equal(box.id,'overview--opener')
      assert.equal(await s.ev(`document.getElementById('${box.id}').querySelectorAll('h2:not(.teacher-slide-chunk-hidden)').length`),1,'Each slide has one main heading')
      if(box.sw>box.w+2)failures.push(`${width} slide ${i} ${box.id}: horizontal ${box.sw}/${box.w}`)
      if(!['quiz','exam-practice'].includes(box.id)&&box.sh>box.h+2)failures.push(`${width} slide ${i} ${box.id}: vertical ${box.sh}/${box.h}`)
      if(width===1366)await s.screenshot(`detection-${String(i).padStart(2,'0')}`)
      for(const [id,preset] of [['parity-lab','[data-parity-preset=two]'],['checksum-lab','[data-checksum-preset=cancel]'],['repetition','[data-repetition-preset=both]'],['crc-lab','[data-crc-preset=burst]']]) {
        if(box.id!==id)continue
        await s.click(preset); await frame()
        assert.equal(await s.ev('location.hash'),`#${id}`,'Tool use must not advance slides')
        if(await s.ev(`document.getElementById('${id}').scrollHeight>document.getElementById('${id}').clientHeight+2`))failures.push(`${width} ${id}: feedback overflows`)
        if(width===1366)await s.screenshot(`detection-${id}-changed`)
      }
      if(box.id==='parity-lab'&&width===1366) {
        const target='[data-parity-lab] button[data-bit-index="0"]'
        const point=await s.ev(`(() => {const r=document.querySelector('${target}').getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}})()`)
        await s.send('Emulation.setTouchEmulationEnabled',{enabled:true})
        await s.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[point]})
        await s.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
        await s.waitFor(`document.querySelector('${target}').getAttribute('aria-pressed')==='true'`)
        assert.equal(await s.ev('location.hash'),'#parity-lab')
        await s.send('Emulation.setTouchEmulationEnabled',{enabled:false})
      }
      if(i<total)await s.click('[data-action=next-slide]')
    }
  }
  await s.click('[data-action=exit-teacher-mode]')
  for(const width of [390,320]) {
    await s.send('Emulation.setDeviceMetricsOverride',{width,height:844,deviceScaleFactor:1,mobile:true})
    await frame()
    if(await s.ev('document.documentElement.scrollWidth>innerWidth+1'))failures.push(`${width}: student horizontal overflow`)
    for(const id of ['overview','parity-lab','checksum-lab','crc-lab','compare']) {
      await s.ev(`document.getElementById('${id}').scrollIntoView()`)
      await frame(); await s.screenshot(`detection-mobile-${width}-${id}`)
    }
  }
  await s.send('Emulation.setScriptExecutionDisabled',{value:true})
  await s.send('Page.navigate',{url:s.origin+lessonPath})
  await s.waitFor('document.readyState === "complete" && document.querySelector("#crc-lab noscript")')
  assert.match(await s.ev('document.querySelector("#crc-lab noscript").textContent'), /10000010/)
  assert.equal(await s.ev('document.querySelectorAll("template[data-teacher-opener]").length'),1)
  assert.equal(await s.ev('getComputedStyle(document.querySelector("[data-demo-controls]")).display'),'none')
  assert.ok(await s.ev('document.querySelector("#checksums").textContent.includes("270")'))
  await s.send('Emulation.setScriptExecutionDisabled',{value:false})
  assert.deepEqual(s.errors.filter(error => !error.endsWith("/favicon.ico)")),[])
  if(process.env.FLEXBOX_SCREENSHOTS) {
    mkdirSync(process.env.FLEXBOX_SCREENSHOTS,{recursive:true})
    writeFileSync(`${process.env.FLEXBOX_SCREENSHOTS}/layout.json`,JSON.stringify({report,failures},null,2))
  }
  assert.deepEqual(failures,[])
  console.log(`Error detection: interactions, storage, scoring, ${total} teacher slides, mobile and no-JS checks passed.`)
} finally { await s.close() }
