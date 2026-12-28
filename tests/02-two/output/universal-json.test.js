import test from 'tape'
import nlp from '../lib.js'
const here = '[two/output/universal-json] '

test(here + 'json option computes universal tags', t => {
  const json = nlp('the cat sat quickly. who left?').json({ universal: true })
  t.deepEqual(json[0].universal, ['DET', 'NOUN', 'VERB', 'ADV'], 'one tag per term')
  t.deepEqual(json[1].universal, ['PRON', 'VERB'], 'second sentence')
  t.equal(json[0].terms[0].universal, 'DET', 'terms carry the tag too')
  t.end()
})

test(here + 'json option is off by default', t => {
  const json = nlp('walk').json()
  t.equal(json[0].universal, undefined, 'no universal key')
  t.equal(json[0].terms[0].universal, undefined, 'not computed')
  t.end()
})

test(here + 'json option follows changed tags', t => {
  const doc = nlp('walk')
  t.deepEqual(doc.json({ universal: true })[0].universal, ['VERB'], 'verb')
  doc.tag('Noun')
  t.deepEqual(doc.json({ universal: true })[0].universal, ['NOUN'], 'recomputed as noun')
  t.end()
})
