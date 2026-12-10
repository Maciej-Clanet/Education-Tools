// Use an isolated local browser profile. See docs/testing.md for origin overrides.
import assert from 'node:assert/strict'
import { createBrowserSession } from './helpers/browser-session.mjs'
const lessonPath='/pages/topics/error-correction-with-arq-and-fec.html?context=btec-level-3-unit-2'
const readyExpression='document.querySelectorAll("[data-arq-ready]").length===2 && document.querySelector("[data-role=lesson-sequence]").children.length'
const s=await createBrowserSession({lessonPath,readyExpression})
const frame=()=>s.ev('new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))')
const store=key=>s.ev(`JSON.parse(localStorage.getItem('education-tools:${key}'))`)
const key=async(key,code,windowsVirtualKeyCode)=>{
  await s.send('Input.dispatchKeyEvent',{type:'keyDown',key,code,windowsVirtualKeyCode,text:key==='Enter'?'\r':key===' '?' ':undefined})
  await s.send('Input.dispatchKeyEvent',{type:'keyUp',key,code,windowsVirtualKeyCode})
}
const failures=[]
try {
  await s.send('Page.enable');await s.send('Runtime.enable');await s.send('Log.enable')
  await s.send('Emulation.setDeviceMetricsOverride',{width:1366,height:768,deviceScaleFactor:1,mobile:false})
  await s.send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]})
  await s.load()
  await s.ev(`localStorage.clear();
    localStorage.setItem('education-tools:lesson-error-correction-with-arq-and-fec-quiz',JSON.stringify({answers:{q1:'c',q2:'a',q3:'b',q4:'c',q5:'a'},lastScore:5}));
    localStorage.setItem('education-tools:lesson-error-correction-with-arq-and-fec-exam-practice',JSON.stringify({'question-1':'Keep my ARQ answer.','question-2':'Keep my stream comparison.','retired-answer':'Keep this too.','fec-vote-001-101-100':'010'}));
    localStorage.setItem('education-tools:lesson-error-correction-simulator',JSON.stringify({scenario:'file',method:'arq',severity:2}));`)
  await s.load()
  assert.equal(await s.ev('document.querySelectorAll(".quiz-question input:checked").length'),5)
  assert.equal(await s.ev('document.querySelector("[data-exam-response=question-1]").value'),'Keep my ARQ answer.')
  assert.equal(await s.ev('document.querySelector("[data-exam-response=question-2]").value'),'Keep my stream comparison.')
  assert.deepEqual(await s.ev(`(()=>{const ids=[...document.querySelectorAll('[id]')].map(e=>e.id);return ids.filter((id,i)=>ids.indexOf(id)!==i)})()`),[])
  assert.deepEqual(await s.ev(`[...document.querySelectorAll('a[href^="#"]')].map(e=>e.hash.slice(1)).filter(id=>id&&!document.getElementById(id))`),[])
  for(const kind of ['retry','timeout']) {
    const host=`[data-arq-journey=${kind}]`
    for(const time of [2,4,6,8]) {
      await s.click(`${host} [data-arq-next]`)
      assert.equal(await s.ev(`Number(document.querySelector('${host}').dataset.arqTime)`),time)
      if(time===2&&kind==='retry')assert.equal(await s.text(`${host} [data-arq-received]`),'1000')
      if(time===2&&kind==='timeout')assert.equal(await s.ev(`getComputedStyle(document.querySelector('${host} [data-arq-token]')).visibility`),'hidden')
      if(time===6)assert.equal(await s.text(`${host} [data-arq-received]`),'1010')
    }
    assert.match(await s.text(`${host} [data-arq-status]`),/complete/)
    await s.click(`${host} [data-arq-prev]`)
    assert.equal(await s.ev(`Number(document.querySelector('${host}').dataset.arqTime)`),6)
    await s.click(`${host} [data-arq-reset]`)
  }
  for(const value of [25,100,500]) {
    await s.input('[data-return-delay]',value)
    assert.equal(await s.text('[data-retry-delay]'),`${value*2} ms`)
    assert.equal(await s.ev('document.querySelector("[data-delay-bar]").style.width'),`${value/500*100}%`)
  }
  await s.input('[data-return-delay]',100)
  for(const original of [0,1]) {
    await s.input('[data-fec-source]',original)
    for(const count of [0,1,2]) {
      await s.click(`[data-fec-preset="${count}"]`)
      assert.equal(await s.text('[data-fec-decoded]'),String(count<2?original:original^1))
    }
  }
  for(const [id,method,reason] of [['file-choice','arq','wait-reply'],['broadcast-choice','fec','no-return']]) {
    await s.click(`#${id} [data-check-pair]`)
    assert.match(await s.text(`#${id} [data-pair-feedback]`),/Choose/)
    await s.input(`#${id} [data-choice=type]`,method==='arq'?'fec':'arq')
    await s.input(`#${id} [data-choice=reason]`,reason)
    await s.click(`#${id} [data-check-pair]`)
    assert.doesNotMatch(await s.text(`#${id} [data-pair-feedback]`),/Suitable choice/)
    await s.input(`#${id} [data-choice=type]`,method)
    await s.click(`#${id} [data-check-pair]`)
    assert.match(await s.text(`#${id} [data-pair-feedback]`),/Suitable choice/)
    await s.input(`#${id}-answer`,'My reason and a cost.','input')
    await s.click(`#${id} [data-reset-pair]`)
    assert.equal(await s.ev(`document.querySelector('#${id}-answer').value`),'My reason and a cost.')
  }
  await s.click('#lesson-quiz button[type=submit]')
  assert.match(await s.text('[data-role=quiz-result]'),/5\s*\/\s*5|5 out of 5/)
  await s.load()
  assert.equal((await store('lesson-error-correction-with-arq-and-fec-exam-practice'))['fec-vote-001-101-100'],'010')
  assert.equal((await store('lesson-error-correction-with-arq-and-fec-exam-practice'))['retired-answer'],'Keep this too.')
  assert.equal((await store('lesson-error-correction-with-arq-and-fec-exam-practice'))['file-choice-v1'],'My reason and a cost.')
  assert.deepEqual(await store('lesson-error-correction-simulator'),{scenario:'file',method:'arq',severity:2})
  assert.equal((await store('lesson-progress:v1'))['error-correction-with-arq-and-fec'].quizVersion,1)
  await s.click('[data-action=toggle-teacher-mode]')
  const total=Number((await s.text('[data-role=slide-status]')).match(/of (\d+)/)[1])
  for(const [width,height] of [[1366,768],[1920,1080]]) {
    await s.send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:false})
    for(let i=1;i<total;i++)await s.click('[data-action=prev-slide]')
    for(let i=1;i<=total;i++) {
      await frame()
      const box=await s.ev(`(()=>{const e=document.getElementById(location.hash.slice(1));return {id:e.id,w:e.clientWidth,sw:e.scrollWidth,h:e.clientHeight,sh:e.scrollHeight}})()`)
      if(box.sw>box.w+2)failures.push(`${width} slide ${i} ${box.id}: horizontal ${box.sw}/${box.w}`)
      if(!['quiz','exam-practice'].includes(box.id)&&box.sh>box.h+2)failures.push(`${width} slide ${i} ${box.id}: vertical ${box.sh}/${box.h}`)
      if(width===1366)await s.screenshot(`correction-${String(i).padStart(2,'0')}`)
      if(box.id==='arq-retry'&&width===1366) {
        await s.ev('document.querySelector("[data-arq-journey=retry] [data-arq-play]").focus()')
        await key(' ','Space',32)
        await s.waitFor('Number(document.querySelector("[data-arq-journey=retry]").dataset.arqTime)>.3')
        assert.equal(await s.ev('location.hash'),'#arq-retry')
        assert.equal(await s.ev('document.activeElement.hasAttribute("data-arq-play")'),true)
        await s.click('[data-arq-journey=retry] [data-arq-play]')
        const paused=await s.ev('document.querySelector("[data-arq-journey=retry]").dataset.arqTime')
        await frame();assert.equal(await s.ev('document.querySelector("[data-arq-journey=retry]").dataset.arqTime'),paused)
        await s.click('[data-arq-journey=retry] [data-arq-next]')
        await s.screenshot('correction-rejected-copy')
        await s.click('[data-arq-journey=retry] [data-arq-play]')
      }
      if(box.id==='arq-timeout'&&width===1366) {
        await s.waitFor('document.querySelector("[data-arq-journey=retry]").dataset.arqPlaying==="false"')
        await s.click('[data-arq-journey=timeout] [data-arq-next]')
        await s.click('[data-arq-journey=timeout] [data-arq-play]')
        await s.waitFor('Number(document.querySelector("[data-arq-journey=timeout]").dataset.arqTime)>4')
        await s.click('[data-arq-journey=timeout] [data-arq-play]')
        assert.match(await s.text('[data-arq-clock-label]'),/expired/)
        await s.screenshot('correction-timeout')
        await s.click('[data-arq-journey=timeout] [data-arq-next]')
        await s.click('[data-arq-journey=timeout] [data-arq-play]')
        await s.waitFor('document.querySelector("[data-arq-journey=timeout]").dataset.arqTime==="8.000"')
        assert.equal(await s.ev('document.querySelector("[data-arq-journey=timeout]").dataset.arqPlaying'),'false')
      }
      if(box.id==='fec-repair'&&width===1366) {
        await s.click('[data-fec-preset="0"]')
        await s.ev('document.querySelector("[data-fec-bit]").focus()')
        await key('Enter','Enter',13)
        assert.equal(await s.ev('document.activeElement.hasAttribute("data-fec-bit")'),true)
        assert.equal(await s.ev('location.hash'),'#fec-repair')
        await s.click('[data-fec-preset="2"]');await frame()
        if(await s.ev('document.getElementById("fec-repair").scrollHeight>document.getElementById("fec-repair").clientHeight+2'))failures.push('FEC error feedback overflows')
        await s.screenshot('correction-fec-limit')
      }
      if(['file-choice','broadcast-choice'].includes(box.id)) {
        const id=box.id, file=id==='file-choice'
        await s.input(`#${id} [data-choice=type]`,file?'arq':'fec')
        await s.input(`#${id} [data-choice=reason]`,file?'wait-reply':'no-return')
        await s.click(`#${id} [data-check-pair]`);await frame()
        if(await s.ev(`document.getElementById('${id}').scrollHeight>document.getElementById('${id}').clientHeight+2`))failures.push(`${width} ${id}: choice feedback overflows`)
      }
      if(i<total)await s.click('[data-action=next-slide]')
    }
  }
  await s.click('[data-action=exit-teacher-mode]')
  for(const width of [390,320]) {
    await s.send('Emulation.setDeviceMetricsOverride',{width,height:844,deviceScaleFactor:1,mobile:true})
    await s.ev('scrollTo(0,0)');await frame()
    assert.equal(await s.ev('innerWidth'),width)
    assert.ok(await s.ev(`document.documentElement.scrollWidth<=${width}`),`No mobile overflow at ${width}`)
    await s.ev('document.getElementById("fec-repair").scrollIntoView()');await frame()
    await s.click('[data-fec-preset="0"]')
    const point=await s.ev(`(()=>{const r=document.querySelector('[data-fec-bit]').getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}})()`)
    await s.send('Emulation.setTouchEmulationEnabled',{enabled:true})
    await s.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[point]})
    await s.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
    await s.waitFor('document.querySelector("[data-fec-bit]").getAttribute("aria-pressed")==="true"')
    await s.screenshot(`correction-mobile-${width}`)
  }
  await s.send('Emulation.setEmulatedMedia',{media:'print'})
  assert.equal(await s.ev('getComputedStyle(document.querySelector(".rc-static")).display'),'block')
  await s.send('Emulation.setEmulatedMedia',{media:'screen'})
  await s.send('Emulation.setScriptExecutionDisabled',{value:true})
  await s.send('Page.reload');await new Promise(r=>setTimeout(r,700))
  assert.equal(await s.ev('document.querySelectorAll("[data-arq-ready]").length'),0)
  assert.equal(await s.ev('getComputedStyle(document.querySelector(".rc-static")).display'),'block')
  assert.equal(await s.ev('document.querySelector("[data-arq-controls]").hidden'),true)
  assert.deepEqual(s.errors,[])
  assert.deepEqual(failures,[])
  console.log(`Passed: ${total} slides at two desktop sizes; mobile, keyboard/touch, reduced motion, ARQ/FEC, assessment persistence and static fallbacks.`)
} finally { await s.close() }
