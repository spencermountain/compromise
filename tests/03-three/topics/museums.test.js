import test from 'tape'
import nlp from '../lib.js'
const here = '[three/topics/museums] '

test('the whole name of a museum', function (t) {
  const places = [
    ['the Museum of Modern Art in New York', 'Museum of Modern Art'],
    ['We saw the Museum of Contemporary Art yesterday.', 'Museum of Contemporary Art'],
    ['the Philadelphia Museum of Art opened in 1877', 'Philadelphia Museum of Art'],
    ['the Whitney Museum of American Art', 'Whitney Museum of American Art'],
    ['the Museum of Fine Arts', 'Museum of Fine Arts'],
    ['the Museum of Science and Industry is free today', 'Museum of Science and Industry'],
    ['She works at the National Gallery of Ireland', 'National Gallery of Ireland'],
    ['the National Portrait Gallery', 'National Portrait Gallery'],
    // unchanged
    ['the Royal Ontario Museum', 'Royal Ontario Museum'],
    ['the Art Gallery of Ontario', 'Art Gallery of Ontario'],
    ['the Museum of London', 'Museum of London'],
  ]
  places.forEach(a => {
    const [str, want] = a
    t.equal(nlp(str).places().eq(0).text(), want, here + 'place: ' + str)
    t.equal(nlp(str).people().found, false, here + 'no person: ' + str)
  })

  const orgs = [
    ['the Metropolitan Museum of Art', 'Metropolitan Museum of Art'],
    ['the American Museum of Natural History', 'American Museum of Natural History'],
    ['the National Museum of Natural History is closed', 'National Museum of Natural History'],
    ['the National Museum of Ireland', 'National Museum of Ireland'],
    ['the National Museum of Science and Technology', 'National Museum of Science and Technology'],
    // unchanged
    ['the British Museum', 'British Museum'],
    ['the Denver Art Museum', 'Denver Art Museum'],
  ]
  orgs.forEach(a => {
    const [str, want] = a
    t.deepEqual(nlp(str).organizations().out('array'), [want], here + 'organization: ' + str)
    t.equal(nlp(str).places().found, false, here + 'no place: ' + str)
  })
  t.end()
})

test('not a longer name', function (t) {
  const arr = [
    ['a museum of modern art', []],
    ['the museum of science and industry', []],
    ['the Museum of London and Tower Bridge', ['Museum of London', 'Tower Bridge']],
    ['the Museum of Science and Boston', ['Museum of Science', 'Boston']],
    ['the Museum of Science and technology companies', ['Museum of Science']],
    ['the national gallery', []],
  ]
  arr.forEach(a => {
    const [str, want] = a
    t.deepEqual(nlp(str).places().out('array'), want, here + str)
  })
  t.end()
})
