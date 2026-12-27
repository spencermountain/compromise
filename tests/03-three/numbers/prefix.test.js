import test from 'tape'
import nlp from '../lib.js'
const here = '[three/numbers/prefix] '

test('prefix:', function (t) {
  const doc = nlp('it was almost $400')
  doc.values().toText()
  t.equals(doc.text(), 'it was almost four hundred dollars', here + '$400')

  t.end()
})

test('suffix:', function (t) {
  const doc = nlp('it was 400USD')
  doc.values().toText()
  t.equals(doc.text(), 'it was four hundred usd', here + '400usd')

  // doc = nlp('it was 4.5m')
  // doc.values().toText()
  // t.equals(doc.text(), 'it was four million five hundred thousand', here + '4.5m')

  // doc = nlp('i ran 25km uphill')
  // doc.values().toText()
  // t.equals(doc.text(), 'i ran twenty five km uphill', here + '25km')

  // doc = nlp('it was 400s!')
  // doc.values().toText()
  // t.equals(doc.text(), 'it was four hundred s!', here + '400s!')

  t.end()
})

test('abbreviated money:', function (t) {
  const arr = [
    ['$47.5m', 47500000, 'forty seven million five hundred thousand dollars'],
    ['$2.3M', 2300000, 'two million three hundred thousand dollars'],
    ['$5k', 5000, 'five thousand dollars'],
    ['-$5k', -5000, 'minus five thousand dollars'],
    ['£3bn', 3000000000, 'three billion pounds'],
    ['€1.5b', 1500000000, 'one billion five hundred million euros'],
  ]
  arr.forEach(([str, num, text]) => {
    const doc = nlp(`it was ${str} today`)
    t.deepEqual(doc.numbers().get(), [num], here + str + ' number')
    t.deepEqual(doc.money().get(), [num], here + str + ' money')
    doc.numbers().toText()
    t.equal(doc.text(), `it was ${text} today`, here + str + ' text')
  })
  // may be a unit
  t.deepEqual(nlp('it was 5m long').numbers().get(), [5], here + '5m')
  t.deepEqual(nlp('it was $5 today').numbers().get(), [5], here + '$5')
  t.end()
})
