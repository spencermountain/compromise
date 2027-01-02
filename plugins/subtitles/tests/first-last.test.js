import test from 'tape'
import nlp from '../../../tests/03-three/lib.js'
import plugin from '../src/plugin.js'

nlp.plugin(plugin)

test('first and last take counts across subtitle cues', function (t) {
  const file = 'WEBVTT\n\n00:00:01.000 --> 00:00:02.000\none two\n\n00:00:03.000 --> 00:00:04.000\nthree\n\n00:00:05.000 --> 00:00:06.000\nfour five\n'
  const terms = nlp.fromSubtitle(file).terms()
  const plain = nlp('one two three four five').terms()
  const counts = [undefined, 0, -1, 2, 4, 8]
  counts.forEach(n => {
    t.equal(terms.first(n).text(), plain.first(n).text(), 'first: ' + n)
    t.equal(terms.last(n).text(), plain.last(n).text(), 'last: ' + n)
  })
  t.deepEqual(terms.first(4).views.map(v => v.length), [2, 1, 1], 'selection keeps one view per cue')
  t.deepEqual(terms.last(4).views.map(v => v.length), [1, 1, 2], 'last selection crosses cue boundaries')
  t.end()
})
