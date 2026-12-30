import { convert } from 'suffix-thumb'

/** Turn a singular noun into a plural
 * assume the given string is singular
 */
const pluralize = function (str = '', model) {
  const { uncountable, models } = model.two
  const word = str.toLowerCase() // the models only know lower-case words
  // is it a word without a plural form?
  if (Object.hasOwn(uncountable, word)) {
    return word
  }
  return convert(word, models.toPlural)
}
export default pluralize
