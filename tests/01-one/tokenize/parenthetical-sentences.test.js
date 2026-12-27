import test from 'tape'
import nlp from '../lib.js'

const here = '[one/tokenize/parenthetical-sentences] '

test('multiple sentence marks inside parentheses', t => {
  const str = 'outer (first! second? third.) tail.'
  const doc = nlp(str)
  t.equal(doc.length, 1, here + 'keeps the outer sentence together')
  t.equal(doc.text(), str, here + 'preserves the text')
  t.end()
})

test('a closing quote or paren can end the sentence', function (t) {
  const arr = [
    [`Descartes famously said, "I think therefore I am." `, `I think Descartes is wrong.`],
    [`Descartes famously said cool things (well, he didn't say super cool things actually. But whatever.) `, `I believe Descartes is wrong.`],
    [`Descartes famously said "Yo!" `, `I agree.`],
    [`He said “Stop!” `, `She ran.`],
    [`She left (he said "no." Then he cried.) `, `It rained.`],
    // still one sentence
    [`Descartes famously said "Yo!" and I agree.`],
    [`"No!" John said.`],
    [`He works at Acme (formerly Foo Inc.) John said.`],
    [`He is in the (U.S.) Army.`],
  ]
  arr.forEach(want => {
    t.deepEqual(nlp.tokenize(want.join('')).out('array'), want.map(s => s.trim()), here + want.join(''))
  })
  t.end()
})
