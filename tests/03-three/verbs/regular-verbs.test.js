import test from 'tape'
import nlp from '../lib.js'
const here = '[three/verbs/regular-verbs] '

test('past-tense of regular verbs:', function (t) {
  const arr = [
    ['it snows a lot', 'it snowed a lot'],
    ['he sneezes loudly', 'he sneezed loudly'],
    ['she wheezes', 'she wheezed'],
    ['she soothes the baby', 'she soothed the baby'],
    ['he exudes confidence', 'he exuded confidence'],
    ['he contrives a plan', 'he contrived a plan'],
    ['she breezes through', 'she breezed through'],
    ['they heave a sigh', 'they heaved a sigh'],
    // still irregular
    ['the wind blows', 'the wind blew'],
    ['the lake freezes', 'the lake froze'],
    ['she knows him', 'she knew him'],
    ['he drives home', 'he drove home'],
    ['she weaves a basket', 'she wove a basket'],
  ]
  arr.forEach(([str, want]) => {
    const doc = nlp(str)
    doc.verbs().toPastTense()
    t.equal(doc.text(), want, here + str)
  })
  t.end()
})

test('verb forms, and back:', function (t) {
  const { conjugate, toInfinitive } = nlp.methods().two.transform.verb
  const model = nlp.model()
  const arr = [
    ['snow', 'snowed', 'snowing'],
    ['crow', 'crowed', 'crowing'],
    ['row', 'rowed', 'rowing'],
    ['tick', 'ticked', 'ticking'],
    ['blind', 'blinded', 'blinding'],
    ['dread', 'dreaded', 'dreading'],
    ['paste', 'pasted', 'pasting'],
    ['drone', 'droned', 'droning'],
    ['frolic', 'frolicked', 'frolicking'],
    ['untie', 'untied', 'untying'],
    ['snore', 'snored', 'snoring'],
    ['adore', 'adored', 'adoring'],
    ['cram', 'crammed', 'cramming'],
    ['ram', 'rammed', 'ramming'],
    ['button', 'buttoned', 'buttoning'],
    ['riot', 'rioted', 'rioting'],
    ['boycott', 'boycotted', 'boycotting'],
    ['shell', 'shelled', 'shelling'],
    ['clothe', 'clothed', 'clothing'],
    ['writhe', 'writhed', 'writhing'],
    ['iron', 'ironed', 'ironing'],
    ['orphan', 'orphaned', 'orphaning'],
    // unchanged
    ['grow', 'grew', 'growing'],
    ['stick', 'stuck', 'sticking'],
    ['find', 'found', 'finding'],
    ['read', 'read', 'reading'],
    ['fast', 'fasted', 'fasting'],
    ['contrast', 'contrasted', 'contrasting'],
    ['hope', 'hoped', 'hoping'],
    ['hop', 'hopped', 'hopping'],
  ]
  arr.forEach(([inf, past, gerund]) => {
    const res = conjugate(inf, model)
    t.equal(res.PastTense, past, here + inf + ' past')
    t.equal(res.Gerund, gerund, here + inf + ' gerund')
    t.equal(toInfinitive(past, model, 'PastTense'), inf, here + past)
    t.equal(toInfinitive(gerund, model, 'Gerund'), inf, here + gerund)
  })
  t.end()
})
