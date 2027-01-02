import { matchAt, noAnchors } from '../../_lib.js'

// for greedy checking, we no longer care about the reg.start
// value, and leaving it can cause failures for anchored greedy
// matches.  ditto for end-greedy matches: we need an earlier non-
// ending match to succceed until we get to the actual end.
const getGreedy = function (state, endReg) {
  const reg = noAnchors(state.regs[state.r])
  const start = state.t
  for (; state.t < state.terms.length; state.t += 1) {
    // the number of terms we've matched, if we stop here
    const count = state.t - start + 1
    //stop for next-reg match - unless we're still under our min
    if (endReg && matchAt(state, endReg, state.t)) {
      if (reg.min === undefined || count >= reg.min) {
        return state.t
      }
    }
    // is it max-length now?
    if (reg.max !== undefined && count === reg.max) {
      return state.t
    }
    //stop here
    if (matchAt(state, reg, state.t) === false) {
      // is it too short?
      if (reg.min !== undefined && count < reg.min) {
        return null
      }
      return state.t
    }
  }
  // we ran out of terms - did we reach our min?
  if (reg.min !== undefined && state.t - start + 1 < reg.min) {
    return null
  }
  return state.t
}

const greedyTo = function (state, t) {
  const rest = state.regs.slice(state.r + 1)
  // the next one could be missing, if it's optional - '.+ foo? bar'
  const need = rest.findIndex(reg => reg.optional !== true)
  const nextRegs = need === -1 ? rest : rest.slice(0, need + 1)
  for (; t < state.terms.length; t += 1) {
    if (nextRegs.some(reg => matchAt(state, reg, t) === true)) {
      // console.log(`greedyTo ${state.terms[t].normal}`)
      return t
    }
  }
  //if we don't need a next one, just go off the end!
  //otherwise, guess it doesn't exist, then.
  return need === -1 ? state.terms.length : null
}

const isEndGreedy = function (reg, state) {
  if (reg.end === true && reg.greedy === true) {
    if (state.start_i + state.t < state.phrase_length - 1) {
      const tmpReg = { ...reg, end: false }
      if (matchAt(state, tmpReg, state.t) === true) {
        // console.log(`endGreedy ${state.terms[state.t].normal}`)
        return true
      }
    }
  }
  return false
}

export { isEndGreedy, greedyTo, getGreedy }