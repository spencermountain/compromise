import test from 'tape'
import nlp from '../lib.js'
const here = '[three/misc/transform-case] '

// every transform keeps the case of the word it changes, the same way
test('verbs keep their case in every tense', function (t) {
  const arr = [
    ['He WALKS fast.', 'toPastTense', 'He WALKED fast.'],
    ['He WALKS fast.', 'toFutureTense', 'He will WALK fast.'],
    ['He WALKS fast.', 'toGerund', 'He is WALKING fast.'],
    ['He WALKS fast.', 'toPastParticiple', 'He has WALKED fast.'],
    ['He WALKS fast.', 'toInfinitive', 'He WALK fast.'],
    ['He WALKS fast.', 'toNegative', 'He does not WALK fast.'],
    ['HE WALKED HOME', 'toPresentTense', 'HE WALKS HOME'],
    ['HE WALKED HOME', 'toFutureTense', 'HE WILL WALK HOME'],
    // phrasal verbs
    ['Dogs Look After Kids', 'toPastTense', 'Dogs Looked After Kids'],
    ['Dogs Look After Kids', 'toGerund', 'Dogs are Looking After Kids'],
    ['Dogs Look After Kids', 'toFutureTense', 'Dogs will Look After Kids'],
    ['Dogs Look After Kids', 'toPastParticiple', 'Dogs have Looked After Kids'],
    ['Dogs Look After Kids', 'toNegative', 'Dogs do not Look After Kids'],
  ]
  arr.forEach(([str, method, want]) => {
    const doc = nlp(str)
    doc.verbs()[method]()
    t.equal(doc.text(), want, here + method + ': ' + str)
  })
  t.end()
})

test('adjectives keep their case', function (t) {
  const arr = [
    ['the QUICK fox', 'toSuperlative', 'the QUICKEST fox'],
    ['the QUICK fox', 'toComparative', 'the QUICKER fox'],
    ['Quick', 'toSuperlative', 'Quickest'],
    ['quick', 'toSuperlative', 'quickest'],
  ]
  arr.forEach(([str, method, want]) => {
    const doc = nlp(str)
    doc.adjectives()[method]()
    t.equal(doc.text(), want, here + method + ': ' + str)
  })
  t.end()
})

test('nouns and numbers keep their case', function (t) {
  const arr = [
    ['THE DOGS BARKED', 'nouns', 'toSingular', 'THE DOG BARKED'],
    ['The Dogs barked', 'nouns', 'toSingular', 'The Dog barked'],
    ['Sports Cars are fast.', 'nouns', 'toSingular', 'Sports Car is fast.'],
    ['I have 2 DOGS.', 'numbers', 'decrement', 'I have 1 DOG.'],
    ['I have 2 dogs.', 'numbers', 'decrement', 'I have 1 dog.'],
    ['Two Dogs ran', 'numbers', 'toNumber', '2 Dogs ran'],
    ['I bought THREE DOGS', 'numbers', 'toNumber', 'I bought 3 DOGS'],
    ['I bought THREE DOGS', 'numbers', 'increment', 'I bought FOUR DOGS'],
    ['TWENTY-ONE dogs', 'numbers', 'increment', 'TWENTY-TWO dogs'],
    // an all-caps noun is not an acronym to pluralize again
    ['I have 2 CATS here', 'numbers', 'increment', 'I have 3 CATS here'],
    ['I have 2 DOGS', 'numbers', 'decrement', 'I have 1 DOG'],
    ['three APIs', 'numbers', 'increment', 'four APIs'],
    ['two CDs', 'numbers', 'increment', 'three CDs'],
    ['one bus', 'numbers', 'increment', 'two buses'],
  ]
  arr.forEach(([str, sel, method, want]) => {
    const doc = nlp(str)
    doc[sel]()[method]()
    t.equal(doc.text(), want, here + sel + '.' + method + ': ' + str)
  })
  t.end()
})

test('transforms keep the punctuation around the word', function (t) {
  const arr = [
    ['he "walked" home', 'verbs', 'toPresentTense', 'he "walks" home'],
    ['he (walked) home', 'verbs', 'toFutureTense', 'he (will walk) home'],
    ['he walked, then ran', 'verbs', 'toPresentTense', 'he walks, then runs'],
    ['he walked!', 'verbs', 'toGerund', 'he is walking!'],
    ['she "sells" seashells.', 'verbs', 'toPastTense', 'she "sold" seashells.'],
    ['a "quick" fox', 'adjectives', 'toComparative', 'a "quicker" fox'],
    ['the quick, brown fox', 'adjectives', 'toAdverb', 'the quickly, brownly fox'],
    ['I have "2" dogs.', 'numbers', 'toText', 'I have "two" dogs.'],
    ['"2 dogs" ran', 'numbers', 'toText', '"two dogs" ran'],
    ['(2 dogs) ran', 'numbers', 'toText', '(two dogs) ran'],
    ['(2 dogs) ran', 'numbers', 'increment', '(3 dogs) ran'],
    ['[two] dogs ran', 'numbers', 'toNumber', '[2] dogs ran'],
    ['the (dog) ran', 'nouns', 'toPlural', 'the (dogs) ran'],
    ['well-fed dogs', 'nouns', 'toSingular', 'well-fed dog'],
    ['I like "dogs", and cats.', 'nouns', 'toSingular', 'I like "a dog", and a cat.'],
  ]
  arr.forEach(([str, sel, method, want]) => {
    const doc = nlp(str)
    doc[sel]()[method]()
    t.equal(doc.text(), want, here + sel + '.' + method + ': ' + str)
  })
  t.end()
})
