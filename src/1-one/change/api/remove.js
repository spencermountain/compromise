import pluckOutTerm from './lib/remove.js'
import expandContraction from './lib/_expand.js'
import getUnion from '../../pointers/api/lib/union.js'

// which sentences will have no terms left?
const getEmptied = function (gonePtrs, document) {
  return Object.keys(gonePtrs).map(Number).filter(n => {
    const count = gonePtrs[n].reduce((sum, no) => sum + no[2] - no[1], 0)
    return document[n] && count >= document[n].length
  })
}

// how many of the gone terms were before this index?
const countGone = function (gone, index) {
  return gone.reduce((sum, no) => sum + Math.max(0, Math.min(index, no[2]) - no[1]), 0)
}

const fixPointers = function (ptrs, gonePtrs, emptied) {
  ptrs = ptrs.map(ptr => {
    const [n, start, end] = ptr
    const gone = gonePtrs[n] || []
    ptr[1] -= countGone(gone, start)
    ptr[2] -= countGone(gone, end)
    // sentences before our pointer are gone
    ptr[0] -= emptied.filter(k => k < n).length
    // remove old hard-pointers
    ptr[3] = null
    ptr[4] = null
    return ptr
  })
  // remove any now-empty pointers
  return ptrs.filter(ptr => ptr[2] - ptr[1] > 0)
}

const methods = {
  // {agree: false} skips moving any capitals or punctuation
  remove: function (reg, opts) {
    const { indexN } = this.methods.one.pointer
    // allow .remove({agree: false})
    if (reg && Object.hasOwn(reg, 'agree')) {
      opts = reg
      reg = undefined
    }
    this.uncache()
    // two modes:
    //  - a. remove self, from full parent
    let self = this.all()
    let not = this
    //  - b. remove a match, from self
    if (reg) {
      self = this
      not = this.match(reg)
    }
    const isFull = !self.ptrs
    // is it part of a contraction?
    expandContraction(not)

    let ptrs = self.fullPointer
    // remove each term once, and go last-to-first so the others stay where they are
    const nots = getUnion(not.fullPointer, []).sort((a, b) => b[1] - a[1])
    const gonePtrs = indexN(nots)
    const emptied = getEmptied(gonePtrs, this.document)
    // remove them from the actual document)
    const document = pluckOutTerm(this.document, nots, opts, this.world)
    // repair our pointers
    ptrs = fixPointers(ptrs, gonePtrs, emptied)
    // clean up our original inputs
    self.ptrs = ptrs
    self.document = document
    self.compute('index')
    // if we started zoomed-out, try to end zoomed-out
    if (isFull) {
      self.ptrs = undefined
    }
    if (!reg) {
      this.ptrs = []
      return self.none()
    }
    const res = self.toView(ptrs) //return new document
    return res
  },
}

// aliases
methods.delete = methods.remove
export default methods
