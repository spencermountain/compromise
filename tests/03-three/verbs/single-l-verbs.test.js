import test from 'tape'
import nlp from '../lib.js'
const here = '[three/verbs/single-l-verbs] '

test('single-l verbs, to past tense:', function (t) {
  const arr = [
    ['they fulfil it', 'they fulfilled it'],
    ['they enrol students', 'they enrolled students'],
    ['they instil confidence', 'they instilled confidence'],
    ['they distil water', 'they distilled water'],
    ['they annul it', 'they annulled it'],
    ['they imperil it', 'they imperiled it'],
    // the double-l spellings keep working
    ['they fulfill it', 'they fulfilled it'],
    ['they enroll students', 'they enrolled students'],
    ['they instill confidence', 'they instilled confidence'],
    ['they distill water', 'they distilled water'],
  ]
  arr.forEach(([str, want]) => {
    const doc = nlp(str)
    doc.verbs().toPastTense()
    t.equal(doc.text(), want, here + str)
  })
  t.end()
})

test('single-l verbs, to gerund:', function (t) {
  const arr = [
    ['they fulfil it', 'they are fulfilling it'],
    ['they enrol students', 'they are enrolling students'],
    ['they instil confidence', 'they are instilling confidence'],
    ['they distil water', 'they are distilling water'],
    ['they annul it', 'they are annulling it'],
    ['they imperil it', 'they are imperiling it'],
    // the double-l spellings keep working
    ['they fulfill it', 'they are fulfilling it'],
    ['they enroll students', 'they are enrolling students'],
  ]
  arr.forEach(([str, want]) => {
    const doc = nlp(str)
    doc.verbs().toGerund()
    t.equal(doc.text(), want, here + str)
  })
  t.end()
})

test('single-l verbs, forms and back:', function (t) {
  const { conjugate, toInfinitive } = nlp.methods().two.transform.verb
  const model = nlp.model()
  const arr = [
    ['fulfil', 'fulfilled', 'fulfilling'],
    ['enrol', 'enrolled', 'enrolling'],
    ['instil', 'instilled', 'instilling'],
    ['distil', 'distilled', 'distilling'],
    ['annul', 'annulled', 'annulling'],
    ['imperil', 'imperiled', 'imperiling'],
  ]
  arr.forEach(([inf, past, gerund]) => {
    const res = conjugate(inf, model)
    t.equal(res.PastTense, past, here + inf + ' past')
    t.equal(res.Gerund, gerund, here + inf + ' gerund')
  })
  t.equal(toInfinitive('annulling', model, 'Gerund'), 'annul', here + 'annulling')
  t.equal(toInfinitive('imperiling', model, 'Gerund'), 'imperil', here + 'imperiling')
  t.end()
})
