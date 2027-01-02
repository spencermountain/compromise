import failFast from './01-failFast.js'
import fromHere from './02-from-here.js'
import getGroup from './03-getGroup.js'
import notIf from './03-notIf.js'
import matchTerm from './term/doesMatch.js'
import { isFixed, fromFixed } from './_fixed.js'
import { getMinLength } from './_lib.js'


// make proper pointers
const addSentence = function (res, n) {
  res.pointer[0] = n
  Object.keys(res.groups).forEach(k => {
    res.groups[k][0] = n
  })
  return res
}

// ok, here we go.
const runMatch = function (docs, todo, cache) {
  cache ||= []
  const { regs, justOne, checkFirst } = todo
  const group = typeof todo.group === 'number' ? String(todo.group) : todo.group
  let results = []
  if (!regs || regs.length === 0) {
    return { ptrs: [], byGroup: Object.create(null) }
  }
  const attempt = (todo.fixed ?? isFixed(regs)) ? fromFixed : fromHere

  // Compiled rules carry this value; public parsed patterns can still be edited
  // by callers, so calculate their minimum without caching on the token array.
  let minLength = todo.minLength
  if (minLength === undefined) {
    minLength = getMinLength(regs)
  }
  // ensure any end-match ($) goes to the last term
  // check it right away, so that .has() and .matchOne() don't stop at the wrong one
  const isEnd = regs[regs.length - 1].end === true
  const tryMatch = function (terms, i, n) {
    const res = attempt(terms, regs, i, terms.length, i)
    if (!res || (isEnd && res.pointer[2] !== terms.length)) {
      return null
    }
    return addSentence(res, n)
  }
  // with a group, a match without it isn't a result
  const isResult = res => !group || Object.hasOwn(res.groups, group)

  docs: for (let n = 0; n < docs.length; n += 1) {
    const terms = docs[n]
    // let index = terms[0].index || []
    // can we skip this sentence?
    if (cache[n] && failFast(regs, cache[n])) {
      continue
    }
    // ^start regs only run once, per phrase
    if (regs[0].start === true) {
      const foundStart = tryMatch(terms, 0, n)
      if (foundStart) {
        results.push(foundStart)
        if (justOne === true && isResult(foundStart)) {
          break
        }
      }
      continue
    }
    //ok, try starting the match now from every term
    for (let i = 0; i < terms.length; i += 1) {
      // ensure it's long-enough
      if (terms.length - i < minLength) {
        break
      }
      // Compiled sweep rules can reject a start before allocating match state.
      if (checkFirst && !matchTerm(terms[i], regs[0], i, terms.length)) {
        continue
      }
      const res = tryMatch(terms, i, n)
      // did we find a result?
      if (res) {
        results.push(res)
        // should we stop here?
        if (justOne === true && isResult(res)) {
          break docs
        }
        // skip ahead, over these results
        const end = res.pointer[2]
        if (Math.abs(end - 1) > i) {
          i = Math.abs(end - 1)
        }
      }
    }
  }
  if (todo.notIf) {
    results = notIf(results, todo.notIf, docs)
  }
  // grab the requested group
  results = getGroup(results, group)
  // add ids to pointers
  results.ptrs.forEach(ptr => {
    const [n, start, end] = ptr
    ptr[3] = docs[n][start].id//start-id
    ptr[4] = docs[n][end - 1].id//end-id
  })
  return results
}

export default runMatch
