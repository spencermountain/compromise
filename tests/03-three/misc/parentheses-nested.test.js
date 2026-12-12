import test from 'tape'
import nlp from '../lib.js'
const here = '[three/misc/parentheses-nested] '

test('nested parentheses', function (t) {
  const arr = [
    ['we went (to the (big) store) today', ['(to the (big) store)']],
    ['a (b) c (d (e) f) g', ['(b)', '(d (e) f)']],
    ['((a b)) c', ['((a b))']],
    ['he said (some (nested)', ['(nested)']],
  ]
  arr.forEach(function ([str, expected]) {
    const found = nlp(str).parentheses().out('array')
    t.deepEqual(found, expected, here + str)
  })
  t.end()
})

test('strip nested parentheses', function (t) {
  const doc = nlp('we went (to the (big) store) today')
  doc.parentheses().strip()
  t.equal(doc.text(), 'we went to the (big) store today', here + 'strip outer pair')
  t.end()
})

test('single-level parentheses', function (t) {
  const arr = [
    ['i heard (the news) today', ['(the news)']],
    ['a (b) c (d) e', ['(b)', '(d)']],
    ['i heard (news today', []],
  ]
  arr.forEach(function ([str, expected]) {
    const found = nlp(str).parentheses().out('array')
    t.deepEqual(found, expected, here + str)
  })
  t.end()
})
