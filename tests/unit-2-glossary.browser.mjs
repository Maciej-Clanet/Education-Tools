import assert from "node:assert/strict"
import { unit2GlossaryEntries } from "../javascript/data/unit-2-glossary.js"
import { createBrowserSession } from "./helpers/browser-session.mjs"

const glossaryPath = "/pages/tools/btec-level-3-unit-2-glossary.html"
const hubPath = "/pages/units/btec-level-3-unit-2.html"
const ready = "!document.querySelector('[data-glossary-controls]').hidden"
const browser = await createBrowserSession({ lessonPath: glossaryPath, readyExpression: ready })
const visible = "[data-glossary-results] .glossary-list li:not([hidden])"
const search = "#glossary-search"
const filter = "#glossary-area"
const clear = "[data-glossary-clear]"
const searchFor = (value) => browser.input(search, value, "input")
const countVisible = () => browser.ev(`document.querySelectorAll(${JSON.stringify(visible)}).length`)
const dimensions = (width, height) => browser.send("Emulation.setDeviceMetricsOverride", {
  width, height, deviceScaleFactor: 1, mobile: width < 621,
})
const noHorizontalOverflow = () => browser.ev("document.documentElement.scrollWidth <= innerWidth")

try {
  await browser.send("Runtime.enable")
  await browser.send("Log.enable")
  await dimensions(1366, 768)
  await browser.load(hubPath, "Boolean(document.querySelector('#other-tools a'))")
  await browser.click("#other-tools a")
  await browser.waitFor(`location.pathname === ${JSON.stringify(glossaryPath)} && (${ready})`)
  assert.equal(await countVisible(), unit2GlossaryEntries.length)
  assert.equal(await browser.ev("document.querySelectorAll('details[open]').length"), 0)
  assert.ok(await noHorizontalOverflow())
  await browser.screenshot("unit-2-glossary-desktop")
  await dimensions(1600, 1000)
  assert.ok(await noHorizontalOverflow())

  await searchFor("number systems")
  assert.equal(await countVisible(), unit2GlossaryEntries.filter(({ section }) => section === "C1").length)
  const topicTerms = await browser.ev(`Array.from(document.querySelectorAll(${JSON.stringify(`${visible} summary strong`)}), (term) => term.textContent)`)
  assert.ok(topicTerms.includes("Binary") && topicTerms.includes("Hexadecimal"))

  await searchFor("vigenere")
  assert.equal(await countVisible(), 1)
  const summary = `${visible} summary`
  await browser.ev(`document.querySelector(${JSON.stringify(summary)}).focus()`)
  for (const type of ["rawKeyDown", "char", "keyUp"]) {
    await browser.send("Input.dispatchKeyEvent", {
      type, key: "Enter", code: "Enter", windowsVirtualKeyCode: 13,
      text: type === "char" ? "\r" : "",
    })
  }
  assert.ok(await browser.ev("document.querySelector('details[open] strong')?.textContent.includes('Vigenère')"))
  assert.match(await browser.text("details[open] .glossary-citation"), /June 2019 · Q1\(d\)/)
  assert.match(await browser.ev("document.querySelector('details[open] a').getAttribute('href')"), /\?context=btec-level-3-unit-2#vigenere-square$/)

  await browser.input(filter, "A")
  assert.equal(await countVisible(), 0)
  assert.equal(await browser.ev("document.querySelector('[data-glossary-empty]').hidden"), false)
  await browser.click(clear)
  assert.equal(await countVisible(), unit2GlossaryEntries.length)
  assert.equal(await browser.ev("document.activeElement.id"), "glossary-search")

  await dimensions(390, 844)
  await searchFor("uma")
  await browser.click(summary)
  assert.match(await browser.text(`${visible} .glossary-note`), /No matching question/)
  assert.ok(await noHorizontalOverflow())
  await browser.screenshot("unit-2-glossary-mobile")

  await dimensions(320, 700)
  await searchFor("matrix inverse")
  await browser.click(summary)
  assert.match(await browser.text(`${visible} .glossary-definition`), /No published Education Tools lesson/)
  assert.ok(await noHorizontalOverflow())

  await searchFor("MDR")
  await browser.click(summary)
  await browser.click(`${visible} .glossary-definition a`)
  await browser.waitFor(`location.pathname.endsWith('/registers-and-their-functions.html')
    && location.hash === '#special-registers'
    && location.search === '?context=btec-level-3-unit-2'
    && document.readyState === 'complete'
    && Boolean(document.querySelector('#special-registers'))`)
  const implicitFavicon404 = `Failed to load resource: the server responded with a status of 404 (Not Found) (${browser.origin}/favicon.ico)`
  assert.deepEqual(browser.errors.filter((error) => error !== implicitFavicon404), [])
  console.log("Glossary hub navigation, live search, filters, keyboard, mobile layout and lesson link passed")
} finally {
  await browser.close()
}
