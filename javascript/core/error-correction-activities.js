import { arqFrame, decodeTriple } from '../data/error-correction-model.js'

const put = (root, selector, value) => { const n=root.querySelector(selector);if(n.textContent!==String(value))n.textContent=value }

function initArq(host) {
  const kind=host.dataset.arqJourney, play=host.querySelector('[data-arq-play]')
  let time=0, running=false, raf=0, last=0
  function render() {
    const frame=arqFrame(kind,time), token=host.querySelector('[data-arq-token]')
    host.dataset.arqTime=time.toFixed(3);host.dataset.arqPlaying=String(running)
    token.setAttribute('transform',`translate(${frame.token.x} ${frame.token.y})`)
    token.style.visibility=frame.token.visible?'visible':'hidden'
    token.classList.toggle('rc-bad',frame.token.corrupt || frame.stage===1)
    put(host,'[data-arq-token-label]',frame.token.label)
    put(host,'[data-arq-token-bits]',frame.token.reply?'←':frame.token.bits+' →')
    put(host,'[data-arq-received]',frame.receiver)
    put(host,'[data-arq-receiver-status]',frame.receiverStatus)
    put(host,'[data-arq-sender-status]',frame.senderStatus)
    put(host,'[data-arq-status]',frame.label)
    put(host,'[data-arq-fault]',frame.fault)
    put(host,'[data-arq-count]',`Copies sent: ${frame.sent}`)
    host.querySelector('[data-arq-receiver]').classList.toggle('rc-failed',frame.failed)
    host.querySelector('[data-arq-receiver]').classList.toggle('rc-accepted',frame.accepted)
    host.querySelector('[data-arq-diagram]').setAttribute('aria-label',`${frame.label} Sender keeps 1010. Receiver: ${frame.receiver}. ${frame.receiverStatus}.`)
    host.querySelectorAll('[data-arq-event]').forEach((n,i)=>{n.classList.toggle('is-current',i===Math.min(3,frame.stage));n.classList.toggle('is-done',i<frame.stage)})
    if(kind==='timeout') {
      host.querySelector('[data-arq-clock-fill]').setAttribute('width',180*frame.timer.fraction)
      put(host,'[data-arq-clock-label]',frame.acknowledged?'Reply received':frame.timer.expired?'First timer expired':'Sender’s timer')
    }
    play.textContent=running?'Pause':time>=8?'Replay':'Play'
    play.setAttribute('aria-pressed',String(running))
    host.querySelector('[data-arq-prev]').setAttribute('aria-disabled',String(time===0))
    host.querySelector('[data-arq-next]').setAttribute('aria-disabled',String(time===8))
  }
  function stop(){running=false;cancelAnimationFrame(raf);render()}
  function tick(now){if(!running)return;time=Math.min(8,time+Math.min(100,now-last)/1000*1.25);last=now;if(time>=8)running=false;render();if(running)raf=requestAnimationFrame(tick)}
  play.addEventListener('click',()=>{if(running){stop();return}if(time>=8)time=0;running=true;last=performance.now();render();raf=requestAnimationFrame(tick)})
  host.querySelector('[data-arq-next]').addEventListener('click',()=>{stop();time=Math.min(8,(Math.floor(time/2)+1)*2);render()})
  host.querySelector('[data-arq-prev]').addEventListener('click',()=>{stop();time=Math.max(0,(Math.ceil(time/2)-1)*2);render()})
  host.querySelector('[data-arq-reset]').addEventListener('click',()=>{stop();time=0;render()})
  new IntersectionObserver(entries=>{if(!entries[0].isIntersecting&&running)stop()}).observe(host)
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&running)stop()})
  window.addEventListener('pagehide',stop)
  host.querySelector('[data-arq-controls]').hidden=false
  host.dataset.arqReady='true';render()
}

function initFec(root) {
  const host=root.querySelector('[data-fec-demo]'), source=host.querySelector('[data-fec-source]')
  let bits=[1,0,1]
  function render(){
    const original=Number(source.value), vote=decodeTriple(bits), changed=bits.filter(bit=>bit!==original).length
    put(host,'[data-fec-sent]',String(original).repeat(3))
    host.querySelectorAll('[data-fec-bit]').forEach((button,i)=>{
      button.textContent=bits[i];button.classList.toggle('rc-changed',bits[i]!==original)
      button.setAttribute('aria-pressed',String(bits[i]!==original));button.setAttribute('aria-label',`Received bit ${i+1}: ${bits[i]}. Select to flip it.`)
    })
    put(host,'[data-fec-vote]',`${vote.ones} ${vote.ones===1?'one':'ones'} · ${vote.zeros} ${vote.zeros===1?'zero':'zeros'}`)
    put(host,'[data-fec-decoded]',vote.value)
    put(host,'[data-fec-rule]',`The majority is ${vote.value}, so the decoder chooses ${vote.value}.`)
    put(host,'[data-fec-compare]',`${changed} changed bit${changed===1?'':'s'}. ${vote.value===original?'The decoded bit matches the original.':'The decoded bit is wrong. The decoder cannot know this from the vote alone.'}`)
    host.querySelector('[data-fec-compare]').dataset.outcome=vote.value===original?'correct':'wrong'
    host.dataset.fecResult=vote.value
  }
  source.addEventListener('change',()=>{bits=Array(3).fill(Number(source.value));render()})
  host.querySelectorAll('[data-fec-bit]').forEach((button,i)=>{button.disabled=false;button.addEventListener('click',()=>{bits[i]^=1;render()})})
  host.querySelectorAll('[data-fec-preset]').forEach(button=>button.addEventListener('click',()=>{
    bits=Array(3).fill(Number(source.value));const flips=Number(button.dataset.fecPreset);for(let i=0;i<flips;i++)bits[i]^=1;render()
  }))
  host.querySelector('[data-fec-controls]').hidden=false;render()
}

export function initErrorCorrection(root=document) {
  root.querySelectorAll('[data-arq-journey]').forEach(initArq)
  initFec(root)
  const delay=root.querySelector('[data-return-delay]')
  delay.addEventListener('change',()=>{
    const ms=Number(delay.value)
    root.querySelectorAll('[data-trip-ms]').forEach(n=>{n.textContent=`${ms} ms`})
    put(root,'[data-retry-delay]',`${ms*2} ms`)
    root.querySelector('[data-delay-bar]').style.width=`${ms/500*100}%`
  })
  root.querySelector('[data-delay-controls]').hidden=false
}
