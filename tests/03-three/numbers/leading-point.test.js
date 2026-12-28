import test from 'tape'
import nlp from '../lib.js'
const here = '[three/numbers/leading-point] '

// '.5' and '(-5)' keep their point and sign as pre-punctuation
// decimals and amounts have no ordinal form, so toOrdinal leaves them alone
const cases = [
  ['It fell .5 percent.', 'toText', 'It fell point five percent.'],
  ['It fell .5 percent.', 'toOrdinal', 'It fell .5 percent.'],
  ['It fell .5 percent.', 'toLocaleString', 'It fell 0.5 percent.'],
  ['It is .25 inches.', 'increment', 'It is 1.25 inches.'],
  ['It cost .5 million', 'toNumber', 'It cost 500000'],
  ['(-.5)', 'toText', '(minus point five)'],
  ['(-.5)', 'toOrdinal', '(-.5)'],
  ['(-0.5)', 'toOrdinal', '(-0.5)'],
  ['(-5)', 'toPercentage', '(-500%)'],
  ['lost -$2 million today', 'toOrdinal', 'lost -$2 million today'],
  ['lost -$2 million today', 'toText', 'lost -$2 million today'],
]

test(here + 'the point and sign are written once', t => {
  cases.forEach(([str, method, want]) => {
    const doc = nlp(str)
    doc.numbers()[method]()
    t.equal(doc.text(), want, here + method + ' ' + str)
  })
  t.end()
})

test(here + 'a negative number can become positive', t => {
  const doc = nlp('(-5) and (-.5)')
  doc.numbers().add(10)
  t.equal(doc.text(), '(5) and (9.5)', here + 'add')
  doc.numbers().set(-3)
  t.equal(doc.text(), '(-3) and (-3)', here + 'set')
  t.deepEqual(nlp('lost -$2 million today').numbers().get(), [-2000000], here + 'minus before a symbol')
  t.end()
})
