import test from 'tape'
import nlp from '../lib.js'
const here = '[three/nouns/plural-longtail] '

// none of these words is listed in data/pairs/Plural.js - they test the learned rules
test('unseen nouns pluralize, and back:', function (t) {
  const { toPlural, toSingular } = nlp.methods().two.transform.noun
  const model = nlp.model()
  const arr = [
    // regular
    ['pocket', 'pockets'],
    ['lane', 'lanes'],
    ['notebook', 'notebooks'],
    ['magazine', 'magazines'],
    ['earring', 'earrings'],
    ['volunteer', 'volunteers'],
    ['liquid', 'liquids'],
    ['wimp', 'wimps'],
    ['sprout', 'sprouts'],
    ['scout', 'scouts'],
    ['salad', 'salads'],
    ['screw', 'screws'],
    ['nephew', 'nephews'],
    ['porter', 'porters'],
    ['spice', 'spices'],
    ['lattice', 'lattices'],
    ['cabana', 'cabanas'],
    ['marina', 'marinas'],
    ['bongo', 'bongos'],
    ['mambo', 'mambos'],
    ['osprey', 'ospreys'],
    ['lackey', 'lackeys'],
    // sibilants
    ['toolbox', 'toolboxes'],
    ['glitch', 'glitches'],
    ['wrench', 'wrenches'],
    ['ranch', 'ranches'],
    ['conch', 'conches'],
    ['lurch', 'lurches'],
    ['trench', 'trenches'],
    ['clash', 'clashes'],
    ['parish', 'parishes'],
    ['moss', 'mosses'],
    ['bias', 'biases'],
    ['fix', 'fixes'],
    ['ibex', 'ibexes'],
    ['nimbus', 'nimbuses'],
    // -y
    ['fairy', 'fairies'],
    ['battery', 'batteries'],
    ['trilogy', 'trilogies'],
    ['penalty', 'penalties'],
    ['kiddie', 'kiddies'],
    // -f, -o, -man, -ouse
    ['pocketknife', 'pocketknives'],
    ['jackknife', 'jackknives'],
    ['superhero', 'superheroes'],
    ['caveman', 'cavemen'],
    ['madman', 'madmen'],
    ['titmouse', 'titmice'],
    ['clubhouse', 'clubhouses'],
  ]
  arr.forEach(([sg, pl]) => {
    t.equal(toPlural(sg, model), pl, here + `[toPlural] ${sg}`)
    t.equal(toSingular(pl, model), sg, here + `[toSingular] ${pl}`)
  })
  t.end()
})

test('unseen invariant nouns keep their form:', function (t) {
  const { toSingular } = nlp.methods().two.transform.noun
  const model = nlp.model()
  const arr = ['subspecies', 'logistics', 'aerobics']
  arr.forEach(w => {
    t.equal(toSingular(w, model), w, here + `[toSingular] ${w}`)
  })
  t.end()
})

test('unseen plurals in a sentence:', function (t) {
  const arr = [
    ['the scouts are helpful', 'the scout is helpful'],
    ['the police are here', 'the police are here'],
    ['the werewolves howled', 'the werewolf howled'],
  ]
  arr.forEach(([input, want]) => {
    const doc = nlp(input)
    doc.nouns().toSingular()
    t.equal(doc.text(), want, here + input)
  })
  t.end()
})
