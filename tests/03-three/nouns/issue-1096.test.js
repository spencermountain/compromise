import test from 'tape'
import nlp from '../lib.js'

test('#1096 - date prepositional phrase', t => {
  const nouns = nlp('my favorite time of the year').nouns().out('array')
  t.deepEqual(nouns, ['my favorite time', 'the year'])
  t.end()
})
