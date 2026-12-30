// name the View subclass, and have .update() return it, sharing the match cache
const keepClass = (Cls, name) => {
  Cls.prototype.viewType = name
  Cls.prototype.update = function (pointer) {
    const m = new this.constructor(this.document, pointer)
    m._cache = this._cache
    m.world = this.world
    return m
  }
}

// replace() options: keep the tags of the replaced words, their case, or both
const keepTags = { tags: true }
const keepCase = { case: true }
const keepWord = { tags: true, case: true }

// the json of each match, plus a parsed form under one key
const jsonWith = (view, n, key, fn) => {
  const opts = typeof n === 'object' ? n : {}
  return view.getNth(n).map(p => {
    const json = p.toView().json(opts)[0]
    json[key] = fn(p)
    return json
  }, [])
}

// the normalized text of each match
const toArray = m => m.json({ normal: true, terms: false, text: false }).map(s => s.normal)

// after these verbs, and their object, the next verb is a bare infinitive - 'let him [go]'
const causative = '(let|lets|make|makes|made|help|helps|helped|see|sees|saw|watch|watched|hear|heard|have|has|had|feel|felt)'

// a scratch copy of a phrase, for parsing it: clone only the sentences it points to.
// view.clone() copies the whole document, so calling it once per noun or verb is
// quadratic on long texts. Sentence indexes are kept, so pointers still line up.
// The other sentences are shared with the original: keep the copy internal.
const cloneSelection = function (view) {
  if (!view.pointer) {
    return view.clone()
  }
  const document = view.document.slice(0)
  view.pointer.forEach(ptr => {
    const n = ptr && ptr[0]
    if (document[n] && document[n] === view.document[n]) {
      document[n] = document[n].map(term => ({ ...term, tags: new Set(term.tags) }))
    }
  })
  const m = view.update(view.pointer)
  m.document = document
  m._cache = view._cache
  return m
}

export { keepTags, keepCase, keepWord, toArray, jsonWith, causative, cloneSelection }
export default keepClass
