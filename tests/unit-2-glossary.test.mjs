import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import test from "node:test"
import { glossaryMatches, glossarySearchWords, normaliseGlossaryText } from "../javascript/core/glossary-search.js"
import { unit2GlossaryEntries as entries } from "../javascript/data/unit-2-glossary.js"
import { unit2GlossaryExamples as examples } from "../javascript/data/unit-2-glossary-examples.js"

const hubURL = new URL("../pages/units/btec-level-3-unit-2.html", import.meta.url)
const glossaryURL = new URL("../pages/tools/btec-level-3-unit-2-glossary.html", import.meta.url)
const hub = readFileSync(hubURL, "utf8")
const glossary = readFileSync(glossaryURL, "utf8")

test("the Unit 2 hub and glossary link to one another", () => {
  assert.match(hub, /href="#other-tools">Other tools/)
  assert.match(hub, /<section id="other-tools"[^>]*>\s*<h2>Other tools/)
  assert.match(hub, /href="\.\.\/tools\/btec-level-3-unit-2-glossary\.html"/)
  assert.match(glossary, /href="\.\.\/units\/btec-level-3-unit-2\.html#other-tools"/)
})

test("entries are unique and cover every Unit 2 specification section", () => {
  assert.ok(entries.length > 100)
  assert.equal(new Set(entries.map(({ term }) => normaliseGlossaryText(term))).size, entries.length)
  assert.deepEqual([...new Set(entries.map(({ section }) => section))], [
    "A1", "A2", "A3", "B1", "B2", "B3", "C1", "C2", "C3", "D1", "D2",
    "E1", "E2", "E3", "F1", "F2",
  ])
  for (const entry of entries) {
    assert.ok(entry.term && entry.definition, entry.term)
    assert.ok(entry.topic && entry.areaTitle, entry.term)
    assert.equal(entry.area, entry.section[0], entry.term)
  }
})

test("each lesson link resolves to a non-teacher-only section on an active Unit 2 lesson", () => {
  const pages = new Map()
  for (const { lesson, term } of entries) {
    if (!lesson) continue
    const url = new URL(lesson.href, glossaryURL)
    assert.equal(url.searchParams.get("context"), "btec-level-3-unit-2", term)
    assert.ok(hub.includes(`href="${lesson.href.split("#")[0]}"`), term)
    assert.ok(url.hash, term)
    const id = url.hash.slice(1)
    url.hash = ""
    if (!pages.has(url.href)) pages.set(url.href, readFileSync(url, "utf8"))
    const tags = pages.get(url.href).match(/<section\b[^>]*>/gi) || []
    const target = tags.find((tag) => tag.includes(`id="${id}"`) || tag.includes(`id='${id}'`))
    assert.ok(target, `${term}: ${lesson.href}`)
    assert.doesNotMatch(target, /data-teacher-only/, term)
  }
})

test("exam examples are single, cited prompts and gaps can be explicit", () => {
  const used = new Set()
  for (const { exam, term } of entries) {
    if (!exam) continue
    assert.match(exam.id, /^20\d{2}-(01|06)-\d+[a-z](?:\([ivx]+\))?$/, term)
    assert.match(exam.series, /^(January|June) 20\d{2}$/, term)
    assert.match(exam.question, /^Q\d+\([a-z]\)(?:\([ivx]+\))?$/, term)
    assert.ok(exam.prompt && exam.prompt === examples[exam.id], term)
    used.add(exam.id)
  }
  assert.deepEqual([...used].sort(), Object.keys(examples).sort())
  assert.equal(entries.find(({ term }) => term.endsWith("(UMA)")).exam, null)
  assert.equal(entries.find(({ term }) => term === "Matrix inverse").lesson, null)
  assert.ok(entries.find(({ term }) => term === "Data sorting").exam.optionalPoint)
})

function matchingEntries(query) {
  return entries.filter((entry) =>
    glossaryMatches(glossarySearchWords(entry), normaliseGlossaryText(query).split(" ").filter(Boolean))
  )
}

test("search matches terms, aliases, section codes, prefixes and common plural spelling", () => {
  const matches = (query) => matchingEntries(query).map(({ term }) => term)
  for (const [query, term] of [
    ["  VIGENERE  ", "Vigenère cipher"],
    ["ngo", null],
    ["MDR", "Memory data register (MDR)"],
    ["two's comple", "Two’s complement"],
    ["row major", "Row-major order"],
    ["2D arrays", "Two-dimensional array"],
    ["b3 program counter", "Program counter"],
    ["BCD addition", "BCD arithmetic"],
  ]) {
    if (term) assert.ok(matches(query).includes(term), query)
    else assert.deepEqual(matches(query), [])
  }
  assert.equal(matches("").length, entries.length)
})

test("search matches specification topic names and combines them with a term", () => {
  for (const [topic, section] of [
    ["number systems", "C1"],
    ["text representation", "C2"],
    ["data structures", "D1"],
    ["error detection", "E2"],
  ]) {
    const results = matchingEntries(topic)
    assert.ok(results.length > 1, topic)
    assert.ok(entries.filter((entry) => entry.section === section).every((entry) => results.includes(entry)), topic)
  }
  assert.deepEqual(matchingEntries("number systems"), entries.filter(({ section }) => section === "C1"))
  assert.deepEqual(matchingEntries("number systems hex").map(({ term }) => term), ["Hexadecimal"])
  assert.ok(matchingEntries("computer architecture").some(({ term }) => term === "Program counter"))
})
