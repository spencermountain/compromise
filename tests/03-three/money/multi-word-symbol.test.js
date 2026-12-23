import test from 'tape'
import nlp from '../lib.js'
const here = '[three/money/multi-word-symbol] '

const run = (str, fn) => {
  const doc = nlp(str)
  fn(doc.money())
  return doc.text()
}

// the grouping mark depends on the runtime's locale
const nice = num => num.toLocaleString()

test('conversions keep the symbol of a multi-word amount:', function (t) {
  const arr = [
    // [input, toNumber, toLocaleString]
    ['it cost $1.5 million last year', 'it cost $1500000 last year', 'it cost $' + nice(1500000) + ' last year'],
    ['the £3 million house.', 'the £3000000 house.', 'the £' + nice(3000000) + ' house.'],
    ['nearly €2.5 billion', 'nearly €2500000000', 'nearly €' + nice(2500000000)],
    ['lost -$2 million today', 'lost -$2000000 today', 'lost -$' + nice(2000000) + ' today'],
    ['lost minus $2 million', 'lost -$2000000', 'lost -$' + nice(2000000)],
    [
      'from $5 million to $10 million',
      'from $5000000 to $10000000',
      'from $' + nice(5000000) + ' to $' + nice(10000000),
    ],
    ['$2 and a half million', '$2500000', '$' + nice(2500000)],
    ['$2 million CAD', '$2000000 CAD', '$' + nice(2000000) + ' CAD'],
    ['$2 million USD', '$2000000 USD', '$' + nice(2000000) + ' USD'],
    // no symbol
    ['two million dollars', '2000000 dollars', nice(2000000) + ' dollars'],
  ]
  arr.forEach(([str, num, locale]) => {
    t.equal(run(str, m => m.toNumber()), num, here + 'toNumber ' + str)
    t.equal(run(str, m => m.toLocaleString()), locale, here + 'toLocaleString ' + str)
  })
  t.equal(run('owes -$5000', m => m.toLocaleString()), 'owes -$' + nice(5000), here + 'minus goes before the symbol')
  t.end()
})

test('a written currency is not repeated:', function (t) {
  const arr = [
    '$3 million dollars',
    '$3 million bucks',
    '$3 million US dollars',
    '$3 million Canadian dollars',
    '$3 million Hong Kong dollars',
    '$3 million in US dollars',
    '$3 million in Hong Kong dollars',
    '$3 million worth of Hong Kong dollars',
    '€3 million euros',
    '€3 million euro deal',
    '£3 million pounds',
    '£3 million pounds sterling',
    '£3 million British pounds',
  ]
  arr.forEach(str => {
    const words = str.replace(/^.3 million /, '')
    t.equal(run(str, m => m.toNumber()), '3000000 ' + words, here + 'toNumber ' + str)
    t.equal(run(str, m => m.add(1000000)), 'four million ' + words, here + 'add ' + str)
  })
  t.equal(run('$3 million dollar bills', m => m.toNumber()), '3000000 dollar bills', here + 'dollar bills')
  t.equal(run('$2 and a half million dollars', m => m.toNumber()), '2500000 dollars', here + 'half a million')
  const doc = nlp('it cost £3 million pounds')
  doc.money().add(1000000)
  t.deepEqual(doc.money().parse(), [{ currency: 'pound', num: 4000000 }], here + 'parse')
  t.end()
})

test('arithmetic keeps the currency of a multi-word amount:', function (t) {
  const arr = [
    ['it cost $1.5 million', m => m.add(500000), 'it cost two million dollars'],
    ['it cost £3 thousand', m => m.subtract(1000), 'it cost two thousand pounds'],
    ['it cost $3 thousand', m => m.set(1), 'it cost one dollar'],
  ]
  arr.forEach(([str, fn, want]) => {
    t.equal(run(str, fn), want, here + str)
  })
  const doc = nlp('it cost $1.5 million')
  doc.money().toNumber()
  t.deepEqual(doc.money().parse(), [{ currency: 'dollar', num: 1500000 }], here + 'still money')
  t.end()
})

test('numbers() keeps the symbol, too:', function (t) {
  const doc = nlp('it cost $1.5 million')
  t.equal(doc.numbers().json()[0].number.prefix, '$', here + 'json prefix')
  doc.numbers().toLocaleString()
  t.equal(doc.text(), 'it cost $' + nice(1500000), here + 'toLocaleString')
  t.equal(nlp('$1 million').numbers().toOrdinal().text(), 'one millionth dollar', here + 'toOrdinal')
  t.equal(nlp('1.5 million people').numbers().toNumber().text(), '1500000', here + 'no symbol')
  t.end()
})
