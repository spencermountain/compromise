import test from 'tape'
import nlp from '../lib.js'
const here = '[two/postTagger/pronoun-disambiguation] '

// tags of the nth occurrence of a word, as a Set
const tagsOf = (str, word, n = 0) => {
  const terms = nlp(str).termList().filter(term => term.normal === word)
  return terms[n] ? terms[n].tags : new Set()
}
const check = (t, str, word, want, n = 0) => {
  const tags = tagsOf(str, word, n)
  want.forEach(tag => {
    if (tag.startsWith('!')) {
      t.notOk(tags.has(tag.slice(1)), here + `${str} - ${word} is not ${tag.slice(1)}`)
    } else {
      t.ok(tags.has(tag), here + `${str} - ${word} is ${tag}`)
    }
  })
}
const poss = ['Possessive', '!Pronoun']
const pron = ['Pronoun', '!Possessive']
const both = ['Possessive', 'Pronoun']

test(here + 'her is possessive before a noun, pronoun elsewhere', t => {
  // reporter cases for #599
  check(t, 'her book', 'her', poss)
  check(t, 'it was her', 'her', pron)
  check(t, 'her book is here', 'her', poss)
  check(t, 'I saw her', 'her', pron)
  check(t, 'she gave it to her', 'her', pron)
  check(t, 'send it to her', 'her', pron)
  check(t, 'between you and her', 'her', pron)
  t.end()
})

test(here + 'possessive determiners before a noun phrase', t => {
  check(t, 'his book', 'his', poss)
  check(t, 'their book', 'their', poss)
  check(t, 'your book', 'your', poss)
  check(t, 'her red book', 'her', poss)
  check(t, 'her very red book', 'her', poss)
  check(t, 'her own book', 'her', poss)
  check(t, 'her two books', 'her', poss)
  check(t, 'her first book', 'her', poss)
  check(t, 'her favourite sport', 'her', poss)
  check(t, 'his professional opinion', 'his', poss)
  check(t, 'their individual goals', 'their', poss)
  check(t, "her mother's book", 'her', poss)
  check(t, 'She washed her face.', 'her', poss)
  check(t, 'He bowed his head in prayer.', 'his', poss)
  check(t, 'The children brushed their teeth.', 'their', poss)
  check(t, 'her and his books', 'her', poss)
  check(t, 'her and his books', 'his', poss)
  check(t, 'on her own', 'her', poss)
  check(t, 'she gave her all', 'her', poss)
  check(t, 'her singing was loud', 'her', poss)
  check(t, 'her leaving surprised us', 'her', poss)
  check(t, 'their being late annoyed us', 'their', poss)
  t.end()
})

test(here + 'her is a pronoun as an object', t => {
  check(t, 'give her a call', 'her', pron)
  check(t, 'she gave her the book', 'her', pron)
  check(t, 'tell her that', 'her', pron)
  check(t, 'ask her to go', 'her', pron)
  check(t, 'made her happy', 'her', pron)
  check(t, 'I hit her hard.', 'her', pron)
  check(t, 'she wore her red', 'her', poss)
  check(t, 'I know her well', 'her', pron)
  check(t, 'I saw her yesterday', 'her', pron)
  check(t, 'saw her going home', 'her', pron)
  check(t, 'saw her leave', 'her', pron)
  check(t, 'call her Ana', 'her', pron)
  check(t, 'her and me left', 'her', pron)
  check(t, 'me and her left', 'her', pron)
  // the first her is the object, the second determines book
  check(t, 'give her her book', 'her', pron, 0)
  check(t, 'give her her book', 'her', poss, 1)
  check(t, 'give her his book', 'her', pron)
  check(t, 'give her his book', 'his', poss)
  check(t, 'He lent her his binoculars.', 'her', pron)
  check(t, 'He lent her his binoculars.', 'his', poss)
  // a quantified noun phrase after a ditransitive verb is the direct object
  check(t, 'she gave her two books', 'her', pron)
  check(t, 'she told her many stories', 'her', pron)
  check(t, 'she bought her one', 'her', pron)
  t.end()
})

test(here + 'independent possessives keep both tags', t => {
  check(t, 'the book is his', 'his', both)
  check(t, 'his was red', 'his', both)
  check(t, 'the decision was entirely hers.', 'hers', both)
  check(t, 'the fault was theirs', 'theirs', both)
  check(t, 'the book is ours', 'ours', both)
  check(t, 'the book is yours', 'yours', both)
  check(t, 'her books and hers', 'her', poss)
  check(t, 'her books and hers', 'hers', both)
  t.end()
})

test(here + 'possessives selection follows the disambiguation', t => {
  t.equal(nlp('her book').match('#Possessive').text(), 'her', here + 'her book possessive')
  t.equal(nlp('it was her').match('#Possessive').found, false, here + 'it was her not possessive')
  t.equal(nlp('it was her').match('#Pronoun').text(), 'it her', here + 'it was her pronouns')
  t.equal(nlp('her book').match('#Pronoun').found, false, here + 'her book no pronoun')
  t.end()
})

test(here + 'penn tags follow the disambiguation', t => {
  const penn = str => nlp(str).compute('penn').termList().map(term => term.penn)
  t.deepEqual(penn('her book'), ['PRP$', 'NN'], here + 'her book penn')
  t.deepEqual(penn('it was her'), ['PRP', 'VBD', 'PRP'], here + 'it was her penn')
  t.deepEqual(penn('my book'), ['PRP$', 'NN'], here + 'my book penn')
  t.deepEqual(penn('the book is hers'), ['DT', 'NN', 'VBZ', 'PRP'], here + 'hers penn')
  t.end()
})
