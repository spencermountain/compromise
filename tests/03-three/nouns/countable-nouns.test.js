import test from 'tape'
import nlp from '../lib.js'
const here = '[three/nouns/countable-nouns] '

test('countable nouns:', function (t) {
  const arr = [
    ['acid', 'acids'],
    ['amnesty', 'amnesties'],
    ['commentary', 'commentaries'],
    ['currency', 'currencies'],
    ['dynasty', 'dynasties'],
    ['history', 'histories'],
    ['interstate', 'interstates'],
    ['kindergarten', 'kindergartens'],
    ['liver', 'livers'],
    ['preamble', 'preambles'],
    ['pretense', 'pretenses'],
    ['senate', 'senates'],
    ['treatise', 'treatises'],
    ['tyranny', 'tyrannies'],
    ['vernacular', 'vernaculars'],
  ]
  arr.forEach(([one, many]) => {
    let doc = nlp(`the ${one}`)
    t.equal(doc.nouns().isSingular().found, true, here + 'is-singular ' + one)
    doc.nouns().toPlural()
    t.equal(doc.text(), `the ${many}`, here + one)
    doc = nlp(`the ${many}`)
    t.equal(doc.nouns().isPlural().found, true, here + 'is-plural ' + many)
    doc.nouns().toSingular()
    t.equal(doc.text(), `the ${one}`, here + many)
  })
  t.end()
})

test('still uncountable:', function (t) {
  ;['information', 'furniture', 'money', 'homework', 'sheep', 'aircraft'].forEach(str => {
    const doc = nlp(`the ${str}`)
    doc.nouns().toPlural()
    t.equal(doc.text(), `the ${str}`, here + str)
  })
  t.end()
})
