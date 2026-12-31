import test from 'tape'
import nlp from '../lib.js'
const here = '[one/pointers/settle] '

test('settle merges overlaps, in order', function (t) {
  const doc = nlp('one two three four five. six seven eight.')
  const m = doc.update([[1, 1, 2], [0, 3, 5], [0, 0, 2], [0, 1, 3], [1, 1, 2]]).settle()
  t.deepEqual(m.out('array'), ['seven', 'four five.', 'one two three'], here + 'merged')
  t.equal(doc.none().settle().length, 0, here + 'empty')
  t.end()
})

test('settle many matches', function (t) {
  const count = 4000
  const doc = nlp('we ate apples. '.repeat(count))
  const start = Date.now()
  const m = doc.lookup(['ate apples', 'apples'])
  t.equal(m.length, count, here + 'one match per sentence')
  // this was very slow, when merged one match at a time
  t.ok(Date.now() - start < 5000, here + 'not quadratic')
  t.end()
})
