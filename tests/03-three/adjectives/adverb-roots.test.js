import test from 'tape'
import nlp from '../lib.js'
const here = '[three/adjectives/adverb-roots] '

test('adjective of an adverb:', function (t) {
  const arr = [
    // no '-ic' word
    ['surgically', 'surgical'],
    ['biblically', 'biblical'],
    ['unethically', 'unethical'],
    ['paradoxically', 'paradoxical'],
    ['hypothetically', 'hypothetical'],
    // the '-ic' word is rare, or something else
    ['philosophically', 'philosophical'],
    ['hysterically', 'hysterical'],
    ['alphabetically', 'alphabetical'],
    ['skeptically', 'skeptical'],
    ['tactically', 'tactical'],
    ['optically', 'optical'],
    ['numerically', 'numerical'],
    // all '-logically' adverbs
    ['psychologically', 'psychological'],
    ['biologically', 'biological'],
    ['chronologically', 'chronological'],
    ['illogically', 'illogical'],
    ['technologically', 'technological'],
    // '-ic', not '-ical'
    ['frantically', 'frantic'],
    ['sporadically', 'sporadic'],
    ['thematically', 'thematic'],
    ['generically', 'generic'],
    ['atmospherically', 'atmospheric'],
    // other endings
    ['infallibly', 'infallible'],
    ['indelibly', 'indelible'],
    ['dismally', 'dismal'],
    ['abysmally', 'abysmal'],
    // same as before
    ['logically', 'logical'],
    ['politically', 'political'],
    ['electronically', 'electronic'],
    ['basically', 'basic'],
    ['automatically', 'automatic'],
    ['economically', 'economic'],
    ['typically', 'typical'],
    ['cynically', 'cynical'],
    ['cryptically', 'cryptic'],
    ['symbolically', 'symbolic'],
    ['microscopically', 'microscopic'],
    ['theatrically', 'theatrical'],
    ['pharmaceutically', 'pharmaceutical'],
    ['stereotypically', 'stereotypical'],
  ]
  arr.forEach(([adv, adj]) => {
    const doc = nlp(`he ${adv} agreed`)
    t.equal(doc.adverbs().json()[0]?.adverb.adjective, adj, here + adv)
    doc.compute('root')
    t.equal(doc.text('root'), `he ${adj} agree`, here + adv + ' root')
  })
  t.end()
})
