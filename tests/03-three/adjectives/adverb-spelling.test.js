import test from 'tape'
import nlp from '../lib.js'
const here = '[three/adjectives/adverb-spelling] '

test('adverb spelling:', function (t) {
  const { toAdverb } = nlp.methods().two.transform.adjective
  const arr = [
    ['full', 'fully'],
    ['dull', 'dully'],
    ['shrill', 'shrilly'],
    ['true', 'truly'],
    ['due', 'duly'],
    ['undue', 'unduly'],
    ['eerie', 'eerily'],
    ['cool', 'coolly'],
    ['sly', 'slyly'],
    ['wry', 'wryly'],
    // unchanged
    ['cruel', 'cruelly'],
    ['friendly', 'friendly'],
    ['whole', 'wholly'],
    ['blue', 'bluely'],
  ]
  arr.forEach(([adj, adv]) => {
    t.equal(toAdverb(adj), adv, here + adj)
  })
  t.end()
})

test('adverb spelling, and back:', function (t) {
  const arr = [
    ['dully', 'dull'],
    ['shrilly', 'shrill'],
    ['eerily', 'eerie'],
    ['coolly', 'cool'],
    ['slyly', 'sly'],
    ['wryly', 'wry'],
  ]
  arr.forEach(([adv, adj]) => {
    const doc = nlp(adv).tag('Adverb').compute('root')
    t.equal(doc.docs[0][0].root, adj, here + adv)
  })
  t.end()
})
