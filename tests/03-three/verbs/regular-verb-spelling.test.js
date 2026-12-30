import test from 'tape'
import nlp from '../lib.js'
const here = '[three/verbs/regular-verb-spelling] '

test('regular verbs in a sentence:', function (t) {
  const arr = [
    ['they vacuum the floor', 'toPastTense', 'they vacuumed the floor'],
    ['they vacuum the floor', 'toGerund', 'they are vacuuming the floor'],
    ['we profit from it', 'toPastTense', 'we profited from it'],
    ['they deride him', 'toPastTense', 'they derided him'],
    ['they crane their necks', 'toGerund', 'they are craning their necks'],
    ['he whizzed by', 'toPresentTense', 'he whizzes by'],
    ['she consoled him', 'toInfinitive', 'she console him'],
    ['he knifed the bag', 'toInfinitive', 'he knife the bag'],
    ['they paroled him', 'toInfinitive', 'they parole him'],
    ['he smoothed the paper', 'toInfinitive', 'he smooth the paper'],
  ]
  arr.forEach(([str, method, want]) => {
    const doc = nlp(str)
    doc.verbs()[method]()
    t.equal(doc.text(), want, `${here}${method} ${str}`)
  })
  t.end()
})

test('verb forms, and back:', function (t) {
  const { conjugate, toInfinitive } = nlp.world().methods.two.transform.verb
  const model = nlp.model()
  // [infinitive, past, gerund, present]
  const arr = [
    // don't double the last letter
    ['vacuum', 'vacuumed', 'vacuuming', 'vacuums'],
    ['soap', 'soaped', 'soaping', 'soaps'],
    ['collar', 'collared', 'collaring', 'collars'],
    ['purr', 'purred', 'purring', 'purrs'],
    ['ebb', 'ebbed', 'ebbing', 'ebbs'],
    ['clang', 'clanged', 'clanging', 'clangs'],
    ['closet', 'closeted', 'closeting', 'closets'],
    // or do
    ['grit', 'gritted', 'gritting', 'grits'],
    ['whet', 'whetted', 'whetting', 'whets'],
    // drop the 'e', and find it again
    ['knife', 'knifed', 'knifing', 'knifes'],
    ['cache', 'cached', 'caching', 'caches'],
    ['dole', 'doled', 'doling', 'doles'],
    ['silhouette', 'silhouetted', 'silhouetting', 'silhouettes'],
    // not irregular
    ['home', 'homed', 'homing', 'homes'],
    ['dome', 'domed', 'doming', 'domes'],
    ['hoot', 'hooted', 'hooting', 'hoots'],
    ['squall', 'squalled', 'squalling', 'squalls'],
    ['spay', 'spayed', 'spaying', 'spays'],
    ['trellis', 'trellised', 'trellising', 'trellises'],
    // did not change at all
    ['chorus', 'chorused', 'chorusing', 'choruses'],
    ['plateau', 'plateaued', 'plateauing', 'plateaus'],
    ['picnic', 'picnicked', 'picnicking', 'picnics'],
    // same as before
    ['knot', 'knotted', 'knotting', 'knots'],
    ['stop', 'stopped', 'stopping', 'stops'],
    ['write', 'wrote', 'writing', 'writes'],
    ['sell', 'sold', 'selling', 'sells'],
    ['come', 'came', 'coming', 'comes'],
    ['shoot', 'shot', 'shooting', 'shoots'],
    ['ring', 'rang', 'ringing', 'rings'],
    ['stride', 'strode', 'striding', 'strides'],
  ]
  arr.forEach(([inf, past, gerund, present]) => {
    const res = conjugate(inf, model)
    t.equal(res.PastTense, past, `${here}${inf} past`)
    t.equal(res.Gerund, gerund, `${here}${inf} gerund`)
    t.equal(res.PresentTense, present, `${here}${inf} present`)
    t.equal(toInfinitive(past, model, 'PastTense'), inf, `${here}${past} infinitive`)
    t.equal(toInfinitive(gerund, model, 'Gerund'), inf, `${here}${gerund} infinitive`)
    t.equal(toInfinitive(present, model, 'PresentTense'), inf, `${here}${present} infinitive`)
  })
  t.end()
})
