import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import test from "node:test"
import { glossaryMatches, glossarySearchWords, normaliseGlossaryText } from "../javascript/core/glossary-search.js"
import { filterCatalogItems } from "../javascript/core/search.js"
import { catalogItems } from "../javascript/data/course-catalog.js"
import { unit1GlossaryAreas, unit1GlossaryEntries as entries } from "../javascript/data/unit-1-glossary.js"
import { unit1GlossaryExamples as examples } from "../javascript/data/unit-1-glossary-examples.js"

const hubPath = "pages/units/btec-level-3-unit-1.html"
const glossaryFile = (unit) => `btec-level-3-unit-${unit}-glossary.html`
const page = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8")
const hub = page(hubPath)
const glossary = (unit) => page(`pages/tools/${glossaryFile(unit)}`)

test("the Unit 1 hub is discoverable and contains only Other tools", () => {
  const results = filterCatalogItems(catalogItems, "unit 1 glossary")
  assert.ok(results.some(({ href, status }) => href === hubPath && status === "live"))
  assert.ok(page("index.html").includes(`href="${hubPath}"`))
  assert.deepEqual([...hub.matchAll(/<section\b[^>]*\bid="([^"]+)"/g)].map((match) => match[1]), ["other-tools"])
  assert.match(hub, /<h2>Other tools<\/h2>/)
  assert.ok(hub.includes(`href="../tools/${glossaryFile(1)}"`))
  assert.doesNotMatch(hub, /\.\.\/topics\//)
})

test("the glossaries link to one another and back to their unit hubs", () => {
  for (const [unit, other] of [[1, 2], [2, 1]]) {
    const html = glossary(unit)
    assert.ok(html.includes(`href="../units/btec-level-3-unit-${unit}.html#other-tools"`))
    assert.ok(html.includes(`href="${glossaryFile(other)}">Unit ${other} glossary</a>`))
    assert.ok(html.includes(`aria-current="page">Unit ${unit} glossary</span>`))
    assert.ok(html.includes('href="../../css/pages/glossary.css"'))
  }
  assert.match(glossary(1), /31768H/)
  assert.doesNotMatch(glossary(1), /31769H|Where to revise/)
})

test("Unit 1 vocabulary covers every section without adding lesson links", () => {
  assert.ok(entries.length > 100)
  assert.equal(new Set(entries.map(({ term }) => normaliseGlossaryText(term))).size, entries.length)
  assert.deepEqual([...new Set(entries.map(({ section }) => section))], [
    "A1", "A2", "A3", "A4", "B1", "B2", "C1", "C2", "C3", "C4", "C5", "C6", "C7",
    "D1", "D2", "D3", "D4", "D5",
  ])
  for (const entry of entries) {
    assert.ok(entry.term && entry.definition && entry.topic)
    assert.equal(entry.areaTitle, unit1GlossaryAreas[entry.section[0]], entry.term)
    assert.equal(entry.lesson, undefined, entry.term)
  }
})

test("each Unit 1 example has a paper series and question reference", () => {
  const used = new Set()
  for (const { exam, term } of entries) {
    if (!exam) continue
    assert.match(exam.series, /^(January|June) 20\d{2}$/, term)
    assert.match(exam.question, /^Q\d+\([a-z]\)(?:\([ivx]+\))?$/, term)
    assert.ok(exam.prompt && exam.prompt === examples[exam.id], term)
    used.add(exam.id)
  }
  assert.deepEqual([...used].sort(), Object.keys(examples).sort())
  assert.equal(entries.find(({ term }) => term === "Rounding").exam.question, "Q2(e)(i)")
  assert.ok(entries.find(({ term }) => term === "Inheritance").exam.optionalPoint)
  assert.equal(entries.find(({ term }) => term === "WHEN").exam, null)
})

test("Unit 1 search works for topic names, topic aliases and specialised terms", () => {
  const terms = (text) => {
    const query = normaliseGlossaryText(text).split(" ").filter(Boolean)
    return entries.filter((entry) => glossaryMatches(glossarySearchWords(entry), query)).map(({ term }) => term)
  }
  for (const [query, expected] of [
    ["data structures", ["Array", "Stack", "Queue", "Record"]],
    ["object orientated programming", ["Class", "Encapsulation", "Polymorphism"]],
    ["OOP", ["Object", "Inheritance"]],
    ["control structures while", ["WHILE loop"]],
    ["data validation", ["Length check", "Range check"]],
  ]) {
    assert.ok(expected.every((term) => terms(query).includes(term)), query)
  }
  assert.deepEqual(terms("C#"), ["C#"])
  assert.deepEqual(terms("not a topic at all"), [])
})
