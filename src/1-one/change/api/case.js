import eachTerm from '../../tokenize/compute/_lib.js'
// uppercase the first letter - skip letters with no one-letter capital, and Georgian (no title-case)
const titleCase = str =>
  str.replace(/^ *(?!\p{Script=Georgian})\p{Ll}/u, x => {
    const up = x.toUpperCase()
    return up.length === x.length ? up : x
  })

// change the text of every term
const mapText = function (view, fn) {
  view.termList().forEach(t => {
    t.text = fn(t.text)
  })
  return view
}

export default {
  /** */
  toLowerCase: function () {
    return mapText(this, str => str.toLowerCase())
  },
  /** */
  toUpperCase: function () {
    return mapText(this, str => str.toUpperCase())
  },
  /** */
  toTitleCase: function () {
    return mapText(this, titleCase)
  },
  /** */
  toCamelCase: function () {
    eachTerm(this.docs, (t, terms, i) => {
      if (i !== 0) {
        t.text = titleCase(t.text)
      }
      if (i !== terms.length - 1) {
        t.post = ''
      }
    })
    return this
  },
}
