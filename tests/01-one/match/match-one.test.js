import test from 'tape'
import nlp from '../lib.js'
const here = '[one/match-one] '

// .has(), .if() and .matchOne() must agree with .match()
const agree = function (t, str, match, want) {
  const doc = nlp(str)
  const msg = here + `'${match}' on '${str}'`
  t.deepEqual(doc.match(match).out('array'), want, msg + ' match')
  t.deepEqual(doc.matchOne(match).out('array'), want.slice(0, 1), msg + ' matchOne')
  t.equal(doc.has(match), want.length > 0, msg + ' has')
  t.equal(doc.if(match).found, want.length > 0, msg + ' if')
  t.equal(doc.ifNo(match).length, doc.length - doc.if(match).length, msg + ' ifNo')
}

test('an early match that misses the end is not the last word', function (t) {
  agree(t, 'the cat chased the dog', '(cat|dog) food?$', ['dog'])
  agree(t, 'the cat chased the dog food', '(cat|dog) food?$', ['dog food'])
  agree(t, 'the cat food was old', '(cat|dog) food?$', [])
  agree(t, 'we sang and we danced', 'we (sang|danced) together?$', ['we danced'])
  agree(t, 'so so good. it is so so', 'so+ bad?$', ['so so'])
  agree(t, 'one two', '!two$', [])
  agree(t, 'two one', '!two$', ['one'])
  agree(t, 'two three one', 'two? !two$', ['one'])
  t.end()
})

test('matchOne with a start-anchor is only one', function (t) {
  agree(t, 'we sang. we danced. they left', '^we', ['we', 'we'])
  agree(t, 'we sang. we danced. they left', '^(we|they) .$', ['we sang.', 'we danced.', 'they left'])
  const doc = nlp('first one. second one. third one.')
  t.equal(doc.matchOne('^.').length, 1, here + 'one result')
  t.equal(doc.match('^.').length, 3, here + 'all results')
  t.end()
})

test('matchOne with an optional group', function (t) {
  const doc = nlp('the cat and the big cat')
  t.equal(doc.match('the [<size>big]? cat', 'size').text(), 'big', here + 'match')
  t.equal(doc.matchOne('the [<size>big]? cat', 'size').text(), 'big', here + 'matchOne')
  t.equal(doc.has('the [<size>big]? cat', 'size'), true, here + 'has')
  t.equal(doc.has('the [<size>small]? cat', 'size'), false, here + 'has-not')
  t.equal(doc.matchOne('the [big]? cat', 0).text(), 'big', here + 'numbered group')
  t.equal(doc.matchOne('the [<size>big]? cat').text(), 'the cat', here + 'no group')
  t.end()
})
