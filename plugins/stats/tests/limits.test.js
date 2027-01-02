import test from 'tape'
import nlp from './_lib.js'
const here = '[plugins/stats/tests/limits] '

test(here + 'a minimum over the default maximum', function (t) {
  const doc = nlp('one two three four five six')
  t.equal(doc.ngrams({ min: 5 }).length, 2, 'two 5-grams')
  t.equal(doc.ngrams({ min: 6 }).length, 1, 'one 6-gram')
  t.equal(doc.startgrams({ min: 5 })[0].normal, 'one two three four five', 'startgram')
  t.equal(doc.ngrams({ min: 5, max: 6 }).length, 3, 'with a maximum')
  t.equal(doc.ngrams({ min: 5, max: 3 }).length, 0, 'an impossible range')
  t.equal(doc.ngrams({ min: 3 }).length, 7, 'default maximum')
  t.end()
})

test(here + 'unknown words use the maximum of a custom model', function (t) {
  const small = nlp('the cat. the dog. the bird').buildIDF()
  let res = Object.fromEntries(nlp('the cat meowed').tfidf({ form: 'normal' }, small))
  t.equal(res.meowed, 0.86, 'small model')
  t.ok(res.meowed > res.cat && res.cat > res.the, 'small order')
  // a model made from a large text can go over the maximum of the default one
  const large = { the: 1.2, cat: 7 }
  res = Object.fromEntries(nlp('the cat meowed').tfidf({ form: 'normal' }, large))
  t.ok(res.meowed > res.cat, 'large order')
  t.equal(nlp('blorf').tfidf({}, {})[0][1], nlp('blorf').tfidf()[0][1], 'empty model uses the default maximum')
  t.end()
})
