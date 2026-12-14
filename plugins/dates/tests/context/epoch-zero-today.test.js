import test from 'tape'
import nlp from '../_lib.js'

const here = '[dates/context/epoch-zero-today] '

test('epoch zero is a valid reference date', function (t) {
  const context = { today: 0, timezone: 'UTC' }
  const found = nlp('today').dates(context).get(0)
  t.equal(found.start, '1970-01-01T00:00:00.000Z', here + 'keeps epoch zero')
  t.end()
})
