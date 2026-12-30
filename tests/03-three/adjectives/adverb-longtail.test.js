import test from 'tape'
import nlp from '../lib.js'
const here = '[three/adjectives/adverb-longtail] '

// none of these words is listed in data/pairs/Adverb.js - they test the learned rules
test('unseen adjectives make adverbs, and back:', function (t) {
  const { toAdverb, fromAdverb } = nlp.methods().two.transform.adjective
  const model = nlp.model()
  const arr = [
    // plain -ly
    ['grim', 'grimly'],
    ['blunt', 'bluntly'],
    ['quaint', 'quaintly'],
    ['vivid', 'vividly'],
    ['rugged', 'ruggedly'],
    ['absurd', 'absurdly'],
    ['unique', 'uniquely'],
    ['opaque', 'opaquely'],
    ['grotesque', 'grotesquely'],
    ['pale', 'palely'],
    ['fertile', 'fertilely'],
    ['hostile', 'hostilely'],
    // -y -> -ily
    ['sultry', 'sultrily'],
    ['murky', 'murkily'],
    ['flaky', 'flakily'],
    ['flimsy', 'flimsily'],
    ['dreamy', 'dreamily'],
    // -le -> -ly
    ['treble', 'trebly'],
    // -ic -> -ically
    ['exotic', 'exotically'],
    ['chaotic', 'chaotically'],
    ['spasmodic', 'spasmodically'],
    ['prosodic', 'prosodically'],
    ['operatic', 'operatically'],
  ]
  arr.forEach(([adj, adv]) => {
    t.equal(toAdverb(adj, model), adv, here + `[toAdverb] ${adj}`)
    t.equal(fromAdverb(adv, model), adj, here + `[fromAdverb] ${adv}`)
  })
  t.end()
})

test('unseen -ly adjectives are their own adverb:', function (t) {
  const { toAdverb } = nlp.methods().two.transform.adjective
  const model = nlp.model()
  const arr = ['sparkly', 'prickly', 'curmudgeonly', 'sprightly', 'stately', 'portly', 'homely', 'measly', 'grisly', 'burly', 'surly', 'pearly', 'earthly', 'kingly']
  arr.forEach(w => {
    t.equal(toAdverb(w, model), w, here + `[toAdverb] ${w}`)
  })
  t.end()
})

test('unseen adverbs in a sentence:', function (t) {
  const arr = [
    ['he answered bluntly', 'blunt'],
    ['she sang operatically', 'operatic'],
    ['they met spasmodically', 'spasmodic'],
  ]
  arr.forEach(([input, adj]) => {
    const json = nlp(input).adverbs().json()[0]
    t.equal(json.adverb.adjective, adj, here + input)
  })
  t.end()
})
