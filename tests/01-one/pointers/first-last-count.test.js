import test from 'tape'
import nlp from '../lib.js'
const here = '[one/pointers/first-last-count] '

test(here + 'optional count:', function (t) {
  const doc = nlp('one. two. three.')

  t.deepEqual(doc.first(2).out('array'), ['one.', 'two.'], 'first two')
  t.deepEqual(doc.last(2).out('array'), ['two.', 'three.'], 'last two')
  t.deepEqual(doc.first().out('array'), ['one.'], 'first defaults to one')
  t.deepEqual(doc.last().out('array'), ['three.'], 'last defaults to one')
  t.deepEqual(doc.first(5).out('array'), ['one.', 'two.', 'three.'], 'first count can exceed results')
  t.deepEqual(doc.last(5).out('array'), ['one.', 'two.', 'three.'], 'last count can exceed results')
  t.deepEqual(doc.first(0).out('array'), [], 'first zero is empty')
  t.deepEqual(doc.last(0).out('array'), [], 'last zero is empty')
  t.deepEqual(doc.first(0.5).out('array'), [], 'first fractional count below one is empty')
  t.deepEqual(doc.last(0.5).out('array'), [], 'last fractional count below one is empty')
  t.deepEqual(doc.first(1.5).out('array'), ['one.'], 'first fractional count above one truncates')
  t.deepEqual(doc.last(1.5).out('array'), ['three.'], 'last fractional count above one truncates')
  t.deepEqual(nlp('').first(2).out('array'), [], 'first on empty document')
  t.deepEqual(nlp('').last(2).out('array'), [], 'last on empty document')
  t.deepEqual(nlp('one two three').terms().first(2).out('array'), ['one', 'two'], 'first count on match view')
  t.end()
})
