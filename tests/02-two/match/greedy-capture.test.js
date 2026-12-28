import test from 'tape'
import nlp from '../lib.js'
const here = '[two/match/greedy-capture] '

/*
 * Capture group doesn't work for .+ or *
 * https://github.com/spencermountain/compromise/issues/654
 */

test('issue-654: named greedy capture', function (t) {
  let m

  m = nlp('ralf eats the glue').match('ralf eats [<target>*]').groups('target')
  t.equal(m.out('normal'), 'the glue', here + 'wildcard capture at the end')

  m = nlp('ralf eats the glue').match('ralf eats [<target>*] glue').groups('target')
  t.equal(m.out('normal'), 'the', here + 'wildcard capture in the middle')

  m = nlp('ralf eats the glue').match('ralf eats [<target>.+]').groups('target')
  t.equal(m.out('normal'), 'the glue', here + 'wildcard capture at the end')

  m = nlp('ralf eats the glue').match('ralf eats [<target>.+] glue').groups('target')
  t.equal(m.out('normal'), 'the', here + 'wildcard capture in the middle')

  t.end()
})

test('issue-654: greedy capture', function (t) {
  let m

  m = nlp('ralf eats the glue').match('ralf eats [*]', 0)
  t.equal(m.out('normal'), 'the glue', here + 'wildcard capture at the end')

  m = nlp('ralf eats the glue').match('ralf eats [*] glue', 0)
  t.equal(m.out('normal'), 'the', here + 'wildcard capture in the middle')

  m = nlp('ralf eats the glue').match('ralf eats [.+]', 0)
  t.equal(m.out('normal'), 'the glue', here + 'wildcard capture at the end')

  m = nlp('ralf eats the glue').match('ralf eats [.+] glue', 0)
  t.equal(m.out('normal'), 'the', here + 'wildcard capture in the middle')

  t.end()
})

/*
 * a capture group spanning a wildcard must keep the tokens
 * on both sides of the '.*'
 * https://github.com/spencermountain/compromise/issues/1139
 */
test('issue-1139: capture group spanning a wildcard', function (t) {
  let m

  m = nlp('one two three after').match('[one .* after]', 0)
  t.equal(m.out('normal'), 'one two three after', here + 'literal + wildcard + trailing literal')

  m = nlp('one two three four after').match('[one .* after]', 0)
  t.equal(m.out('normal'), 'one two three four after', here + 'wider wildcard span')

  m = nlp('one two three after').match('[one .*]', 0)
  t.equal(m.out('normal'), 'one two three after', here + 'leading literal + trailing wildcard')

  m = nlp('one two three after').match('[.* after]', 0)
  t.equal(m.out('normal'), 'one two three after', here + 'wildcard + trailing literal')

  m = nlp('one two three after').match('one [.* after]', 0)
  t.equal(m.out('normal'), 'two three after', here + 'group starts at the wildcard')

  t.end()
})

test('capture a wildcard that stops at its max', function (t) {
  const arr = [
    ['one [.{2}]', 'two three'],
    ['one [.{1,3}]', 'two three four'],
    ['one [.{,2}]', 'two three'],
    ['[one .{2}]', 'one two three'],
    ['one [two .{2}]', 'two three four'],
    ['one [.{2} four]', 'two three four'],
    // the max is not reached
    ['one [.{4}]', 'two three four five'],
    ['one [.{2,9}]', 'two three four five'],
  ]
  arr.forEach(([reg, want]) => {
    const m = nlp('one two three four five').match(reg, 0)
    t.equal(m.out('normal'), want, here + reg)
  })

  const m = nlp('one two three four five').match('one [<target>.{2}]')
  t.equal(m.out('normal'), 'one two three', here + 'full match')
  t.equal(m.groups('target').out('normal'), 'two three', here + 'named group')
  t.end()
})

test('test greedy min/max', function (t) {
  let doc = nlp('hello John, Lisa, Fred').match('#FirstName{3,6}')
  t.equal(doc.text(), 'John, Lisa, Fred', 'min met')

  doc = nlp('hello John, Lisa, Fred').match('#FirstName{4,6}')
  t.equal(doc.found, false, 'min not met')

  doc = nlp('hello John, Lisa, Fred').match('#FirstName{1,2}')
  t.equal(doc.eq(0).text(), 'John, Lisa', 'max-match')
  t.equal(doc.eq(1).text(), 'Fred', 'max-over-run')
  t.end()
})
