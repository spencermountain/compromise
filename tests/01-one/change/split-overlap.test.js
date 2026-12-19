import test from 'tape'
import nlp from '../lib.js'
const here = '[one/change/split-overlap] '

const methods = ['splitOn', 'splitBefore', 'splitAfter']

test('nested split matches', function (t) {
  const doc = nlp('one two three four')
  const matches = doc.match('two three').concat(doc.match('three'))
  const expected = {
    splitOn: ['one', 'two three', 'four'],
    splitBefore: ['one', 'two three four'],
    splitAfter: ['one two three', 'four'],
  }
  methods.forEach(method => {
    t.deepEqual(doc[method](matches).out('array'), expected[method], here + method)
  })
  t.end()
})

test('overlapping split matches', function (t) {
  const doc = nlp('one two three four')
  const matches = doc.match('one two').concat(doc.match('two three'))
  const expected = {
    splitOn: ['one two three', 'four'],
    splitBefore: ['one two three four'],
    splitAfter: ['one two three', 'four'],
  }
  methods.forEach(method => {
    t.deepEqual(doc[method](matches).out('array'), expected[method], here + method)
  })
  t.end()
})

test('non-overlapping split matches', function (t) {
  const doc = nlp('one two three four five')
  const matches = doc.match('(two|four)')
  const expected = {
    splitOn: ['one', 'two', 'three', 'four', 'five'],
    splitBefore: ['one', 'two three', 'four five'],
    splitAfter: ['one two', 'three four', 'five'],
  }
  methods.forEach(method => {
    t.deepEqual(doc[method](matches).out('array'), expected[method], here + method)
  })
  t.end()
})
