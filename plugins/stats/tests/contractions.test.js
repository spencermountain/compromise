import test from 'tape'
import nlp from './_lib.js'
const here = '[plugins/stats/tests/contractions] '

const grams = arr => arr.map(o => [o.normal, o.count])

test(here + 'contractions are one word in an n-gram', function (t) {
  const doc = nlp("he didn't walk. he didn't run")
  t.deepEqual(grams(doc.unigrams()), [['he', 2], ["didn't", 2], ['walk', 1], ['run', 1]], 'no empty unigram')
  t.deepEqual(grams(doc.bigrams()), [["he didn't", 2], ["didn't walk", 1], ["didn't run", 1]], 'bigrams')
  t.deepEqual(grams(doc.trigrams()), [["he didn't walk", 1], ["he didn't run", 1]], 'trigrams')
  t.deepEqual(grams(doc.ngrams({ size: 4 })), [], 'no four-word grams')
  t.end()
})

test(here + 'contractions at an edge', function (t) {
  const doc = nlp("I don't. we don't")
  t.deepEqual(grams(doc.endgrams({ size: 1 })), [["don't", 2]], 'end')
  t.deepEqual(grams(doc.startgrams({ size: 2 })), [["i don't", 1], ["we don't", 1]], 'start')
  t.deepEqual(grams(nlp("gonna win. gonna win").bigrams()), [['gonna win', 2]], 'slang')
  t.end()
})

test(here + 'every gram has the size that it says', function (t) {
  const doc = nlp("We've seen that it isn't there, and they'll say they're sure. I'd've gone, but I can't.")
  const wrong = doc.ngrams().filter(o => o.normal.split(' ').length !== o.size)
  t.deepEqual(wrong, [], 'word-count')
  t.end()
})
