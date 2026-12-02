import assert from "node:assert/strict"
import { unit1GlossaryEntries } from "../javascript/data/unit-1-glossary.js"
import { unit2GlossaryEntries } from "../javascript/data/unit-2-glossary.js"
import { createBrowserSession } from "./helpers/browser-session.mjs"

const hub = "/pages/units/btec-level-3-unit-1.html"
const glossary = (unit) => `/pages/tools/btec-level-3-unit-${unit}-glossary.html`
const ready = "!document.querySelector('[data-glossary-controls]').hidden"
const browser = await createBrowserSession({ lessonPath: glossary(1), readyExpression: ready })
const visible = ".glossary-list li:not([hidden])"
const terms = () => browser.ev(`Array.from(document.querySelectorAll('${visible} summary strong'), (term) => term.textContent)`)
const search = (value) => browser.input("#glossary-search", value, "input")
const fits = () => browser.ev("document.documentElement.scrollWidth <= innerWidth")
const resize = (width, height) => browser.send("Emulation.setDeviceMetricsOverride", {
  width, height, deviceScaleFactor: 1, mobile: width < 621,
})
const waitAt = (path, condition) => browser.waitFor(
  `location.pathname === ${JSON.stringify(path)} && (${condition})`
)

try {
  await browser.send("Runtime.enable")
  await browser.send("Log.enable")
  await resize(1366, 768)
  await browser.load("/index.html", "Boolean(document.querySelector('#search-input'))")
  await browser.input("#search-input", "unit 1 glossary", "input")
  await browser.waitFor(`Boolean(document.querySelector('#catalog-grid a[href="pages/units/btec-level-3-unit-1.html"]'))`)
  await browser.click('#catalog-grid a[href="pages/units/btec-level-3-unit-1.html"]')
  await waitAt(hub, "Boolean(document.querySelector('#other-tools a'))")
  assert.equal(await browser.ev("document.querySelectorAll('main section').length"), 1)
  assert.ok(await fits())
  await browser.click("#other-tools a")
  await waitAt(glossary(1), ready)
  assert.equal((await terms()).length, unit1GlossaryEntries.length)
  assert.equal(await browser.ev("Array.from(document.querySelector('#glossary-area').options, o => o.value).join()"), ",A,B,C,D")
  assert.ok(await fits())
  await browser.screenshot("unit-1-glossary-desktop")
  await browser.click("[data-glossary-note] summary")
  assert.equal(await browser.ev("document.querySelector('[data-glossary-note]').open"), true)
  assert.match(await browser.text("[data-glossary-note] p"), /revision guide/)
  await browser.click("[data-glossary-note] summary")

  await resize(1600, 1000)
  assert.ok(await fits())
  await search("data structures")
  const topicResults = await terms()
  assert.ok(["Array", "Queue", "Record", "Stack"].every((term) => topicResults.includes(term)))

  await resize(390, 844)
  await search("binary search")
  assert.ok((await terms()).includes("Binary search"))
  await browser.click(`${visible} summary`)
  assert.match(await browser.text("details[open] .glossary-citation"), /January 2021 · Q2\(c\)/)
  assert.doesNotMatch(await browser.text("details[open] .glossary-definition"), /Where to revise|lesson section/)
  assert.ok(await fits())
  await browser.screenshot("unit-1-glossary-mobile")

  await resize(320, 700)
  assert.ok(await fits())
  await browser.click(".glossary-nav a")
  await waitAt(glossary(2), ready)
  assert.equal((await terms()).length, unit2GlossaryEntries.length)
  await search("vigenere")
  await browser.click(`${visible} summary`)
  assert.match(await browser.text("details[open] .glossary-definition"), /Where to revise/)
  await browser.click(".glossary-nav a")
  await waitAt(glossary(1), ready)
  assert.equal((await terms()).length, unit1GlossaryEntries.length)
  const implicitFavicon404 = `Failed to load resource: the server responded with a status of 404 (Not Found) (${browser.origin}/favicon.ico)`
  assert.deepEqual(browser.errors.filter((error) => error !== implicitFavicon404), [])
  console.log("Unit 1 homepage and hub links, glossary search, lesson-free entries, navigation in both directions and mobile widths passed")
} finally {
  await browser.close()
}
