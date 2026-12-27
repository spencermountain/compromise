import test from 'tape'
import nlp from '../lib.js'

const here = '[three/sentences/json-index] '

test('sentence json numeric index', t => {
  const sentences = nlp('She walks. He runs. They sing.').sentences()
  const all = sentences.json()
  t.equal(all.length, 3, here + 'all rows')
  ;[0, 1, 2].forEach(i => {
    let json = []
    t.doesNotThrow(() => {
      json = sentences.json(i)
    }, here + `json(${i}) does not throw`)
    t.deepEqual(json, [all[i]], here + `json(${i}) is that sentence`)
  })
  t.end()
})

test('sentence json index out of range', t => {
  let json = null
  t.doesNotThrow(() => {
    json = nlp('She walks. He runs.').sentences().json(5)
  }, here + 'does not throw')
  t.deepEqual(json, [], here + 'no rows')
  t.end()
})

test('sentence json options still apply to every sentence', t => {
  const json = nlp('She walks. He runs.').sentences().json({ normal: true, terms: false })
  t.deepEqual(json.map(o => o.normal), ['she walks.', 'he runs.'], here + 'normal')
  t.deepEqual(json.map(o => o.sentence.verb), ['walks', 'runs'], here + 'sentence data')
  t.equal(json[0].terms, undefined, here + 'no terms')
  t.end()
})
