import test from 'tape'
import nlp from '../lib.js'
const here = '[two/swap/cache] '

test('swap invalidates a cached document', function (t) {
  const doc = nlp('the cat sat').cache()
  doc.swap('cat', 'dog')
  t.equal(doc.text(), 'the dog sat', here + 'document text')
  t.equal(doc.has('dog'), true, here + 'replacement is matchable')
  t.equal(doc.has('cat'), false, here + 'original is absent')
  t.end()
})
