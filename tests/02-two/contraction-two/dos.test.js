import test from 'tape'
import nlp from '../lib.js'
const here = '[two/contraction-two/dos] '

test('a huge one-sentence contraction string does not hang', function (t) {
  // One sentence of many contractions with no terminator used to drive the
  // pass into O(n^2). It should now return quickly instead of blocking.
  const evil = "it's ".repeat(4000)
  const t0 = Date.now()
  nlp(evil)
  const ms = Date.now() - t0
  t.ok(ms < 2000, here + 'parsed a 4000-contraction sentence in ' + ms + 'ms')
  t.end()
})

test('normal contractions are unaffected', function (t) {
  const doc = nlp(`he's cool and they're here`)
  t.equal(doc.text(), `he's cool and they're here`, here + 'text round-trips')
  t.equal(doc.contractions().length, 2, here + 'both contractions found')
  t.end()
})
