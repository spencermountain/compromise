import { setTag, isTitleWord } from '../_lib.js'
import { hasAny, toSet } from '../../../../_lib.js'
import { First, Place, Prop, Org, Acronym, Card, Ord, Year } from '../../../tagSet/_lib.js'
// the debug reason for every tag this pass sets
const reason = '3-org-word'

const newspaperWords = toSet('chronicle courier dispatch examiner gazette globe herald inquirer journal post sentinel star telegraph times tribune')

const isOrg = function (term, i, yelling) {
  if (!term) {
    return false
  }
  if (hasAny(term, First, Place)) {
    return false
  }
  if (hasAny(term, Prop, Org, Acronym)) {
    return true
  }
  // allow anything titlecased to be an org
  return isTitleWord(term, i, yelling)
}

const tagNewspaper = function (terms, i, world, yelling, str) {
  if (!newspaperWords.has(str) || !isTitleWord(terms[i], i, yelling)) {
    return false
  }
  const next = terms[i + 1]
  const hasWrongEnding = next && (
    isTitleWord(next, i + 1, yelling) ||
    (next.tags.has(Card) && !next.tags.has(Ord) && !next.tags.has(Year)) ||
    (str === 'post' && next.normal === 'office') ||
    (str === 'times' && next.normal === 'square')
  )
  if (hasWrongEnding) {
    return false
  }
  let start = i
  for (let n = i - 1; n >= 0; n -= 1) {
    if (hasAny(terms[n], Place, Org) && isTitleWord(terms[n], n, yelling)) {
      start = n
      continue
    }
    break
  }
  if (start === i) {
    return false
  }
  if (terms[start - 1]?.normal !== 'the') {
    return false
  }
  setTag(terms.slice(start, i + 1), Org, world, reason)
  delete terms[i].switch
  return true
}

const tagOrgs = function (terms, i, world, yelling) {
  const orgWords = world.model.two.orgWords
  const term = terms[i]
  const str = term.machine || term.normal
  if (tagNewspaper(terms, i, world, yelling, str)) {
    return true
  }
  if (orgWords[str] === true && isOrg(terms[i - 1], i - 1, yelling)) {
    setTag([terms[i]], Org, world, reason)
    // loop backwards, tag organization-like things
    for (let t = i; t >= 0; t -= 1) {
      if (isOrg(terms[t], t, yelling)) {
        setTag([terms[t]], Org, world, reason)
      } else {
        break
      }
    }
  }
  return null
}
export default tagOrgs
