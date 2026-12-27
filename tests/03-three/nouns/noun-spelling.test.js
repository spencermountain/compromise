import test from 'tape'
import nlp from '../lib.js'
const here = '[three/nouns/noun-spelling] '

const arr = [
  // a hard 'ch'
  ['monarch', 'monarchs'],
  ['patriarch', 'patriarchs'],
  ['matriarch', 'matriarchs'],
  ['oligarch', 'oligarchs'],
  ['eunuch', 'eunuchs'],
  ['loch', 'lochs'],
  ['tech', 'techs'],
  // a soft one
  ['arch', 'arches'],
  ['church', 'churches'],
  ['beach', 'beaches'],
  ['coach', 'coaches'],
  ['peach', 'peaches'],
  ['ostrich', 'ostriches'],
  ['sandwich', 'sandwiches'],
  ['branch', 'branches'],
  // '-che'
  ['ache', 'aches'],
  ['headache', 'headaches'],
  ['stomachache', 'stomachaches'],
  ['cache', 'caches'],
  ['niche', 'niches'],
  ['quiche', 'quiches'],
  ['avalanche', 'avalanches'],
  ['moustache', 'moustaches'],
  ['mustache', 'mustaches'],
  // compounds
  ['shelf', 'shelves'],
  ['bookshelf', 'bookshelves'],
  ['werewolf', 'werewolves'],
  ['meatloaf', 'meatloaves'],
  ['chief', 'chiefs'],
  ['belief', 'beliefs'],
  ['reef', 'reefs'],
  ['valve', 'valves'],
  ['sleeve', 'sleeves'],
]

test('noun spelling:', function (t) {
  const { toPlural, toSingular } = nlp.methods().two.transform.noun
  const model = nlp.model()
  arr.forEach(([singular, plural]) => {
    t.equal(toPlural(singular, model), plural, here + singular)
    t.equal(toSingular(plural, model), singular, here + plural)
  })
  t.end()
})

test('noun spelling in a sentence:', function (t) {
  let doc = nlp('the monarch lost a bookshelf')
  doc.nouns().toPlural()
  t.equal(doc.text(), 'the monarchs lost bookshelves', here + 'plural')
  doc = nlp('i had two headaches')
  doc.nouns().toSingular()
  t.equal(doc.text(), 'i had two headache', here + 'singular')
  t.end()
})
