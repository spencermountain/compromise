import test from 'tape'
import nlp from '../lib.js'
const here = '[two/postTagger/government-country] '

test('country after government of', t => {
  const doc = nlp('government of canada')
  const canada = doc.match('canada')

  t.equal(doc.match('government of #Country').found, true, here + 'country match')
  t.equal(canada.has('#Country'), true, here + 'keeps country tag')
  t.equal(canada.has('#Place'), true, here + 'keeps place tag')
  t.equal(canada.has('#Organization'), false, here + 'is not an organization')
  t.end()
})
