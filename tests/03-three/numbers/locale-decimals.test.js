import test from 'tape'
import nlp from '../lib.js'
const here = '[three/numbers/locale-decimals] '

test(here + 'editing a grouped number keeps the fractional digits', t => {
  const doc = nlp('We shipped 1,200 kg.')
  doc.numbers().set(1234.5678)
  t.equal(doc.text(), 'We shipped 1,234.5678 kg.', here + 'set')
  t.deepEqual(doc.numbers().get(), [1234.5678], here + 'read after set')
  doc.numbers().increment()
  t.equal(doc.text(), 'We shipped 1,235.5678 kg.', here + 'increment')
  t.end()
})

test(here + 'grouping does not round small decimals to zero', t => {
  const doc = nlp('It fell -0.0004%.')
  doc.numbers().toLocaleString()
  t.equal(doc.text(), 'It fell -0.0004%.', here + 'percent')
  t.deepEqual(nlp(doc.text()).numbers().get(), [-0.0004], here + 'read back')

  const price = nlp('The rate is $1234.5678.')
  price.money().toLocaleString()
  t.equal(price.text(), 'The rate is $1,234.5678.', here + 'money')
  t.end()
})
