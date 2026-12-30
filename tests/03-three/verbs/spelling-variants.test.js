import test from 'tape'
import nlp from '../lib.js'
const here = '[three/verbs/spelling-variants] '

test('irregular -t pasts find their infinitive:', function (t) {
  const arr = [
    ['learnt', 'learn'],
    ['spelt', 'spell'],
    ['spoilt', 'spoil'],
    ['smelt', 'smell'],
    ['dwelt', 'dwell'],
    ['leant', 'lean'],
    ['dreamt', 'dream'],
    ['spilt', 'spill'],
    ['focussed', 'focus'],
  ]
  arr.forEach(([past, inf]) => {
    t.equal(nlp(past).verbs().toInfinitive().text(), inf, here + past)
    t.equal(nlp('they ' + past + ' it').verbs().toInfinitive().text(), inf, here + 'they ' + past + ' it')
  })
  // the -ed spelling is still the generated one
  const doc = nlp('they learnt it')
  doc.verbs().toInfinitive()
  doc.verbs().toPastTense()
  t.equal(doc.text(), 'they learned it', here + 'learn -> learned')
  t.end()
})

test('both spellings conjugate to the american form:', function (t) {
  const arr = [
    ['they travelled far', 'toGerund', 'they are traveling far'],
    ['they traveled far', 'toGerund', 'they are traveling far'],
    ['she is travelling', 'toPastTense', 'she was travelling'],
    ['she is traveling', 'toPastTense', 'she was traveling'],
    ['he labelled it', 'toGerund', 'he is labeling it'],
    ['he labeled it', 'toGerund', 'he is labeling it'],
    ['she leveled up', 'toPastParticiple', 'she has leveled up'],
    ['he dialled in', 'toGerund', 'he is dialing in'],
    ['he dialed in', 'toGerund', 'he is dialing in'],
    ['he focussed on it', 'toGerund', 'he is focusing on it'],
    ['they worshiped it', 'toGerund', 'they are worshiping it'],
    // mandatory doublings are untouched
    ['he stopped', 'toGerund', 'he is stopping'],
    ['he referred', 'toGerund', 'he is referring'],
    ['he visited', 'toGerund', 'he is visiting'],
    ['he hoped', 'toGerund', 'he is hoping'],
  ]
  arr.forEach(([str, method, want]) => {
    const doc = nlp(str)
    doc.verbs()[method]()
    t.equal(doc.text(), want, here + str)
  })
  t.end()
})

test('british -ised adjectives match the -ized ones:', function (t) {
  const arr = ['organised', 'organized', 'authorised', 'authorized', 'specialised', 'specialized']
  arr.forEach(w => {
    t.equal(nlp('a very ' + w + ' team').match('#Adjective').text(), w, here + w)
  })
  t.end()
})
