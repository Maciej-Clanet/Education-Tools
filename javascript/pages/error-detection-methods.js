import { initLessonPage } from "../core/lesson-shell.js"
import { parityBit, parityPasses, additiveChecksum, crcRemainder, flipBits } from "../core/error-detection-model.js"

const lessonConfig = {
  lessonId: "error-detection-methods",
  defaultContext: "btec-level-3-unit-2",
  contexts: {
    "btec-level-3-unit-2": {
      label: "BTEC Level 3 Computing Unit 2",
      backHref: "../units/btec-level-3-unit-2.html#section-e",
      backLabel: "Back to Unit 2 content",
      previous: {
        title: "Encryption and data compression",
        description: "Previous in E1 Transmitting data.",
        status: "Live",
        href: "../topics/encryption-and-data-compression.html",
      },
      next: {
        title: "Error correction with ARQ and FEC",
        description: "Next in E3 Error correction.",
        status: "Live",
        href: "../topics/error-correction-with-arq-and-fec.html",
      },
    },
  },
  quiz: {
    storageKey: "lesson-error-detection-methods-quiz-v2",
    passScore: 6,
    version: 2,
  },
  examPractice: {
    storageKey: "lesson-error-detection-methods-exam-practice",
  },
}

// Demonstrations reset on reload. Saved written answers use the lesson shell.
const SENT_BITS = "10110010"
const SENT_BYTES = [100, 90, 80]

function enableDemo(root) {
  root.querySelectorAll("[data-demo-controls]").forEach(element => { element.hidden = false })
  root.querySelectorAll("button, input").forEach(element => { element.disabled = false })
}

function showBits(cells, value, original = SENT_BITS, parity = false) {
  const group = cells[0]?.parentElement
  if (group?.hasAttribute("aria-label")) group.setAttribute("aria-label", value)
  cells.forEach((cell, index) => {
    const changed = value[index] !== original[index]
    cell.textContent = value[index]
    cell.classList.toggle("ed-changed", changed)
    if (cell.tagName !== "BUTTON") return
    const name = parity && index === 7 ? "parity bit" : `data bit ${index + 1}`
    cell.setAttribute("aria-label", `Flip ${name}; current value ${value[index]}${changed ? `; changed from ${original[index]}` : ""}`)
    cell.setAttribute("aria-pressed", String(changed))
  })
}

function setStatus(element, text, state) {
  element.textContent = text
  element.dataset.state = state
}

function initParityLab() {
  const root = document.querySelector("[data-parity-lab]")
  const cells = root.querySelectorAll("button[data-bit-index]")
  let received = SENT_BITS
  const render = () => {
    showBits(cells, received, SENT_BITS, true)
    const ones = [...received].filter(bit => bit === "1").length
    const changed = [...received].filter((bit, index) => bit !== SENT_BITS[index]).length
    const passes = parityPasses(received)
    const result = !passes ? "Odd total. Error detected." : changed ? "Even total. No error detected, although the bits changed." : "Even total. No error detected."
    setStatus(root.querySelector("[data-parity-status]"), `${ones} ones · ${changed} changed ${changed === 1 ? "bit" : "bits"}. ${result}`, !passes ? "detected" : changed ? "missed" : "unchanged")
  }
  cells.forEach(cell => cell.addEventListener("click", () => {
    received = flipBits(received, [Number(cell.dataset.bitIndex)])
    render()
  }))
  root.querySelectorAll("[data-parity-preset]").forEach(button => button.addEventListener("click", () => {
    const preset = button.dataset.parityPreset
    received = flipBits(SENT_BITS, preset === "one" ? [2] : preset === "two" ? [2, 3] : [])
    render()
  }))
  render()
  enableDemo(root)
}

function initChecksumLab() {
  const root = document.querySelector("[data-checksum-lab]")
  const inputs = [...root.querySelectorAll("[data-checksum-byte]")]
  const status = root.querySelector("[data-checksum-status]")
  const calculation = root.querySelector("[data-checksum-calculation]")
  const render = () => {
    const bytes = inputs.map(input => Number(input.value))
    let invalid = false
    inputs.forEach((input, index) => {
      const valid = input.value !== "" && input.validity.valid && Number.isInteger(bytes[index])
      input.setAttribute("aria-invalid", String(!valid))
      input.classList.toggle("ed-changed", valid && bytes[index] !== SENT_BYTES[index])
      invalid ||= !valid
    })
    if (invalid) {
      calculation.textContent = "Each byte must be a whole number from 0 to 255."
      setStatus(status, "Enter three valid bytes to check the data.", "invalid")
      return
    }
    const sum = bytes.reduce((total, byte) => total + byte, 0)
    const checksum = additiveChecksum(bytes)
    const sentChecksum = additiveChecksum(SENT_BYTES)
    const changed = bytes.some((byte, index) => byte !== SENT_BYTES[index])
    const passes = checksum === sentChecksum
    calculation.textContent = `${bytes.join(" + ")} = ${sum} → remainder ${checksum}`
    const result = !passes ? "Error detected." : changed ? "No error detected, although the data changed." : "No error detected."
    setStatus(status, `${checksum} ${passes ? "=" : "≠"} ${sentChecksum}. ${result}`, !passes ? "detected" : changed ? "missed" : "unchanged")
  }
  inputs.forEach(input => input.addEventListener("input", render))
  root.querySelectorAll("[data-checksum-preset]").forEach(button => button.addEventListener("click", () => {
    const preset = button.dataset.checksumPreset
    const bytes = preset === "one" ? [101, 90, 80] : preset === "cancel" ? [101, 89, 80] : SENT_BYTES
    inputs.forEach((input, index) => { input.value = bytes[index] })
    render()
  }))
  render()
  enableDemo(root)
}

function initRepetitionLab() {
  const root = document.querySelector("[data-repetition-lab]")
  const rows = [...root.querySelectorAll(".ed-bit-row")].map(row => row.querySelectorAll(".ed-bit"))
  const changed = flipBits(SENT_BITS, [2])
  root.querySelectorAll("[data-repetition-preset]").forEach(button => button.addEventListener("click", () => {
    const preset = button.dataset.repetitionPreset
    const first = preset === "both" ? changed : SENT_BITS
    const second = preset === "reset" ? SENT_BITS : changed
    showBits(rows[0], first)
    showBits(rows[1], second)
    const text = first !== second ? "The copies differ. An error is detected, but this comparison cannot tell which copy is correct." : first !== SENT_BITS ? "Both copies have the same changed bit. They match, so no error is detected." : "The copies match. No error detected. The data is unchanged."
    setStatus(root.querySelector("[data-repetition-status]"), text, first !== second ? "detected" : first !== SENT_BITS ? "missed" : "unchanged")
  }))
  root.querySelector("[data-repetition-status]").dataset.state = "detected"
  enableDemo(root)
}

function initCrcLab() {
  const root = document.querySelector("[data-crc-lab]")
  const cells = root.querySelectorAll("button[data-bit-index]")
  const sentCrc = crcRemainder(SENT_BITS)
  const sentParity = parityBit(SENT_BITS)
  let received = SENT_BITS
  const render = () => {
    showBits(cells, received)
    const receivedCrc = crcRemainder(received)
    const receivedParity = parityBit(received)
    const changed = [...received].filter((bit, index) => bit !== SENT_BITS[index]).length
    root.querySelector("[data-crc-parity-value]").textContent = `Sent bit: ${sentParity} · calculated bit: ${receivedParity}`
    root.querySelector("[data-crc-value]").textContent = `Sent CRC: ${sentCrc} · calculated CRC: ${receivedCrc}`
    for (const [selector, matches] of [["[data-crc-parity-result]", sentParity === receivedParity], ["[data-crc-result]", sentCrc === receivedCrc]]) {
      setStatus(root.querySelector(selector), !matches ? "Mismatch: error detected" : changed ? "Match: error missed" : "Match: no error detected", !matches ? "detected" : changed ? "missed" : "unchanged")
    }
    root.querySelector("[data-crc-note]").textContent = `${changed} changed ${changed === 1 ? "bit" : "bits"}.`
  }
  cells.forEach(cell => cell.addEventListener("click", () => {
    received = flipBits(received, [Number(cell.dataset.bitIndex)])
    render()
  }))
  root.querySelectorAll("[data-crc-preset]").forEach(button => button.addEventListener("click", () => {
    received = flipBits(SENT_BITS, button.dataset.crcPreset === "burst" ? [2, 3] : [])
    render()
  }))
  render()
  enableDemo(root)
}

initLessonPage(lessonConfig)
initParityLab()
initChecksumLab()
initRepetitionLab()
initCrcLab()
