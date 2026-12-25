import test from 'tape'
import nlp from '../lib.js'
const here = '[three/verbs/verb-spelling] '

const { conjugate, toInfinitive } = nlp.methods().two.transform.verb
const model = nlp.model()

test('american and british spelling:', function (t) {
  const arr = [
    'barrel', 'cancel', 'channel', 'counsel', 'duel', 'fuel', 'funnel', 'label', 'level',
    'marvel', 'model', 'pencil', 'quarrel', 'remodel', 'shovel', 'snorkel', 'swivel',
    'total', 'travel', 'tunnel', 'unravel',
  ]
  arr.forEach(inf => {
    t.equal(toInfinitive(inf + 'ed', model, 'PastTense'), inf, here + inf + 'ed')
    t.equal(toInfinitive(inf + 'led', model, 'PastTense'), inf, here + inf + 'led')
    t.equal(toInfinitive(inf + 'ing', model, 'Gerund'), inf, here + inf + 'ing')
    t.equal(toInfinitive(inf + 'ling', model, 'Gerund'), inf, here + inf + 'ling')
  })
  t.end()
})

test('conjugate, and back:', function (t) {
  const arr = [
    ['travel', 'travelled', 'travels', 'travelling'],
    ['gallop', 'galloped', 'gallops', 'galloping'],
    ['sync', 'synced', 'syncs', 'syncing'],
    ['wheel', 'wheeled', 'wheels', 'wheeling'],
    ['heel', 'heeled', 'heels', 'heeling'],
    ['tango', 'tangoed', 'tangos', 'tangoing'],
    ['embargo', 'embargoed', 'embargoes', 'embargoing'],
    ['torpedo', 'torpedoed', 'torpedoes', 'torpedoing'],
    ['taxi', 'taxied', 'taxis', 'taxiing'],
    ['ski', 'skied', 'skis', 'skiing'],
    ['canoe', 'canoed', 'canoes', 'canoeing'],
    ['hoe', 'hoed', 'hoes', 'hoeing'],
    ['tiptoe', 'tiptoed', 'tiptoes', 'tiptoeing'],
    // these keep their 'e', or their double 'l'
    ['smile', 'smiled', 'smiles', 'smiling'],
    ['scale', 'scaled', 'scales', 'scaling'],
    ['pipe', 'piped', 'pipes', 'piping'],
    ['stripe', 'striped', 'stripes', 'striping'],
    ['wall', 'walled', 'walls', 'walling'],
    ['undergo', 'underwent', 'undergoes', 'undergoing'],
  ]
  arr.forEach(([inf, past, present, gerund]) => {
    const found = conjugate(inf, model)
    t.equal(found.PastTense, past, here + past)
    t.equal(found.PresentTense, present, here + present)
    t.equal(found.Gerund, gerund, here + gerund)
    t.equal(toInfinitive(past, model, 'PastTense'), inf, here + past + ' back')
    t.equal(toInfinitive(present, model, 'PresentTense'), inf, here + present + ' back')
    t.equal(toInfinitive(gerund, model, 'Gerund'), inf, here + gerund + ' back')
  })
  t.end()
})

test('american spelling in a sentence:', function (t) {
  const arr = [
    ['we traveled to Rome', 'toPresentTense', 'we travel to Rome'],
    ['they canceled the flight', 'toFutureTense', 'they will cancel the flight'],
    ['she is traveling', 'toInfinitive', 'she travel'],
    ['he quarreled with them', 'toPresentTense', 'he quarrels with them'],
    ['the show was canceled', 'toPresentTense', 'the show is canceled'],
  ]
  arr.forEach(([str, method, want]) => {
    const doc = nlp(str)
    doc.verbs()[method]()
    t.equal(doc.text(), want, here + str)
  })
  t.end()
})
