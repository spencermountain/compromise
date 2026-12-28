import test from 'tape'
import nlp from '../lib.js'
const here = '[three/numbers/unit-words] '

// toText() writes a word for symbols like '%', '$' or '°', which is not part of the number
const cases = [
  ['It rose 2.5%.', 2.5, 'It rose two point five percent.', 'It rose 2.5 percent.', 'It rose three point five percent.'],
  ['It rose 5%.', 5, 'It rose five percent.', 'It rose 5 percent.', 'It rose six percent.'],
  ['It costs $2.50.', 2.5, 'It costs two point five dollars.', 'It costs 2.5 dollars.', 'It costs three point five dollars.'],
  ['It costs €1.25.', 1.25, 'It costs one point two five euros.', 'It costs 1.25 euros.', 'It costs two point two five euros.'],
  ['It costs £3.10.', 3.1, 'It costs three point one pounds.', 'It costs 3.1 pounds.', 'It costs four point one pounds.'],
  ['It costs ₩2.5.', 2.5, 'It costs two point five won.', 'It costs 2.5 won.', 'It costs three point five won.'],
  ['It costs £1.', 1, 'It costs one pound.', 'It costs 1 pound.', 'It costs two pounds.'],
  ['It is 2.5° outside.', 2.5, 'It is two point five degrees outside.', 'It is 2.5 degrees outside.', 'It is three point five degrees outside.'],
]

test(here + 'chained calls after toText()', t => {
  cases.forEach(([input, num, text, digits, plusOne]) => {
    const doc = nlp(input)
    const numbers = doc.numbers().toText()
    t.equal(doc.text(), text, here + 'text: ' + input)
    t.deepEqual(numbers.get(), [num], here + 'value: ' + input)
    numbers.toNumber()
    t.equal(doc.text(), digits, here + 'back to digits: ' + input)
    const more = nlp(input)
    more.numbers().toText().add(1)
    t.equal(more.text(), plusOne, here + 'add: ' + input)
  })
  t.end()
})

test(here + 'a new selection after toText()', t => {
  cases.forEach(([input, num, , digits, plusOne]) => {
    const doc = nlp(input)
    doc.numbers().toText()
    t.deepEqual(doc.numbers().get(), [num], here + 'value: ' + input)
    doc.numbers().toNumber()
    t.equal(doc.text(), digits, here + 'back to digits: ' + input)
    const more = nlp(input)
    more.numbers().toText()
    more.numbers().add(1)
    t.equal(more.text(), plusOne, here + 'add: ' + input)
  })
  const doc = nlp('It rose 2.5%.')
  doc.numbers().toText()
  doc.percentages().toDecimal()
  t.equal(doc.text(), 'It rose 0.025.', here + 'percentage to decimal')
  t.end()
})

test(here + 'toText() twice returns the same', t => {
  cases.forEach(([input]) => {
    const numbers = nlp(input).numbers().toText()
    t.equal(numbers.toText().text(), numbers.text(), here + 'twice: ' + input)
  })
  t.end()
})

test(here + 'written currency words are not verbs or names', t => {
  ;['₩5', '₭5', '₡5'].forEach(amount => {
    const doc = nlp(`It costs ${amount}.`)
    doc.numbers().toText()
    t.equal(doc.match('(won|kip|colón)').has('#Currency'), true, here + 'currency: ' + amount)
    t.equal(doc.match('(won|kip|colón)').has('(#Verb|#Person)'), false, here + 'no verb or name: ' + amount)
  })
  t.end()
})

test(here + 'toLocaleString() after toText()', t => {
  cases.forEach(([input, , , digits]) => {
    const doc = nlp(input)
    doc.numbers().toText().toLocaleString()
    t.equal(doc.text(), digits, here + 'locale: ' + input)
  })
  t.end()
})

test(here + 'currency words with no plural', t => {
  ;[['¥1', 'two yen'], ['฿1', 'two baht'], ['₩1', 'two won'], ['₭1', 'two kip']].forEach(([amount, words]) => {
    const doc = nlp(`It costs ${amount}.`)
    doc.numbers().toText().add(1)
    t.equal(doc.text(), `It costs ${words}.`, here + 'add: ' + amount)
  })
  t.end()
})
