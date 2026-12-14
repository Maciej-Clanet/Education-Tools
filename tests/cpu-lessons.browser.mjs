// Run against an isolated browser profile and local origin; see docs/testing.md.
import assert from 'node:assert/strict'
import { createBrowserSession } from './helpers/browser-session.mjs'

const slugs = ['instruction-cycle', 'registers-and-their-functions']
const ready = 'document.querySelector("[data-walkthrough-ready]") && document.querySelector("[data-role=lesson-sequence]").children.length'
const s = await createBrowserSession({ lessonPath: `/pages/topics/${slugs[0]}.html`, readyExpression: ready })
const path = slug => `/pages/topics/${slug}.html?context=btec-level-3-unit-2`
const frame = () => s.ev('new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))')
const store = key => s.ev(`JSON.parse(localStorage.getItem('education-tools:${key}'))`)
const active = id => `#${id} [data-walkthrough-step]:not([hidden])`
const key = async () => {
  await s.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13, text: '\r' })
  await s.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 })
}
const fit = async label => {
  const b = await s.ev(`(()=>{const e=document.getElementById(location.hash.slice(1));return {id:e.id,h:e.clientHeight,sh:e.scrollHeight,w:e.clientWidth,sw:e.scrollWidth}})()`)
  assert.ok(b.sw <= b.w + 2, `${label}: horizontal overflow ${JSON.stringify(b)}`)
  if (b.id !== 'quiz') assert.ok(b.sh <= b.h + 2, `${label}: vertical overflow ${JSON.stringify(b)}`)
}
const snapshot = id => s.ev(`(()=>{
  const step = document.querySelector('${active(id)}');
  return {
    registers: Object.fromEntries([...step.querySelectorAll('.cpu-register')].map(e=>[e.querySelector('span').childNodes[0].textContent.trim(),e.querySelector('strong').textContent])),
    memory: Object.fromEntries([...step.querySelectorAll('.cpu-memory tbody tr')].map(e=>[e.querySelector('th').textContent.trim(),e.querySelector('strong').textContent.trim()])),
    tokens: [...step.querySelectorAll('.cpu-token > strong')].map(e=>e.textContent),
    stage: step.querySelector('[aria-current=step]')?.textContent.trim(),
  }
})()`)
const trace = async (id, expected) => {
  await s.click(`#${id} [data-walkthrough-reset]`)
  for (let i = 0; i < expected.length; i++) {
    assert.equal(await s.ev(`document.querySelectorAll('${active(id)}').length`), 1)
    const state = await snapshot(id)
    assert.equal(state.memory[200], 'LOAD 12')
    assert.equal(state.memory[201], 'ADD 13')
    assert.equal(state.memory[202], 'STORE 14')
    assert.equal(state.memory[12], '5')
    assert.equal(state.memory[13], '3')
    for (const [kind, values] of Object.entries(expected[i])) {
      if (kind === 'registers' || kind === 'memory') for (const [field, value] of Object.entries(values)) assert.equal(state[kind][field], value, `${id} step ${i + 1} ${kind} ${field}`)
      else assert.deepEqual(state[kind], values, `${id} step ${i + 1} ${kind}`)
    }
    if (i < expected.length - 1) await s.click(`#${id} [data-walkthrough-next]`)
  }
  assert.equal(await s.ev(`document.querySelector('#${id} [data-walkthrough-next]').getAttribute('aria-disabled')`), 'true')
  const last = await s.text(`#${id} [data-walkthrough-status]`)
  await s.click(`#${id} [data-walkthrough-next]`)
  assert.equal(await s.text(`#${id} [data-walkthrough-status]`), last, 'Bounded last step')
  await s.click(`#${id} [data-walkthrough-prev]`)
  assert.notEqual(await s.text(`#${id} [data-walkthrough-status]`), last)
  await s.click(`#${id} [data-walkthrough-reset]`)
}

try {
  await s.send('Page.enable'); await s.send('Runtime.enable'); await s.send('Log.enable')
  await s.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] })
  await s.send('Emulation.setDeviceMetricsOverride', { width: 1366, height: 768, deviceScaleFactor: 1, mobile: false })
  await s.load()
  await s.ev(`localStorage.clear();${JSON.stringify(slugs)}.forEach(slug=>{
    localStorage.setItem('education-tools:lesson-'+slug+'-quiz',JSON.stringify({answers:{q1:'a',q2:'b'},lastScore:5}));
    localStorage.setItem('education-tools:lesson-'+slug+'-exam-practice',JSON.stringify({'question-1':'Existing first answer.','question-2':'Existing second answer.','retired-prompt':'Keep this old draft.'}));
  });localStorage.setItem('education-tools:lesson-instruction-cycle-simulator',JSON.stringify({stepIndex:12}));`)
  for (const slug of slugs) {
    const isCycle = slug === slugs[0], totalQuestions = isCycle ? 8 : 10
    await s.load(path(slug))
    assert.equal(await s.ev('document.querySelectorAll(".quiz-question input:checked").length'), 0, 'Legacy quiz answers must not populate changed questions')
    assert.equal(await s.ev('document.querySelectorAll(".quiz-question").length'), totalQuestions)
    assert.equal(await s.ev('document.querySelectorAll("template[data-teacher-opener]").length'), 1)
    assert.deepEqual(await s.ev(`(()=>{const ids=[...document.querySelectorAll('[id]')].map(e=>e.id);return ids.filter((id,i)=>ids.indexOf(id)!==i)})()`), [])
    assert.deepEqual(await s.ev(`[...document.querySelectorAll('a[href^="#"]')].map(e=>e.hash.slice(1)).filter(id=>id&&!document.getElementById(id))`), [])
    const draftId = isCycle ? 'cycle-v2-stages' : 'question-1'
    assert.equal(await s.ev(`document.querySelector('[data-exam-response="${draftId}"]').value`), isCycle ? '' : 'Existing first answer.')
    if (isCycle) {
      assert.doesNotMatch(await s.text('[data-role=lesson-main]'), /program counter|\bMAR\b|\bMDR\b|\bACC\b|\bIR\b/i)
      await trace('program-trace', ['0','0','5','5','5','8','8','8','8'].map((value,i)=>({tokens:[[ 'LOAD 12','ADD 13','STORE 14'][Math.floor(i/3)],value],memory:{14:i===8?'8':'Not set'},stage:['1. Fetch','2. Decode','3. Execute'][i%3]})))
    } else {
      await trace('fetch-walkthrough', [
        { registers:{PC:'200',MAR:'—',MDR:'—',IR:'—'} },
        { registers:{PC:'200',MAR:'200',MDR:'—',IR:'—'} },
        { registers:{PC:'200',MAR:'200',MDR:'LOAD 12',IR:'—'} },
        { registers:{PC:'200',MAR:'200',MDR:'LOAD 12',IR:'LOAD 12'} },
        { registers:{PC:'201',MAR:'200',MDR:'LOAD 12',IR:'LOAD 12'} },
      ])
      await trace('add-walkthrough', [
        {registers:{PC:'202',MAR:'201',MDR:'ADD 13',IR:'ADD 13',ACC:'5'}},
        {registers:{PC:'202',MAR:'13',MDR:'ADD 13',IR:'ADD 13',ACC:'5'}},
        {registers:{PC:'202',MAR:'13',MDR:'3',IR:'ADD 13',ACC:'5'}},
        {registers:{PC:'202',MAR:'13',MDR:'3',IR:'ADD 13',ACC:'8'}},
      ])
      await trace('store-walkthrough', [
        {registers:{PC:'203',MAR:'202',MDR:'STORE 14',IR:'STORE 14',ACC:'8'},memory:{14:'Not set'}},
        {registers:{PC:'203',MAR:'14',MDR:'STORE 14',IR:'STORE 14',ACC:'8'},memory:{14:'Not set'}},
        {registers:{PC:'203',MAR:'14',MDR:'8',IR:'STORE 14',ACC:'8'},memory:{14:'Not set'}},
        {registers:{PC:'203',MAR:'14',MDR:'8',IR:'STORE 14',ACC:'8'},memory:{14:'8'}},
      ])
      for (const [id,type,reason] of [['next','pc','address'],['read','mdr','transfer'],['current','ir','instruction']]) {
        const host=`[data-paired-scenario=${id}]`
        await s.click(`${host} [data-check-pair]`)
        assert.match(await s.text(`${host} [data-pair-feedback]`),/Choose both/)
        await s.input(`#${id}-register`,type);await s.input(`#${id}-reason`,'result')
        await s.click(`${host} [data-check-pair]`)
        assert.match(await s.text(`${host} [data-pair-feedback]`),/Check the register/)
        await s.input(`#${id}-reason`,reason)
        assert.equal(await s.text(`${host} [data-pair-feedback]`),'')
        await s.click(`${host} [data-check-pair]`)
        assert.match(await s.text(`${host} [data-pair-feedback]`),/Correct register and reason/)
        await s.click('#register-cases [data-walkthrough-next]')
      }
      await s.click('#register-cases [data-walkthrough-reset]')
      assert.equal(await s.ev('document.querySelector("#next-register").value'),'pc')
      await s.click('[data-paired-scenario=next] [data-reset-pair]')
      assert.equal(await s.ev('document.querySelector("#next-register").value'),'')
      assert.equal(await s.ev('document.querySelector("#read-register").value'),'mdr')
    }
    await s.input(`[data-exam-response="${draftId}"]`, 'My updated explanation.', 'input')
    await s.ev(`document.querySelectorAll('.quiz-question').forEach((q,i)=>{if(i<2)q.querySelector('input[value="'+(i===0?q.dataset.answer:['a','b','c'].find(v=>v!==q.dataset.answer))+'"]').click()})`)
    await s.click('#lesson-quiz button[type=submit]')
    assert.equal((await store(`lesson-${slug}-quiz-v2`)).lastScore,1,'Partial score')
    await s.ev(`document.querySelectorAll('.quiz-question').forEach(q=>q.querySelector('input[value="'+q.dataset.answer+'"]').click())`)
    await s.click('#lesson-quiz button[type=submit]')
    assert.equal((await store(`lesson-${slug}-quiz-v2`)).lastScore,totalQuestions)
    await s.load(path(slug))
    assert.equal(await s.ev('document.querySelectorAll(".quiz-question input:checked").length'),totalQuestions)
    assert.equal(await s.ev(`document.querySelector('[data-exam-response="${draftId}"]').value`),'My updated explanation.')
    const drafts=await store(`lesson-${slug}-exam-practice`)
    assert.equal(drafts['retired-prompt'],'Keep this old draft.')
    assert.equal(drafts['question-2'],'Existing second answer.')
    if(isCycle)assert.equal(drafts['question-1'],'Existing first answer.')
    assert.deepEqual((await store(`lesson-${slug}-quiz`)).answers,{q1:'a',q2:'b'})
    assert.equal((await store('lesson-progress:v1'))[slug].quizVersion,2)
    assert.equal(await s.ev('document.querySelector("[data-walkthrough-prev]").getAttribute("aria-disabled")'),'true','Demos restart after reload')
    await s.load('/pages/units/btec-level-3-unit-2.html','document.querySelector("[data-role=lesson-progress]")')
    assert.match(await s.ev(`document.querySelector('a[href*="${slug}"]').closest('li').querySelector('[data-role=lesson-progress]').getAttribute('aria-label')`),/complete|Full score/i)
    await s.load(path(slug));await s.click('[data-action=reset-quiz]');await s.load(path(slug))
    assert.equal(await s.ev('document.querySelectorAll(".quiz-question input:checked").length'),0)
    assert.equal((await store(`lesson-${slug}-exam-practice`))[draftId],'My updated explanation.')

    await s.click('[data-action=toggle-teacher-mode]')
    const total=Number((await s.text('[data-role=slide-status]')).match(/of (\d+)/)[1])
    for(const [width,height] of [[1366,768],[1920,1080]]) {
      await s.send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:false})
      for(let i=1;i<total;i++)await s.click('[data-action=prev-slide]')
      assert.equal(await s.ev('location.hash'),'#overview--opener')
      for(let i=1;i<=total;i++) {
        await frame();await fit(`${slug} ${width} slide ${i}`)
        const id=await s.ev('location.hash.slice(1)')
        assert.equal(await s.ev(`document.getElementById('${id}').querySelectorAll('h2:not(.teacher-slide-chunk-hidden)').length`),1)
        const walker=await s.ev(`document.getElementById('${id}').querySelector('[data-lesson-walkthrough]')?.id`)
        if(walker) {
          const count=await s.ev(`document.querySelectorAll('#${walker} [data-walkthrough-step]').length`)
          for(let n=0;n<count;n++) {await fit(`${slug} ${width} ${walker} step ${n+1}`);if(n<count-1)await s.click(`#${walker} [data-walkthrough-next]`)}
          if(width===1366)await s.screenshot(`${slug}-${walker}-last`)
          await s.ev(`document.querySelector('#${walker} [data-walkthrough-prev]').focus()`);await key()
          assert.equal(await s.ev('location.hash'),`#${id}`,'Activity controls do not advance the slide')
          assert.equal(await s.ev('document.activeElement.hasAttribute("data-walkthrough-prev")'),true)
          await s.click(`#${walker} [data-walkthrough-reset]`)
          if(id==='compare') {
            await s.input('#next-register','pc');await s.input('#next-reason','address');await s.click('[data-paired-scenario=next] [data-check-pair]')
            await fit(`${width} register feedback`)
          }
        }
        if(id==='exam-practice')assert.equal(await s.ev('[...document.querySelectorAll("#exam-practice .exam-card")].filter(e=>getComputedStyle(e).display!=="none").length'),1)
        if(width===1366)await s.screenshot(`${slug}-${String(i).padStart(2,'0')}`)
        if(i<total)await s.click('[data-action=next-slide]')
      }
    }
    await s.click('[data-action=exit-teacher-mode]')
    for(const width of [390,320]) {
      await s.send('Emulation.setDeviceMetricsOverride',{width,height:844,deviceScaleFactor:1,mobile:true});await frame()
      assert.ok(await s.ev('document.documentElement.scrollWidth<=innerWidth+1'),`${slug} ${width}: student overflow`)
      for(const id of isCycle?['overview','simulation']:['overview','add-trace','compare']) {
        await s.ev(`document.getElementById('${id}').scrollIntoView()`);await frame();await s.screenshot(`${slug}-mobile-${width}-${id}`)
      }
    }
    await s.ev('document.querySelector("[data-walkthrough-reset]").click();document.querySelector("[data-walkthrough-next]").scrollIntoView({block:"center"})');await frame()
    const point=await s.ev('(()=>{const r=document.querySelector("[data-walkthrough-next]").getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}})()')
    await s.send('Emulation.setTouchEmulationEnabled',{enabled:true})
    await s.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[point]});await s.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
    await s.waitFor('document.querySelector("[data-walkthrough-status]").textContent.startsWith("Step 2")')
    await s.send('Emulation.setTouchEmulationEnabled',{enabled:false})
    await s.send('Emulation.setScriptExecutionDisabled',{value:true})
    await s.send('Page.navigate',{url:s.origin+path(slug)})
    await s.waitFor('document.readyState==="complete" && !document.querySelector("[data-walkthrough-ready]")')
    assert.equal(await s.ev('document.querySelectorAll("[data-walkthrough-step][hidden]").length'),0)
    assert.equal(await s.ev('getComputedStyle(document.querySelector("[data-walkthrough-controls]")).display'),'none')
    assert.equal(await s.ev('document.querySelectorAll(".cpu-memory").length'),isCycle?9:16)
    await s.send('Emulation.setScriptExecutionDisabled',{value:false})
    console.log(`${slug}: ${total} slides, all trace states, scoring, migration, keyboard/touch, reduced motion, mobile and no-JS passed.`)
    await s.send('Emulation.setDeviceMetricsOverride',{width:1366,height:768,deviceScaleFactor:1,mobile:false})
  }
  assert.deepEqual(await store('lesson-instruction-cycle-simulator'),{stepIndex:12},'Keep retired demo state')
  assert.deepEqual(s.errors.filter(e=>!e.endsWith('/favicon.ico)')),[])
} finally {await s.close()}
