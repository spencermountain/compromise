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
