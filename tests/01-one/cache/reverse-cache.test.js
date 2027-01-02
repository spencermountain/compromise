import test from 'tape'
import nlp from '../lib.js'

test('reverse keeps cached matches aligned without changing the source', function (t) {
  const doc = nlp('Alpha. Beta. Gamma.').cache()
  const reversed = doc.reverse()
  t.deepEqual(reversed.out('array'), ['Gamma.', 'Beta.', 'Alpha.'], 'reversed order')
  t.equal(doc.match('alpha').text(), 'Alpha.', 'source still matches first sentence')
  t.equal(reversed.match('alpha').text(), 'Alpha.', 'reversed view matches last sentence')
  t.equal(reversed.match('gamma').text(), 'Gamma.', 'reversed view matches first sentence')
  const selected = nlp('Alpha. Beta. Gamma.').cache().slice(1)
  t.equal(selected.reverse().match('beta').text(), 'Beta.', 'cached partial view')
  t.equal(nlp('').cache().reverse().text(), '', 'empty view')
  t.end()
})
