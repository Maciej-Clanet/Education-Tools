import { transferComparison } from '../data/encryption-model.js'
import { initCipherTools } from './cipher-tools.js'

const setText = (root, selector, text) => { const el = root.querySelector(selector); if (el.textContent !== text) el.textContent = text }

function initTransfer(root) {
  const host = root.querySelector('[data-compression-transfer]')
  const rate = host.querySelector('[data-transfer-rate]'), process = host.querySelector('[data-transfer-processing]'), play = host.querySelector('[data-transfer-play]'), scrub = host.querySelector('[data-transfer-time]')
  let model = transferComparison(), time = 0, running = false, raf = 0, last = 0
  const ns = 'http://www.w3.org/2000/svg'
  function element(tag, attrs, text = '') { const el = document.createElementNS(ns, tag); for (const [k,v] of Object.entries(attrs)) el.setAttribute(k,v); el.textContent = text; return el }
  function build() {
    const chart = host.querySelector('[data-transfer-chart]'); chart.replaceChildren()
    chart.closest('svg').setAttribute('aria-label', `At ${model.rate} Mbps, sending the original takes ${Number(model.original.toFixed(2))} seconds. The compressed route takes ${Number(model.compressed.toFixed(2))} seconds${model.encode ? ', including compression and decompression' : ', with processing time excluded'}.`)
    const scale = 680 / model.duration
    const stages = [[0, model.original, 50, 'send'], [0, model.encode, 115, 'process'], [model.encode, model.compressedTransfer, 115, 'send'], [model.encode + model.compressedTransfer, model.decode, 115, 'process']]
    for (const [start, duration, y, type] of stages) if (duration > 0) chart.append(element('rect', { x: 170 + start * scale, y, width: duration * scale, height: 36, rx: 3, class: `ec-time-block ec-time-${type}`, 'data-stage-end': start + duration, 'data-stage-start': start }))
    chart.append(element('text', {x: 20, y: 73}, 'Original file'), element('text', {x: 20, y: 138}, 'Compress first'))
    chart.append(element('text', {x: 170 + model.original * scale, y: 42, 'text-anchor': 'end'}, `${model.original.toFixed(2)} s`), element('text', {x: 170 + model.compressed * scale, y: 173, 'text-anchor': 'end'}, `${model.compressed.toFixed(2)} s`))
    for (const t of [0, model.duration / 2, model.duration]) chart.append(element('text', {x: 170 + t * scale, y: 206, 'text-anchor': 'middle'}, `${Number(t.toFixed(2))} s`))
    chart.append(element('line', {x1:170,x2:170,y1:25,y2:185,class:'ec-time-cursor','data-transfer-cursor':''}))
    scrub.max = model.duration
    setText(host, '[data-transfer-calculation]', `Original: 8 × 8 ÷ ${model.rate} = ${Number(model.original.toFixed(2))} s. Compressed transfer: 2 × 8 ÷ ${model.rate} = ${Number(model.compressedTransfer.toFixed(2))} s${model.encode ? ', plus 2 s processing' : ''}.`)
    setText(host, '[data-transfer-verdict]', model.compressed < model.original ? 'Compression finishes sooner here.' : model.compressed > model.original ? 'Sending the original finishes sooner here: processing costs more time than it saves.' : 'Both take the same total time here.')
  }
  function render() {
    host.dataset.transferElapsed = time.toFixed(3); host.dataset.transferPlaying = String(running)
    play.textContent = running ? 'Pause' : time >= model.duration ? 'Replay' : 'Play'
    play.setAttribute('aria-pressed', String(running)); scrub.value = time
    setText(host, '[data-transfer-clock]', `${time.toFixed(2)} s`)
    const cursor = host.querySelector('[data-transfer-cursor]'), x = 170 + 680 * time / model.duration
    cursor.setAttribute('x1',x); cursor.setAttribute('x2',x)
    host.querySelectorAll('[data-stage-end]').forEach(stage => stage.classList.toggle('is-reached', time > Number(stage.dataset.stageStart)))
    const status = time === 0 ? 'Both routes start with the same 8 MB file.' : time < model.encode ? 'Compressing the original to make a smaller copy.' : time < model.encode + model.compressedTransfer ? 'Sending the compressed copy.' : time < model.compressed ? 'The compressed copy has arrived. It still needs decompression.' : 'The compressed route is complete.'
    setText(host, '[data-transfer-status]', `${status} ${time >= model.original ? 'The original file has arrived too.' : 'The original file is still being sent.'}`)
  }
  function stop() { running = false; cancelAnimationFrame(raf); render() }
  function tick(now) { if (!running) return; time = Math.min(model.duration,time + Math.min(100,now-last)/1000 * model.duration/8); last=now; if(time>=model.duration)running=false; render(); if(running)raf=requestAnimationFrame(tick) }
  play.addEventListener('click', () => { if(running){stop();return} if(time>=model.duration)time=0; running=true;last=performance.now();render();raf=requestAnimationFrame(tick) })
  host.querySelector('[data-transfer-reset]').addEventListener('click', () => { stop();time=0;render() })
  scrub.addEventListener('input', () => { const requested=Number(scrub.value);stop();time=requested;render() })
  for(const control of [rate,process])control.addEventListener('change', () => { stop();time=0;model=transferComparison(Number(rate.value),process.checked);build();render() })
  new IntersectionObserver(entries => { if(!entries[0].isIntersecting && running)stop() }).observe(host)
  document.addEventListener('visibilitychange', () => { if(document.hidden && running)stop() })
  window.addEventListener('pagehide',stop)
  host.querySelector('[data-transfer-controls]').hidden=false;host.dataset.transferReady='true'
  build();render()
}

export function initEncryptionActivities(root = document) {
  initCipherTools(root); initTransfer(root)
  root.body?.classList.add('encryption-enhanced')
}
