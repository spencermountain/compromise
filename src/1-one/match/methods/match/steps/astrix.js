import { greedyTo } from './logic/greedy.js'
import { getGroup, getMin } from '../_lib.js'

//support 'unspecific greedy' .* properly
// its logic is 'greedy until', where it's looking for the next token
// '.+ foo' means we check for 'foo', indefinetly
const doAstrix = function (state) {
  const { regs } = state
  const reg = regs[state.r]

  // '.+' and '.{2}' can't stop before their minimum
  const min = getMin(reg)
  let skipto = greedyTo(state, state.t + min)
  //maybe we couldn't find it, or there's not enough terms left
  if (skipto === null || skipto - state.t < min) {
    return null
  }
  // reduce it back, if it's too long
  if (reg.max !== undefined && skipto - state.t > reg.max) {
    skipto = state.t + reg.max
  }
  // '.{2}$' - if also an end-anchor, ensure we really reached the end
  if (reg.end === true && skipto !== state.terms.length) {
    return null
  }
  // set the group result
  if (state.hasGroup === true) {
    const g = getGroup(state, state.t)
    // accumulate onto any tokens already captured before the wildcard,
    // so '[one .* after]' keeps its leading (and trailing) tokens
    g.length += skipto - state.t
  }
  state.t = skipto
  // log(`✓ |greedy|`)
  return true
}
export default doAstrix
