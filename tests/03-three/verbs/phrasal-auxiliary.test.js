import test from 'tape'
import nlp from '../lib.js'
const here = '[three/verbs/phrasal-auxiliary] '

const convert = (str, method) => {
  const doc = nlp(str)
  doc.verbs()[method]()
  return doc.text()
}

// 'got up', 'have it' - the first word is the verb, not a helper
test('got, have and did before a particle', function (t) {
  const arr = [
    ['he got up early', 'he got up early', 'he gets up early', 'he will get up early', 'he is getting up early'],
    ['they got back late', 'they got back late', 'they get back late', 'they will get back late', 'they are getting back late'],
    ['she got off the bus', 'she got off the bus', 'she gets off the bus', 'she will get off the bus', 'she is getting off the bus'],
    ['I have it', 'I had it', 'I have it', 'I will have it', 'I am having it'],
    ['she has it here', 'she had it here', 'she has it here', 'she will have it here', 'she is having it here'],
    ['they had it', 'they had it', 'they have it', 'they will have it', 'they are having it'],
    ['he did over the kitchen', 'he did over the kitchen', 'he does over the kitchen', 'he will do over the kitchen', 'he is doing over the kitchen'],
  ]
  arr.forEach(a => {
    const [str, past, present, future, gerund] = a
    t.equal(convert(str, 'toPastTense'), past, here + 'past: ' + str)
    t.equal(convert(str, 'toPresentTense'), present, here + 'present: ' + str)
    t.equal(convert(str, 'toFutureTense'), future, here + 'future: ' + str)
    t.equal(convert(str, 'toGerund'), gerund, here + 'gerund: ' + str)
  })
  t.end()
})

test('participle and infinitive of got up', function (t) {
  const arr = [
    ['they got up early', 'they have gotten up early', 'they get up early'],
    ['I have it', 'I have had it', 'I have it'],
    ['we had it here', 'we have had it here', 'we have it here'],
  ]
  arr.forEach(a => {
    const [str, participle, infinitive] = a
    t.equal(convert(str, 'toPastParticiple'), participle, here + 'participle: ' + str)
    t.equal(convert(str, 'toInfinitive'), infinitive, here + 'infinitive: ' + str)
  })
  t.end()
})

test('auxiliaries stay auxiliaries', function (t) {
  const arr = [
    ['i have to go', '#Pronoun #Auxiliary to #Verb'],
    ['she had to leave early', '#Pronoun #Auxiliary to #Verb #Adverb'],
    ['you do not have to pay', '#Pronoun #Auxiliary not have to #Verb'],
    ['they have already had it', '#Pronoun #Auxiliary #Adverb #PastTense it'],
    ['he had walked home', '#Pronoun #Auxiliary #PastTense .'],
    ['she did get up', '#Pronoun #Auxiliary #Verb #Particle'],
  ]
  arr.forEach(a => {
    const [str, reg] = a
    t.equal(nlp(str).match(reg).text(), str, here + str)
  })
  t.end()
})
