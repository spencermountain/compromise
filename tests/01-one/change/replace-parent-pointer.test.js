import test from 'tape'
import nlp from '../lib.js'
const here = '[one/change/replace-parent-pointer] '

// replacing or removing a view's last word should not stretch it to the end of the sentence
test('replace - parent view keeps its end after a sub-match replaceWith', function (t) {
  const doc = nlp('the builder built a house')
  const m = doc.match('the builder')
  m.match('builder').replaceWith('builders')
  t.equal(m.text(), 'the builders', here + 'replaceWith last word')
  t.equal(doc.text(), 'the builders built a house', here + 'document')

  const m2 = doc.match('built a')
  m2.match('a').remove()
  // a parent view cannot know how many terms a plain remove() took, but it stays in its sentence
  t.equal(m2.text(), 'built house', here + 'remove last word')
  t.equal(doc.text(), 'the builders built house', here + 'document after remove')
  t.end()
})
