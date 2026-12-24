import test from 'tape'
import nlp from '../lib.js'

const here = '[one/api/plugin-hooks] '

test(here + 'plugins can share a hook name', t => {
  const world = nlp.world()
  const originalHooks = world.hooks
  const hadPostProcess = Object.hasOwn(world.compute, 'postProcess')
  const originalPostProcess = world.compute.postProcess
  const calls = []

  t.teardown(() => {
    world.hooks = originalHooks
    if (hadPostProcess) {
      world.compute.postProcess = originalPostProcess
    } else {
      delete world.compute.postProcess
    }
  })

  nlp.extend({
    compute: {
      postProcess: doc => {
        calls.push('TestA')
        doc.match('word').tag('TestA')
      },
    },
    hooks: ['postProcess'],
  })
  nlp.extend({
    compute: {
      postProcess: doc => {
        calls.push('TestB')
        doc.match('word').tag('TestB')
      },
    },
    hooks: ['postProcess'],
  })

  const doc = nlp('word')
  t.deepEqual(calls, ['TestA', 'TestB'], here + 'hooks run in registration order')
  t.equal(doc.has('#TestA'), true, here + 'first hook tags word')
  t.equal(doc.has('#TestB'), true, here + 'second hook tags word')
  t.equal(nlp.hooks().filter(name => name === 'postProcess').length, 1, here + 'hook is registered once')
  t.end()
})
