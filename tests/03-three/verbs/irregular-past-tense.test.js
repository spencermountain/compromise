import test from 'tape'
import nlp from '../lib.js'
const here = '[three/verbs/irregular-past-tense] '

const convert = (str, method) => {
  const doc = nlp(str)
  doc.verbs()[method]()
  return doc.text()
}

test('irregular past-tense forms are tagged in a sentence', function (t) {
  const arr = [
    ['a disaster befell the town', 'befell'],
    ['he forbore to comment', 'forbore'],
    ['he forswore violence', 'forswore'],
    ['she interwove the threads', 'interwove'],
    ['she outdid herself', 'outdid'],
    ['she outran the others', 'outran'],
    ['he outshone his rivals', 'outshone'],
    ['she outthought them', 'outthought'],
    ['he overdid it', 'overdid'],
    ['rebels overran the city', 'overran'],
    ['they partook of the meal', 'partook'],
    ['he smote the rock', 'smote'],
    ['he strode across the room', 'strode'],
    ['she trod on the glass', 'trod'],
    ['the wall withstood the storm', 'withstood'],
  ]
  arr.forEach(a => {
    const [str, word] = a
    const m = nlp(str).match(word)
    t.equal(m.has('#PastTense'), true, here + 'past-tense: ' + word)
    t.equal(m.has('#Infinitive'), false, here + 'not infinitive: ' + word)
  })
  t.end()
})

test('irregular past-tense forms change tense', function (t) {
  const arr = [
    ['he strode across the room', 'he strides across the room', 'he will stride across the room'],
    ['she trod on the glass', 'she treads on the glass', 'she will tread on the glass'],
    ['she outran the others', 'she outruns the others', 'she will outrun the others'],
    ['he overdid it', 'he overdoes it', 'he will overdo it'],
    ['she outdid herself', 'she outdoes herself', 'she will outdo herself'],
    ['they partook of the meal', 'they partake of the meal', 'they will partake of the meal'],
    ['the wall withstood the storm', 'the wall withstands the storm', 'the wall will withstand the storm'],
    ['rebels overran the city', 'rebels overrun the city', 'rebels will overrun the city'],
    ['he smote the rock', 'he smites the rock', 'he will smite the rock'],
  ]
  arr.forEach(a => {
    const [str, present, future] = a
    t.equal(convert(str, 'toPresentTense'), present, here + 'present: ' + str)
    t.equal(convert(str, 'toFutureTense'), future, here + 'future: ' + str)
    t.equal(convert(str, 'toPastTense'), str, here + 'past stays: ' + str)
  })
  t.end()
})

test('noun readings of stride, tread and overrun remain', function (t) {
  const arr = [
    ['he took it in stride', 'stride'],
    ['she made great strides', 'strides'],
    ['the tread of the tire', 'tread'],
    ['the treads were worn', 'treads'],
    ['a cost overrun', 'overrun'],
    ['the cost overruns were huge', 'overruns'],
  ]
  arr.forEach(a => {
    const [str, word] = a
    t.equal(nlp(str).match(word).has('#Noun'), true, here + 'noun: ' + str)
  })
  t.end()
})
