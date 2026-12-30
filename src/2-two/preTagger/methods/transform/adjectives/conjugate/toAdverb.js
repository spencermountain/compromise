import { convert } from 'suffix-thumb'
import models from '../../../../model/models/index.js'

// a lot of adjectives *don't really* have an adverb - 'roomy' -> 'roomily'
// but here, conjugate what it would be, if it made sense to
const toAdverb = function (input, model) {
  const str = input.toLowerCase() // the models only know lower-case words
  // an adjective already ending in -ly is its own adverb - 'friendly', 'lonely'
  if (/[a-z]{2}ly$/.test(str)) {
    return str
  }
  const found = model ? model.two.models.toAdverb : models.toAdverb
  return convert(str, found)
}
export default toAdverb
