import test from 'tape'
import nlp from '../lib.js'
const here = '[one/wildcard-min] '

const check = function (t, arr) {
  arr.forEach(([str, match, want]) => {
    t.deepEqual(nlp(str).match(match).out('array'), want, here + `'${match}' on '${str}'`)
  })
}

test('wildcards use their minimum before looking for the next token', function (t) {
  check(t, [
    // the next token also matches inside of the minimum
    ['one two three four', '.{2} .', ['one two three']],
    ['one two three four', 'one .{2} .', ['one two three four']],
    ['the dog saw dog', 'the .{2} dog', ['the dog saw dog']],
    ['the dog and the dog', 'the .{2,} dog', ['the dog and the dog']],
    ['he said he said no', 'he .{2,3} said', ['he said he said']],
    ['one two', '.+ .', ['one two']],
    // '.+' is one or more
    ['so so good', 'so .+ so', []],
    ['so so very so', 'so .+ so', ['so so very so']],
    ['the the', 'the .+ the', []],
    // '.*' is zero or more
    ['so so good', 'so .* so', ['so so']],
    ['so good', '.* so', ['so']],
    // too short
    ['one two', 'one .{2} .', []],
    ['one two', 'one .{2}', []],
  ])
  t.end()
})

test('negative repeats use their minimum too', function (t) {
  check(t, [
    ['one two three', '!x{2} .', ['one two three']],
    ['the dog saw dog', 'the !cat{2} dog', ['the dog saw dog']],
    ['the cat saw dog', 'the !cat{2} dog', []],
    ['the dog dog', 'the !cat+ dog', ['the dog dog']],
    ['the dog', 'the !cat+ dog', []],
    ['the dog', 'the !cat* dog', ['the dog']],
  ])
  t.end()
})

test('wildcards with an end-anchor', function (t) {
  check(t, [
    ['one two three', '.{2}$', ['two three']],
    ['one two three four', '.{3}$', ['two three four']],
    ['one two three four', '.{2,3}$', ['two three four']],
    ['one two three four five', 'two .{2}$', []],
    ['one two three four', 'two .{2}$', ['two three four']],
    ['one two three. four five six seven', '.{2}$', ['two three.', 'six seven']],
    ['the cat sat down', 'the .+ .$', ['the cat sat down']],
    ['the cat sat down', 'cat .* .$', ['cat sat down']],
  ])
  t.end()
})

test('wildcards before optional tokens', function (t) {
  check(t, [
    ['he left the house early', 'he .+ today?', ['he left the house early']],
    ['he left today again', 'he .+ today?', ['he left today']],
    ['he left the house', 'he .+ big? house', ['he left the house']],
    ['he left the big house', 'he .+ big? house', ['he left the big house']],
    ['he left the house', 'he .* very? big?', ['he left the house']],
    ['he left the house', 'he .+ big? car', []],
  ])
  t.end()
})

test('wildcard minimum in a capture', function (t) {
  const doc = nlp('the dog saw dog again')
  const m = doc.match('the [<who>.{2}] dog')
  t.equal(m.text(), 'the dog saw dog', here + 'full match')
  t.equal(m.groups('who').text(), 'dog saw', here + 'captured words')
  t.end()
})
