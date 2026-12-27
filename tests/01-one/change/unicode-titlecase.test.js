import test from 'tape'
import nlp from '../lib.js'

const here = '[one/change/unicode-titlecase] '

test('title-case unicode letters outside Latin-1', t => {
  t.equal(nlp('žaneta').toTitleCase().text(), 'Žaneta', here + 'title case')
  t.equal(nlp('hello žaneta').toCamelCase().text(), 'helloŽaneta', here + 'camel case')
  t.equal(nlp('ﬁsh').toTitleCase().text(), 'ﬁsh', here + 'ligature unchanged')
  t.equal(nlp('ßeta').toTitleCase().text(), 'ßeta', here + 'sharp s unchanged')
  t.equal(nlp('გამარჯობა').toTitleCase().text(), 'გამარჯობა', here + 'georgian unchanged')
  t.equal(nlp('ωμέγα').toTitleCase().text(), 'Ωμέγα', here + 'greek')
  t.end()
})
