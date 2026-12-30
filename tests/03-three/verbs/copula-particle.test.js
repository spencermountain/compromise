import test from 'tape'
import nlp from '../lib.js'
const here = '[three/copula-particle] '

// 'is on' is tagged as a phrasal verb, but only 'is' has a tense
test(here + 'tense', t => {
  const arr = [
    // [present, past, future]
    ['the book is on', 'the book was on', 'the book will be on'],
    ['the light is off', 'the light was off', 'the light will be off'],
    ['he is in', 'he was in', 'he will be in'],
    ['I am in', 'I was in', 'I will be in'],
    ['they are down', 'they were down', 'they will be down'],
    ['the kids are up', 'the kids were up', 'the kids will be up'],
    ['the dishes are for?', 'the dishes were for?', 'the dishes will be for?'],
  ]
  arr.forEach(([present, past, future]) => {
    const convert = (str, method) => {
      const doc = nlp(str)
      doc.verbs()[method]()
      return doc.text()
    }
    t.equal(convert(present, 'toPastTense'), past, here + 'present to past: ' + present)
    t.equal(convert(present, 'toPresentTense'), present, here + 'present to present: ' + present)
    t.equal(convert(present, 'toFutureTense'), future, here + 'present to future: ' + present)
    t.equal(convert(past, 'toPresentTense'), present, here + 'past to present: ' + past)
    t.equal(convert(past, 'toFutureTense'), future, here + 'past to future: ' + past)
  })
  t.end()
})

test(here + 'other forms', t => {
  const arr = [
    ['the light is off', 'toNegative', 'the light is not off'],
    ['the light is off', 'toInfinitive', 'the light be off'],
    ['the light is off', 'toGerund', 'the light is being off'],
    ['the light is off', 'toPastParticiple', 'the light has been off'],
    ['the light has been off', 'toPresentTense', 'the light has been off'],
    ['he will be off', 'toGerund', 'he is being off'],
    // real phrasal verbs keep their particle
    ['the lights went on', 'toFutureTense', 'the lights will go on'],
    ['he turned it on and walked in', 'toPresentTense', 'he turns it on and walks in'],
  ]
  arr.forEach(([str, method, want]) => {
    const doc = nlp(str)
    doc.verbs()[method]()
    t.equal(doc.text(), want, here + method + ': ' + str)
  })
  const { verb } = nlp('the light is off').verbs().json()[0]
  t.equal(verb.root, 'is', here + 'root')
  t.equal(verb.infinitive, 'be', here + 'infinitive')
  t.end()
})
