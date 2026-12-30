import test from 'tape'
import nlp from '../lib.js'
const here = '[one/misc/pointer-replaced] '

// a selection whose first or last term is replaced, before it is used
test(here + 'the view keeps to the new words', t => {
  const arr = [
    // [name, [match, replacement], text of the view, what is left without it]
    ['one word', [['three', 'x']], 'one two x', 'zero four'],
    ['two words', [['three', 'x y']], 'one two x y', 'zero four'],
    ['two times', [['three', 'x'], ['x', 'y z']], 'one two y z', 'zero four'],
    ['two terms', [['two three', 'x']], 'one x', 'zero four'],
    ['every term', [['one two three', 'x y']], 'x y', 'zero four'],
    ['more than the view', [['three four', 'x']], 'one two x', 'zero'],
    ['neighbours', [['(two|three)', 'x y']], 'one x y x y', 'zero four'],
    ['the next word too', [['four', 'a b'], ['three', 'x y']], 'one two x y', 'zero a b'],
    ['a moved view', [['zero', 'a b'], ['three', 'x y']], 'one two x y', 'a b four'],
    ['a moved start', [['zero', 'a b'], ['one', 'x y']], 'x y two three', 'a b four'],
    ['a start, then moved', [['one', 'x'], ['zero', 'a b']], 'x two three', 'a b four'],
    ['both ends moved', [['zero', 'a b'], ['one', 'x y'], ['three', 'z']], 'x y two z', 'a b four'],
  ]
  arr.forEach(([name, changes, want, left]) => {
    const doc = nlp('zero one two three four')
    const view = doc.match('one two three')
    changes.forEach(([match, str]) => doc.match(match).replaceWith(str))
    t.equal(view.clone().text(), want, here + name + ', cloned')
    t.equal(view.text(), want, here + name)
    view.remove()
    t.equal(doc.text().trim(), left, here + name + ', then removed')
  })
  t.end()
})

test(here + 'replacing the view keeps the next word', t => {
  const doc = nlp('zero one two three four')
  const view = doc.match('one two three')
  doc.match('three').replaceWith('x')
  view.replaceWith('new')
  t.equal(doc.text(), 'zero new four', here + 'next word')
  t.end()
})

test(here + 'a whole sentence', t => {
  const doc = nlp('zero one two. three four.')
  const view = doc.match('zero one two')
  doc.match('two').replaceWith('x y')
  t.equal(view.text(), 'zero one x y.', here + 'grows')
  t.end()
})

test(here + 'a sentence that gets shorter', t => {
  const doc = nlp('zero one two. three four.')
  const view = doc.match('zero one two')
  doc.match('zero one').replaceWith('x')
  t.equal(view.text(), 'x two.', here + 'shorter')
  t.deepEqual(view.fullPointer[0].slice(0, 3), [0, 0, 2], here + 'shorter pointer')
  view.remove()
  t.equal(doc.text(), 'three four.', here + 'removed')
  t.end()
})

test(here + 'a view with two parts', t => {
  const doc = nlp('zero one two three four five')
  const view = doc.match('(one two|four five)')
  doc.match('two').replaceWith('x y')
  t.deepEqual(view.out('array'), ['one x y', 'four five'], here + 'the parts stay apart')
  t.end()
})
