import { findChained, they } from './lib.js'
import pluralPhrase from './pluralPhrase.js'

// find best reference for 'they' & 'their'
const getThey = function (s) {
  const nouns = s.nouns()

  // 'the bananas'
  let things = nouns.isPlural().notIf('(#Pron|his|her|their|your)')
  if (things.found) {
    return things.last()
  }
  // A repeated determiner can separate two singular members of a group.
  things = nouns.filter(pluralPhrase).notIf('(#Pron|his|her|their|your)')
  if (things.found) {
    return things.last()
  }
  // re-use existing pronoun reference
  const chain = findChained(they, s)
  if (chain.found) {
    return chain
  }

  // they can also refer to a singular noun
  // "the restaurant sold their food"
  // "a choir sang their song"

  // somebody shaved their head
  things = nouns.match('(somebody|nobody|everybody|anybody|someone|noone|everyone|anyone)')
  if (things.found) {
    return things.last()
  }
  return s.none()
}


export default getThey
