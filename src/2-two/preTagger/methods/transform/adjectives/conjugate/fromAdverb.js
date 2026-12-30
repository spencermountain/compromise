import { convert } from 'suffix-thumb'
import models from '../../../../model/models/index.js'

// 'quickly' -> 'quick'. an adverb with no adjective form is returned unchanged
const toAdjective = function (str, model) {
  const found = model ? model.two.models.fromAdverb : models.fromAdverb
  // the models only know lower-case words
  return convert(str.toLowerCase(), found)
}
export default toAdjective
