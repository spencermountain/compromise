import { convert } from 'suffix-thumb'

/** Turn a plural noun into a singular
 * assume the given string is plural
 */
const toSingular = function (str, model) {
  // the models only know lower-case words
  return convert(str.toLowerCase(), model.two.models.fromPlural)
}
export default toSingular
