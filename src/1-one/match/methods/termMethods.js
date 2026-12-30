import { openQuote, closeQuote } from '../../tokenize/model/pairs.js'
import { isTitleCase, isUpperCase } from '../../change/api/lib/_case.js'
// these methods are called with '@hasComma' in the match syntax

const hasHyphen = /^[-–—]$/
const innerHyphen = /\p{L}[-–—]\p{L}/u // an unsplit prefix, like 're-do'
const hasDash = / [-–—]{1,3} /

/** search the term's 'post' punctuation  */
const hasPost = (term, punct) => term.post.indexOf(punct) !== -1
/** search the term's 'pre' punctuation  */
// const hasPre = (term, punct) => term.pre.indexOf(punct) !== -1

const methods = {
  /** does it have a quotation symbol?  */
  hasQuote: term => openQuote.test(term.pre) || closeQuote.test(term.post),
  /** does it have a comma?  */
  hasComma: term => hasPost(term, ','),
  /** does it end in a period? */
  hasPeriod: term => hasPost(term, '.') === true && hasPost(term, '...') === false,
  /** does it end in an exclamation */
  hasExclamation: term => hasPost(term, '!'),
  /** does it end with a question mark? */
  hasQuestionMark: term => hasPost(term, '?') || hasPost(term, '¿'),
  /** is there a ... at the end? */
  hasEllipses: term => hasPost(term, '..') || hasPost(term, '…'),
  /** is there a semicolon after term word? */
  hasSemicolon: term => hasPost(term, ';'),
  /** is there a colon after term word? */
  hasColon: term => hasPost(term, ':'),
  /** is there a slash '/' in term word? */
  hasSlash: term => /\//.test(term.text),
  /** a hyphen connects two words like-term */
  hasHyphen: term => hasHyphen.test(term.post) || hasHyphen.test(term.pre) || innerHyphen.test(term.text),
  /** a dash separates words - like that */
  hasDash: term => hasDash.test(term.post) || hasDash.test(term.pre),
  /** is it multiple words combinded */
  hasContraction: term => Boolean(term.implicit),
  /** is it an acronym */
  isAcronym: term => term.tags.has('Acronym'),
  /** does it have any tags */
  isKnown: term => term.tags.size > 0,
  /** uppercase first letter, then a lowercase - also 'Tis */
  isTitleCase: term => isTitleCase(term.text),
  /** uppercase all letters - 'DOGS', but not 'I' */
  isUpperCase: term => isUpperCase(term.text),
}
// aliases
methods.hasQuotation = methods.hasQuote

export default methods
