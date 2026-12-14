// Isolated profile/local origin only; see docs/testing.md for setup.
import assert from 'node:assert/strict'
import { mkdirSync, writeFileSync } from 'node:fs'
import { createBrowserSession } from './helpers/browser-session.mjs'
import { softwareScenarios } from '../javascript/data/software-scenarios.js'

const slug = 'utility-application-and-open-source-software'
const lessonPath = `/pages/topics/${slug}.html?context=btec-level-3-unit-2`
const readyExpression = 'document.querySelector("[data-walkthrough-ready]") && document.querySelector("[data-role=lesson-sequence]").children.length'
const s = await createBrowserSession({ lessonPath, readyExpression })
const frame = () => s.ev('new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))')
const store = key => s.ev(`JSON.parse(localStorage.getItem('education-tools:${key}'))`)
const report=[], failures=[]
const key = async (key,code,windowsVirtualKeyCode) => {
  await s.send('Input.dispatchKeyEvent',{type:'keyDown',key,code,windowsVirtualKeyCode,text:key==='Enter'?'\r':undefined})
  await s.send('Input.dispatchKeyEvent',{type:'keyUp',key,code,windowsVirtualKeyCode})
}
const fit = async (id, label=id) => {
  const b=await s.ev(`(()=>{const e=document.getElementById('${id}');return {h:e.clientHeight,sh:e.scrollHeight,w:e.clientWidth,sw:e.scrollWidth}})()`)
  if(b.sh>b.h+2||b.sw>b.w+2) failures.push(`${label}: ${JSON.stringify(b)}`)
}
try {
  await s.send('Page.enable');await s.send('Runtime.enable');await s.send('Log.enable')
  await s.send('Emulation.setDeviceMetricsOverride',{width:1366,height:768,deviceScaleFactor:1,mobile:false})
  await s.send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]})
  await s.load()
  await s.ev(`localStorage.clear();
    localStorage.setItem('education-tools:lesson-${slug}-quiz-v2',JSON.stringify({answers:{q1:'a'},lastScore:1}));
    localStorage.setItem('education-tools:lesson-${slug}-exam-practice',JSON.stringify({'software-v2-studio':'Keep my studio draft.','software-v2-question-3':'Keep my college answer.','retired-prompt':'Keep this older draft.'}));`)
  await s.load()
  assert.equal(await s.ev('document.querySelector("input[name=q1]:checked").value'),'a','Keep the current quiz choices')
  assert.equal(await s.ev('document.querySelector("#studio-justification").value'),'Keep my studio draft.')
  assert.equal(await s.ev('document.querySelector("#software-answer-3").value'),'Keep my college answer.')
  assert.equal(await s.ev('document.querySelectorAll("template[data-teacher-opener]").length'),1)
  assert.equal(await s.ev('document.querySelectorAll("#software-map table").length'),1)
  assert.equal(await s.ev('document.querySelectorAll("#purpose-revisited table").length'),0)
  assert.deepEqual(await s.ev(`(()=>{const ids=[...document.querySelectorAll('[id]')].map(e=>e.id);return ids.filter((id,i)=>ids.indexOf(id)!==i)})()`),[])
  assert.deepEqual(await s.ev(`[...document.querySelectorAll('a[href^="#"]')].map(e=>e.hash.slice(1)).filter(id=>id&&!document.getElementById(id))`),[])
  assert.ok(await s.ev('[...document.images].every(i=>i.complete&&i.naturalWidth>0)'))
  const ids=['photo','copy','protect','editor','sheet','cleanup']
  for(let index=0;index<ids.length;index++) {
    const id=ids[index], host=`[data-paired-scenario=${id}]`
    assert.equal(await s.ev('document.querySelectorAll("[data-walkthrough-step]:not([hidden])").length'),1)
    assert.equal(await s.ev(`document.querySelector('${host}').closest('[data-walkthrough-step]').hidden`),false)
    await s.click(`${host} [data-check-pair]`)
    assert.match(await s.text(`${host} [data-pair-feedback]`),/Choose both/)
    const [type,reason]=softwareScenarios[id].acceptedPairs[0]
    await s.input(`${host} [data-choice=type]`,type)
    await s.input(`${host} [data-choice=reason]`,reason==='task'?'maintain':'task')
    await s.click(`${host} [data-check-pair]`)
    assert.match(await s.text(`${host} [data-pair-feedback]`),/Reconsider/)
    await s.input(`${host} [data-choice=reason]`,reason)
    assert.equal((await s.text(`${host} [data-pair-feedback]`)).trim(),'')
    await s.click(`${host} [data-check-pair]`)
    assert.match(await s.text(`${host} [data-pair-feedback]`),/Correct category and main purpose/)
    if(index<ids.length-1)await s.click('[data-walkthrough-next]')
  }
  assert.equal(await s.ev('document.querySelector("[data-walkthrough-next]").getAttribute("aria-disabled")'),'true')
  await s.click('[data-walkthrough-reset]')
  assert.equal(await s.ev('document.querySelector("#choice-photo").value'),'application','First case preserves choices')
  await s.click('[data-paired-scenario=photo] [data-reset-pair]')
  assert.equal(await s.ev('document.querySelector("#choice-photo").value'),'')
  assert.equal(await s.ev('document.querySelector("#choice-copy").value'),'utility','Reset only affects one case')

  const totals={1:['£1,600','£2,300','A costs £700 less'],3:['£4,000','£3,300','B costs £700 less'],5:['£6,400','£4,300','B costs £2,100 less']}
  for(const years of [1,3,5]) {
    await s.input('[data-cost-years]',years)
    assert.equal(await s.text('[data-cost-total=a]'),totals[years][0])
    assert.equal(await s.text('[data-cost-total=b]'),totals[years][1])
    assert.ok((await s.text('[data-cost-summary]')).includes(totals[years][2]))
    const widths=await s.ev('[...document.querySelectorAll("[data-cost-bar]")].map(e=>parseFloat(e.style.width))')
    assert.ok(widths.every(w=>w>0&&w<=100));assert.equal(Math.max(...widths),100)
  }
  for(const [type,reason] of softwareScenarios.studio.acceptedPairs) {
    await s.input('#choice-studio',type);await s.input('#reason-studio',reason)
    await s.click('[data-paired-scenario=studio] [data-check-pair]')
    assert.match(await s.text('[data-paired-scenario=studio] [data-pair-feedback]'),/priority matches the option/)
  }
  await s.input('#studio-justification','Choose B after testing layered files and budgeting for training.','input')
  await s.input('#software-answer-1','A backup creates a separate copy so work can be restored.','input')
  await s.click('[data-paired-scenario=studio] [data-reset-pair]')
  await s.load()
  assert.equal(await s.ev('document.querySelector("#studio-justification").value'),'Choose B after testing layered files and budgeting for training.')
  assert.equal((await store(`lesson-${slug}-exam-practice`))['retired-prompt'],'Keep this older draft.')
  assert.equal(await s.ev('document.querySelector("[data-cost-years]").value'),'1','Cost demo starts predictably')
  assert.equal(await s.ev('document.querySelector("[data-walkthrough-prev]").getAttribute("aria-disabled")'),'true')

  await s.ev(`document.querySelectorAll('.quiz-question').forEach(q=>q.querySelector('input[value="'+q.dataset.answer+'"]').click())`)
  await s.click('#lesson-quiz button[type=submit]')
  assert.match(await s.text('[data-role=quiz-result]'),/14\s*\/\s*14|14 out of 14/)
  await s.load()
  assert.equal(await s.ev('document.querySelectorAll(".quiz-question input:checked").length'),14)
  assert.equal((await store('lesson-progress:v1'))[slug].quizVersion,2)
  await s.load('/pages/units/btec-level-3-unit-2.html','document.querySelector("[data-role=lesson-progress]")')
  assert.match(await s.ev(`document.querySelector('a[href*="${slug}"]').closest('li').querySelector('[data-role=lesson-progress]').getAttribute('aria-label')`),/complete|14.*14/i)
  await s.load();await s.click('[data-action=reset-quiz]');await s.load()
  assert.equal(await s.ev('document.querySelectorAll(".quiz-question input:checked").length'),0)
  assert.equal((await store(`lesson-${slug}-exam-practice`))['software-v2-question-3'],'Keep my college answer.')

  await s.click('[data-action=toggle-teacher-mode]')
  const total=Number((await s.text('[data-role=slide-status]')).match(/of (\d+)/)[1])
  const expected=['overview--opener','overview','utility-software--divider','utility-software']
  for(const [width,height] of [[1366,768],[1920,1080]]) {
    await s.send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:false})
    for(let i=1;i<total;i++)await s.click('[data-action=prev-slide]')
    for(let i=1;i<=total;i++) {
      await frame()
      const b=await s.ev(`(()=>{const e=document.getElementById(location.hash.slice(1));return {id:e.id,h:e.clientHeight,sh:e.scrollHeight,w:e.clientWidth,sw:e.scrollWidth}})()`)
      report.push({width,height,index:i,...b})
      if(i<=4)assert.equal(b.id,expected[i-1])
      assert.equal(await s.ev(`document.getElementById('${b.id}').querySelectorAll('h2:not(.teacher-slide-chunk-hidden)').length`),1)
      if(b.sw>b.w+2)failures.push(`${width} ${b.id}: horizontal overflow`)
      if(!['quiz','exam-practice'].includes(b.id)&&b.sh>b.h+2)failures.push(`${width} slide ${i} ${b.id}: vertical ${b.sh}/${b.h}`)
      if(width===1366)await s.screenshot(`software-${String(i).padStart(2,'0')}`)
      if(b.id==='classify') {
        for(const id of ids) {
          const [type,reason]=softwareScenarios[id].acceptedPairs[0]
          await s.input(`#choice-${id}`,type);await s.input(`#reason-${id}`,reason)
          await s.click(`[data-paired-scenario=${id}] [data-check-pair]`)
          await fit('classify',`${width} ${id} feedback`)
          await s.click('[data-walkthrough-next]')
        }
        await s.ev('document.querySelector("[data-walkthrough-prev]").focus()')
        await key('Enter','Enter',13)
        assert.equal(await s.ev('document.activeElement.hasAttribute("data-walkthrough-prev")'),true)
        assert.equal(await s.ev('location.hash'),'#classify')
        await s.click('[data-walkthrough-reset]')
        if(width===1366)await s.screenshot('software-classify-feedback')
      }
      if(b.id==='total-cost') {
        await s.ev('document.querySelector("[data-cost-years]").focus()')
        await key('ArrowDown','ArrowDown',40)
        assert.equal(await s.ev('document.querySelector("[data-cost-years]").value'),'3')
        assert.equal(await s.ev('location.hash'),'#total-cost')
        for(const years of [1,3,5]) {await s.input('[data-cost-years]',years);await fit('total-cost',`${width} cost ${years}`)}
        if(width===1366)await s.screenshot('software-cost-five-years')
        await s.input('[data-cost-years]',1)
      }
      if(b.id==='choose-software'&&await s.ev('document.querySelector("#choice-studio").getClientRects().length>0')) {
        for(const [type,reason] of softwareScenarios.studio.acceptedPairs) {
          await s.input('#choice-studio',type);await s.input('#reason-studio',reason)
          await s.click('[data-paired-scenario=studio] [data-check-pair]')
          await fit('choose-software',`${width} studio ${type}`)
        }
        if(width===1366)await s.screenshot('software-studio-feedback')
      }
      if(b.id==='exam-practice')assert.equal(await s.ev('[...document.querySelectorAll("#exam-practice .exam-card")].filter(e=>getComputedStyle(e).display!=="none").length'),1)
      if(i<total)await s.click('[data-action=next-slide]')
    }
  }
  await s.click('[data-action=exit-teacher-mode]')
  for(const width of [390,320]) {
    await s.send('Emulation.setDeviceMetricsOverride',{width,height:844,deviceScaleFactor:1,mobile:true});await frame()
    if(await s.ev('document.documentElement.scrollWidth>innerWidth+1'))failures.push(`${width}: student horizontal overflow`)
    for(const id of ['overview','classify','open-strengths','total-cost','choose-software']) {
      await s.ev(`document.getElementById('${id}').scrollIntoView()`);await frame()
      await s.screenshot(`software-mobile-${width}-${id}`)
    }
  }
  await s.ev('document.querySelector("[data-walkthrough-reset]").click();document.querySelector("[data-walkthrough-next]").scrollIntoView({block:"center"})');await frame()
  const point=await s.ev('(()=>{const r=document.querySelector("[data-walkthrough-next]").getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}})()')
  await s.send('Emulation.setTouchEmulationEnabled',{enabled:true})
  await s.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[point]});await s.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
  await s.waitFor('document.querySelector("[data-walkthrough-status]").textContent.startsWith("Step 2")')
  await s.send('Emulation.setTouchEmulationEnabled',{enabled:false})
  await s.send('Emulation.setScriptExecutionDisabled',{value:true})
  await s.send('Page.navigate',{url:s.origin+lessonPath})
  await s.waitFor('document.readyState==="complete" && document.querySelector("#classify noscript")')
  assert.equal(await s.ev('document.querySelectorAll("[data-walkthrough-step]:not([hidden])").length'),6)
  assert.equal(await s.ev('getComputedStyle(document.querySelector("[data-walkthrough-controls]")).display'),'none')
  assert.equal(await s.ev('getComputedStyle(document.querySelector(".software-pair-actions")).display'),'none')
  assert.equal(await s.text('[data-cost-total=a]'),'£1,600')
  assert.match(await s.text('#classify noscript'),/Answer guide/)
  await s.send('Emulation.setScriptExecutionDisabled',{value:false})
  assert.deepEqual(s.errors.filter(e=>!e.endsWith('/favicon.ico)')),[])
  if(process.env.FLEXBOX_SCREENSHOTS) {
    mkdirSync(process.env.FLEXBOX_SCREENSHOTS,{recursive:true})
    writeFileSync(`${process.env.FLEXBOX_SCREENSHOTS}/layout.json`,JSON.stringify({report,failures},null,2))
  }
  assert.deepEqual(failures,[])
  console.log(`Software lesson: ${total} slides, classification, cost comparisons, keyboard/touch, mobile, no-JS, quiz and saved drafts passed.`)
} finally {await s.close()}
