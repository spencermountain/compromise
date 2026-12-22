import test from 'tape'
import nlp from '../lib.js'

test('a replacement compute hook runs once in its original position', t => {
  const world = nlp.world()
  const hooks = world.hooks
  t.teardown(() => {
    world.hooks = hooks
    delete world.compute.firstTestHook
    delete world.compute.secondTestHook
  })

  const calls = []
  nlp.plugin({
    compute: { firstTestHook: () => calls.push('old'), secondTestHook: () => calls.push('second') },
    hooks: ['firstTestHook', 'secondTestHook'],
  })
  nlp.plugin({
    compute: { firstTestHook: () => calls.push('new') },
    hooks: ['firstTestHook'],
  })
  nlp('hello')
  t.deepEqual(calls, ['new', 'second'])
  t.end()
})
