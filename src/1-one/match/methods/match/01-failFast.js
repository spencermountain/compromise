import { hasFastOr } from '../_fastOr.js'

const anyIntersection = function (setA, setB) {
  for (const elem of setB) {
    if (hasFastOr(setA, elem)) {
      return true
    }
  }
  return false
}
// check words/tags against our cache
const failFast = function (regs, cache) {
  for (let i = 0; i < regs.length; i += 1) {
    const reg = regs[i]
    if (reg.optional === true || reg.negative === true || reg.fuzzy === true) {
      continue
    }
    // is the word missing from the cache?
    if (reg.word !== undefined && !cache.has(reg.word)) {
      return true
    }
    // is the tag missing?
    if (reg.tag !== undefined && !cache.has('#' + reg.tag)) {
      return true
    }
    // are all of the fast-or words missing?
    if (reg.fastOr !== undefined && !anyIntersection(reg.fastOr, cache)) {
      return true
    }
  }
  return false
}
export default failFast
