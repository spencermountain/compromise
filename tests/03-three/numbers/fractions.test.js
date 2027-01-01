import test from 'tape'
import nlp from '../lib.js'
const here = '[three/numbers/fractions] '

test('numerator-denominator parsing', function (t) {
  const arr = [
    ['1/2', 1, 2],
    ['seven out of ten apples', 7, 10],
    ['i gave him one third of a slice', 1, 3],
    ['i gave him a third of a slice', 1, 3],
    ['i gave him two fourths of a slice', 2, 4],
    ['i gave him a half of a gummy', 1, 2],
    ['i gave him three halfs of a gummy', 3, 2],
    ['3/8', 3, 8],
    ['3/8th', 3, 8],
    ['3/8ths', 3, 8],
    ['3/8s', 3, 8],
  ]
  arr.forEach(a => {
    const res = nlp(a[0]).fractions().json()[0] || {}
    t.equal((res.fraction || {}).numerator, a[1], here + 'numerator - ' + a[0])
    t.equal((res.fraction || {}).denominator, a[2], here + 'denominator - ' + a[0])
  })
  t.end()
})

test('fraction-normalize:', function (t) {
  const arr = [
    ['in 3/8ths of a minute', 'in 3/8 of a minute'],
    ['apparently, 3 out of four cats do think so', 'apparently, 3/4 cats do think so'],
    ['two thirds of a cake', '2/3 of a cake'],
  ]
  arr.forEach(a => {
    const doc = nlp(a[0])
    doc.fractions().toFraction()
    t.equal(doc.text(), a[1], here + a[1])
  })
  t.end()
})

test('parse fractions:', function (t) {
  const arr = [
    ['1000th of a parsec', '0.001 of a parsec', 0.001],
    // complex denominators
    // ['one fifty fourths', '0.018', 0.018],
    // ['one thirty third', '0.03', 0.03],
    // ['one thirty second of an inch', '0.031 of an inch', 0.031],
    // ['six thirty seconds of an inch', '0.187 of an inch', 0.187],
  ]
  arr.forEach(a => {
    const doc = nlp(a[0])
    const m = doc.fractions()
    const found = m.get()[0] || {}
    t.equal(found.decimal, a[2], here + 'parse- ' + a[0])
  })
  t.end()
})

test('numbers with fractions:', function (t) {
  const arr = [
    ['one and a half', '1.5', 1.5],
    ['two halves', '1', 1],
    ['one thousandth of a parsec', '0.001 of a parsec', 0.001],
    ['five thousandths of a foot', '0.005 of a foot', 0.005],
    // ['two hundred and twelve and one twentieth', '212.05', 212.05],
    ['a millionth of a degree', '0.000001', 0.000001],
    ['a sixteenth', '0.063', 0.063],
    ['three quarters', '0.75', 0.75],
    ['1 and a half', '1.5', 1.5],
    ['five hundredths', '0.05', 0.05],
    // ['half the team', '0.5', 0.5],
    // ['two hundred and twelve and five hundred thousandths', '212.5', 212.5],
    // ['two hundred and twelve and five hundred and one thousandths', '212.501', 212.501],
  ]

  arr.forEach(a => {
    const doc = nlp(a[0])
    const m = doc.numbers()
    const found = m.get()[0] || null
    t.equal(found, a[2], here + a[0])
    // t.equal(doc.fractions().toDecimal().text(), a[1], 'toDecimal(): ' + a[1])
  })
  t.end()
})

test('fully-ambiguous fractions', function (t) {
  // shouldn't mangle the 'second'
  const arr = [
    ['three fifths of an inch', 3, 5],
    ['thirty fifths of an inch', 30, 5],
    ['thirty five fifths of an inch', 35, 5],
    ['three hundred tenths of an inch', 300, 10],
  ]
  arr.forEach(a => {
    const doc = nlp(a[0])
    const found = doc.fractions().get()[0] || {}
    t.equal(found.numerator, a[1], here + 'numerator: ' + a[0])
    t.equal(found.denominator, a[2], here + 'denominator: ' + a[0])
  })
  t.end()
})

test('seconds-edge-case', function (t) {
  // shouldn't mangle the 'second'
  const arr = [
    ['one fifth of a book', '1/5 of a book'],
    ['thirty seconds', 'thirty seconds'],
    // ['one thirty second of an inch', '1/32 of an inch'],
    // ['three thirty secondths of an inch', '3/32 of an inch'],
  ]

  arr.forEach(a => {
    const doc = nlp(a[0])
    doc.fractions().toFraction()
    t.equal(doc.text(), a[1], here + a[1])
  })
  t.end()
})

test('fraction toText:', function (t) {
  const arr = [
    ['4/10', 'four tenths'],
    ['3/5', 'three fifths'],
    ['1/2', 'one half'],
    ['1/5', 'one fifth'],
  ]
  arr.forEach(a => {
    const doc = nlp(a[0])
    doc.fractions().toText()
    t.equal(doc.text(), a[1], here + 'toText - ' + a[0])
  })
  t.end()
})

test('do-math:', function (t) {
  const arr = nlp('1/2').fractions().get()
  t.equal((arr[0] || {}).decimal, 0.5, here + 'do-math')

  // arr = nlp('1 1/2').fractions().json()
  // t.equal(arr[0].decimal, 1.5)
  // t.equal(arr.length, 1)

  // arr = nlp('1/2 1').fractions().json()
  // t.equal(arr[0].decimal, 0.5)
  // t.equal(arr.length, 2)

  t.end()
})

test('fraction-toText:', function (t) {
  const arr = [
    ['1/2', 'one half'],
    ['two thirds', 'two thirds'],
    ['4/10', 'four tenths'],
    ['3/5', 'three fifths'],
    ['3/8', 'three eighths'],
    ['3/2', 'three halves'],
    ['1/100', 'one one hundredth'],
    ['4/100', 'four one hundredths'],
    ['4/3', 'four thirds'],
    ['4/25', 'four twenty fifths'],
    ['1/20', 'one twentieth'],
    ['2/10 of farmers', 'two tenths of farmers'],
    ['i ate 7/10 of a pie', 'i ate seven tenths of a pie'],
  ]
  arr.forEach(a => {
    const doc = nlp(a[0])
    doc.fractions().toText()
    t.equal(doc.text(), a[1], here + a[0])
  })
  t.end()
})

test('fraction ordinal/cardinal:', function (t) {
  let doc = nlp('three fifths of an inch')
  doc.fractions().toCardinal()
  t.equal(doc.text(), 'three out of five of an inch', here + 'toCardinal')

  doc = nlp('three out of five senators')
  doc.fractions().toOrdinal()
  t.equal(doc.text(), 'three fifths of senators', here + 'toOrdinal')

  doc = nlp('three fifths of an inch')
  doc.fractions().toOrdinal()
  t.equal(doc.text(), 'three fifths of an inch', here + 'unchanged toOrdinal')

  doc = nlp('three out of five senators')
  doc.fractions().toCardinal()
  t.equal(doc.text(), 'three out of five senators', here + 'unchanged toCardinal')
  t.end()
})

test('compound ordinal before of is not a fraction', function (t) {
  const arr = [
    ['the twenty first of may', 21],
    ['the twenty-third of june', 23],
    ['the thirty third of them', 33],
    ['twenty fifth of the month', 25],
  ]
  arr.forEach(a => {
    const doc = nlp(a[0])
    t.equal(doc.numbers().get()[0], a[1], here + a[0])
    t.equal(doc.fractions().found, false, here + 'no fraction - ' + a[0])
  })
  // a plural one is still a fraction
  t.equal(nlp('three fifths of the vote').numbers().get()[0], 0.6, here + 'three fifths')
  t.end()
})

test('day of the month is not a fraction', function (t) {
  const arr = [
    ['the 3rd of May', 'the third of May'],
    ['on the 21st of June', 'on the twenty first of June'],
    ['the 1st of the month', 'the first of the month'],
    ['the 15th of each month', 'the fifteenth of each month'],
  ]
  arr.forEach(([str, text]) => {
    const doc = nlp(str)
    t.equal(doc.fractions().found, false, here + str)
    doc.numbers().toText()
    t.equal(doc.text(), text, here + str + ' toText')
  })
  // these still are
  t.equal(nlp('100th of a month').fractions().get()[0].denominator, 100, here + '100th of a month')
  t.equal(nlp('10th of it').fractions().get()[0].denominator, 10, here + '10th of it')
  t.end()
})

test('ordinal at the end of a bigger number is not a fraction', function (t) {
  const arr = [
    ['she was the twenty-one millionth', 21000000],
    ['our team placed forty one thousand two hundred fifth', 41205],
    ['four thousand one hundred ninth', 4109],
  ]
  arr.forEach(a => {
    const doc = nlp(a[0])
    t.equal(doc.numbers().get()[0], a[1], here + a[0])
    t.equal(doc.fractions().found, false, here + 'no fraction - ' + a[0])
  })
  const doc = nlp('twenty one millionth')
  doc.numbers().toNumber()
  t.equal(doc.text(), '21000000th', here + 'toNumber')
  // a lone 'one' is still a fraction
  t.equal(nlp('one twenty fifth').numbers().get()[0], 0.04, here + 'one twenty fifth')
  t.end()
})

test('a number and its fraction are one value', function (t) {
  const arr = [
    ['five and a half inches', [5.5]],
    ['five and one half cups', [5.5]],
    ['five and a quarter inches', [5.25]],
    ['twenty one and one quarter', [21.25]],
    ['two and three fourths miles', [2.75]],
    ['one and two sevenths', [1.286]],
    ['six and four ninths', [6.444]],
    ['two and one half million dollars', [2500000]],
    // two values
    ['between five and a quarter past six', [5, 6]],
    ['a team of five and a quarter of the fans', [5, 0.25]],
  ]
  arr.forEach(a => {
    t.deepEqual(nlp(a[0]).numbers().get(), a[1], here + a[0])
  })
  const doc = nlp('it is five and a quarter inches long')
  doc.numbers().toNumber()
  t.equal(doc.text(), 'it is 5.25 inches long', here + 'toNumber')
  t.end()
})

test('unicode fractions', function (t) {
  const arr = [
    ['add ½ cup of sugar', 1, 2, 0.5],
    ['¾ of the vote', 3, 4, 0.75],
    ['a ⅓ share', 1, 3, 0.333],
    ['⅞ inch', 7, 8, 0.875],
    ['⅒ of a second', 1, 10, 0.1],
    // fraction slash
    ['add 1⁄2 cup', 1, 2, 0.5],
    ['5⁄16 inch', 5, 16, 0.313],
    ['¹⁄₂ cup', 1, 2, 0.5],
  ]
  arr.forEach(a => {
    const doc = nlp(a[0])
    const res = doc.fractions().get()[0] || {}
    t.equal(res.numerator, a[1], here + 'numerator - ' + a[0])
    t.equal(res.denominator, a[2], here + 'denominator - ' + a[0])
    t.equal(doc.numbers().get()[0], a[3], here + 'number - ' + a[0])
  })
  // a whole number before it
  t.equal(nlp('1 ½ cups').numbers().get()[0], 1.5, here + '1 ½ cups')
  // a whole number against a super/subscript fraction is not 51/2
  t.notEqual(nlp('5¹⁄₂ inches').numbers().get()[0], 25.5, here + '5¹⁄₂ inches')
  // the original text is kept
  const doc = nlp('add ½ cup')
  t.equal(doc.text(), 'add ½ cup', here + 'text')
  t.equal(doc.has('½'), true, here + 'match ½')
  t.equal(doc.has('1/2'), true, here + 'match 1/2')
  t.end()
})
