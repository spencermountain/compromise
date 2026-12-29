import test from 'tape'
import nlp from '../lib.js'
const here = '[three/toplural-selection] '

// the view returned by toPlural() should point at the changed nouns only
test('nouns - toPlural() returns the changed nouns', function (t) {
  let doc = nlp('the builder built a house')
  t.equal(doc.nouns().toPlural().text(), 'the builders houses', here + 'returned selection')
  t.equal(doc.text(), 'the builders built houses', here + 'document')
  doc = nlp('the dog saw a house')
  t.equal(doc.nouns().toPlural().text(), 'the dogs houses', here + 'returned selection 2')
  doc = nlp('the builder built a house')
  t.equal(doc.nouns().eq(0).toPlural().text(), 'the builders', here + 'first noun only')
  t.end()
})
