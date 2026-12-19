import test from 'tape'
import nlp from '../lib.js'
const here = '[one/sweep/sweep-freeze-untag] '

test(here + 'freeze runs after unTag', t => {
  const model = nlp.world().model.one
  const { tagSet, tagAliases } = model
  t.teardown(() => {
    model.tagSet = tagSet
    model.tagAliases = tagAliases
  })
  nlp.addTags({ SweepFreezeOld: {}, SweepFreezeNew: {} })

  const doc = nlp.tokenize('clinic').tag('SweepFreezeOld')
  const net = nlp.buildNet([{
    match: 'clinic',
    tag: 'SweepFreezeNew',
    unTag: 'SweepFreezeOld',
    freeze: true,
  }])
  doc.sweep(net)

  t.notOk(doc.has('#SweepFreezeOld'), 'removes the old tag before freezing')
  t.ok(doc.has('#SweepFreezeNew'), 'adds the new tag')
  doc.unTag('SweepFreezeNew')
  t.ok(doc.has('#SweepFreezeNew'), 'freezes after both actions')

  const untagged = nlp.tokenize('clinic').tag('SweepFreezeOld')
  untagged.sweep(nlp.buildNet([{ match: 'clinic', unTag: 'SweepFreezeOld', freeze: true }]))
  t.notOk(untagged.has('#SweepFreezeOld'), 'unTag-only rule removes the tag')
  untagged.tag('SweepFreezeNew')
  t.ok(untagged.has('#SweepFreezeNew'), 'freeze still needs a tag')
  t.end()
})
