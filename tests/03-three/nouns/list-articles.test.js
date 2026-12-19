import test from 'tape'
import nlp from '../lib.js'
const here = '[three/nouns/list-articles] '

test('articles after a list conjunction', function (t) {
  const singular = nlp('cats, dogs, and birds are here')
  singular.nouns().toSingular()
  t.equal(singular.text(), 'a cat, a dog, and a bird are here', here + 'singular')

  const plural = nlp('a cat, a dog, and a bird are here')
  plural.nouns().toPlural()
  t.equal(plural.text(), 'cats, dogs, and birds are here', here + 'plural')
  t.end()
})
