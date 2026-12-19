// append a new document, somehow
const combineDocs = function (homeDocs, inputDocs) {
  if (homeDocs.length > 0) {
    // add a space
    const end = homeDocs.at(-1)
    const last = end.at(-1)
    if (!/ /.test(last.post)) {
      last.post += ' '
    }
  }
  homeDocs = homeDocs.concat(inputDocs)
  return homeDocs
}

const combineViews = function (home, input) {
  // is it a view from the same document?
  if (home.document === input.document) {
    const ptrs = home.fullPointer.concat(input.fullPointer)
    return home.toView(ptrs).compute('index')
  }
  // update n of new pointer, to end of our pointer
  const ptrs = input.fullPointer
  ptrs.forEach(a => {
    a[0] += home.document.length
  })
  home.document = combineDocs(home.document, input.docs)
  return home.all()
}

export default {
  // add string as new match/sentence
  concat: function (input) {
    // parse and splice-in new terms
    if (typeof input === 'string') {
      const more = this.fromText(input)
      // easy concat
      if (!this.found || !this.ptrs) {
        // inspect full terms, as symbols can contain whitespace
        const last = (this.document.at(-1) || []).at(-1)
        const first = (more.document[0] || [])[0]
        const before = last && last.pre + last.text + last.post
        const after = first && first.pre + first.text
        if (last && first && !/\s$/.test(before) && !/^\s/.test(after)) {
          last.post += ' '
        }
        this.document = this.document.concat(more.document)
      } else {
        // if we are in the middle, this is actually a splice operation
        const at = Math.max(...this.fullPointer.map(ptr => ptr[0])) + 1
        if (more.document.length > 0) {
          const end = this.document[at - 1]
          const last = end.at(-1)
          if (!/\s/.test(last.post)) {
            last.post += ' '
          }
          if (at < this.document.length) {
            const moreEnd = more.document.at(-1)
            const moreLast = moreEnd.at(-1)
            if (!/\s/.test(moreLast.post)) {
              moreLast.post += ' '
            }
          }
        }
        this.document.splice(at, 0, ...more.document)
      }
      // put the docs
      return this.all().compute('index')
    }
    // plop some view objects together
    if (typeof input === 'object' && input.isView) {
      return combineViews(this, input)
    }
    // assume it's an array of terms
    if (Array.isArray(input)) {
      const docs = combineDocs(this.document, input)
      this.document = docs
      return this.all()
    }
    return this
  },
}