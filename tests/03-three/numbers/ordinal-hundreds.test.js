import test from 'tape'
import nlp from '../lib.js'
const here = '[three/numbers/ordinal-hundreds] '

const getNumber = str => (nlp(str).numbers().json()[0].number || {}).num

// 'one hundred third' is 103rd, not a hundredth
test('ordinals over one hundred', function (t) {
  const arr = [
    ['he came one hundred third', 'he came 103rd', 'he came one hundred and fourth'],
    ['she finished one thousand two hundred fifth', 'she finished 1205th', 'she finished one thousand two hundred and sixth'],
    ['one hundred twenty-third', '123rd', 'one hundred and twenty fourth'],
    ['a hundred ninth', '109th', 'one hundred and tenth'],
    ['it was one thousand one hundredth', 'it was 1100th', 'it was one thousand one hundred and first'],
    ['the one hundred twenty-fifth of its kind', 'the 125th of its kind', 'the one hundred and twenty sixth of its kind'],
  ]
  arr.forEach(a => {
    const [str, num, next] = a
    t.equal(nlp(str).has('#Fraction'), false, here + 'no fraction: ' + str)

    let doc = nlp(str)
    doc.numbers().toNumber()
    t.equal(doc.text(), num, here + 'toNumber: ' + str)

    doc = nlp(str)
    doc.numbers().increment()
    t.equal(doc.text(), next, here + 'increment: ' + str)
  })
  t.end()
})

// with and without 'and', one hundred and first to one thousand three hundredth
test('text ordinals parse back', function (t) {
  const wrong = []
  for (let i = 101; i <= 1300; i += 1) {
    const doc = nlp(String(i) + 'th')
    doc.numbers().toText()
    const str = doc.text()
    // 'one hundred second' is a duration
    if (/ second$/.test(str)) {
      continue
    }
    [str, str.replace(' and ', ' ')].forEach(txt => {
      if (i !== 1000 && getNumber(txt) !== i) {
        wrong.push(txt)
      }
    })
  }
  t.deepEqual(wrong, [], here + 'ordinals from 101st to 1300th')
  t.end()
})

test('still fractions', function (t) {
  const arr = [
    ['one twenty fifth', 0.04],
    ['one hundredth', 0.01],
    ['one two hundredth', 0.005],
    ['one hundred thousandth', 0.00001],
    ['one hundred twenty-fifth of a second', 0.008],
    ['the one hundredth of a percent', 0.01],
  ]
  arr.forEach(a => {
    const [str, num] = a
    t.equal(nlp(str).has('#Fraction'), true, here + 'fraction: ' + str)
    t.equal(getNumber(str), num, here + str)
  })
  t.end()
})
