import test from 'tape'
import nlp from '../lib.js'
const here = '[three/verbs/question-inner-end] '

// a quote or bracket can hold a '?' or '!' without ending the sentence
const sentences = [
  ['“What can it mean?” I gasped.', { toPastTense: '“What could it mean?” I gasped.' }],
  ['“Why? What do you mean?”', { toPastTense: '“Why? What did you mean?”' }],
  ['"Why? how does it work?" he asked.', {
    toPastTense: '"Why? how did it work?" he asked.',
    toFutureTense: '"Why? how will it work?" he will ask.',
  }],
  ['“What? is he happy?”', {
    toPastTense: '“What? was he happy?”',
    toFutureTense: '“What? will he be happy?”',
  }],
  ['(Why? how does it work?)', {
    toPastTense: '(Why? how did it work?)',
    toFutureTense: '(Why? how will it work?)',
  }],
  ['“Does he walk? yes!”', {
    toPastTense: '“Did he walk? yes!”',
    toFutureTense: '“Will he walk? yes!”',
    toInfinitive: '“Does he walk? yes!”',
  }],
]

test('keep the whole sentence', function (t) {
  for (const [str, forms] of sentences) {
    t.equal(nlp(str).length, 1, here + 'one sentence ' + str)
    for (const method of Object.keys(forms)) {
      const doc = nlp(str)
      doc.verbs()[method]()
      t.equal(doc.text(), forms[method], here + `${method} ${str}`)
    }
  }
  t.end()
})
