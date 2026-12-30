import test from 'tape'
import nlp from '../lib.js'
const here = '[three/nouns/contracted-nouns] '

test('toPlural + toSingular of a noun in a contraction:', function (t) {
  const arr = [
    [`the dog's weak`, `the dogs are weak`, `the dog is weak`],
    [`the dog’s weak`, `the dogs are weak`, `the dog is weak`],
    [`the dog's barking`, `the dogs are barking`, `the dog is barking`],
    [`the box's empty`, `the boxes are empty`, `the box is empty`],
    [`the party's over`, `the parties are over`, `the party is over`],
    [`the child's asleep`, `the children are asleep`, `the child is asleep`],
    [`the dog's been bad`, `the dogs have been bad`, `the dog has been bad`],
    [`a dog's outside`, `dogs are outside`, `a dog is outside`],
    [`this dog's great`, `these dogs are great`, `this dog is great`],
    [`the big dog's asleep`, `the big dogs are asleep`, `the big dog is asleep`],
    [`the police officer's here`, `the police officers are here`, `the police officer is here`],
    [`the dog'll bark`, `the dogs will bark`, `the dog will bark`],
    [`the dog'd bark`, `the dogs would bark`, `the dog would bark`],
  ]
  arr.forEach(([str, many, one]) => {
    const doc = nlp(str)
    doc.nouns().toPlural()
    t.equal(doc.text(), many, here + 'plural: ' + str)
    doc.nouns().toSingular()
    t.equal(doc.text(), one, here + 'singular: ' + many)
  })
  t.end()
})

test('toSingular of a plural noun in a contraction:', function (t) {
  const arr = [
    [`the men's here`, `the man is here`],
    [`the dogs're barking`, `the dog is barking`],
    [`the dogs've eaten`, `the dog has eaten`],
  ]
  arr.forEach(([str, want]) => {
    const doc = nlp(str)
    doc.nouns().toSingular()
    t.equal(doc.text(), want, here + str)
  })
  t.end()
})

test('possessives and units stay as they are:', function (t) {
  const arr = [`the dog's bowl`, `the children's room`, `it was 10km away`]
  arr.forEach(str => {
    const doc = nlp(str)
    doc.nouns().toPlural().nouns().toSingular()
    t.equal(doc.text(), str, here + str)
  })
  t.end()
})
