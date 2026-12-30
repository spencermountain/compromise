import test from 'tape'
import nlp from './_lib.js'

test('filter tests each whole paragraph once', function (t) {
  const paragraphs = nlp('Cats sleep. Dogs run.\n\nBirds fly.').paragraphs()
  const both = paragraphs.filter(p => p.has('cats') && p.has('dogs'))
  t.equal(both.text(), 'Cats sleep. Dogs run.', 'conditions can match different sentences')
  t.equal(both.viewType, 'Paragraphs', 'result keeps paragraph methods')
  t.equal(paragraphs.filter(p => p.length > 1).text(), 'Cats sleep. Dogs run.', 'sentence count covers the paragraph')
  const seen = []
  paragraphs.filter((p, i) => {
    seen.push([i, p.text()])
    return false
  })
  t.deepEqual(seen, [[0, 'Cats sleep. Dogs run.'], [1, 'Birds fly.']], 'one call per paragraph with its index')
  t.equal(paragraphs.filter(p => !p.has('dogs')).text(), paragraphs.ifNo('dogs').text(), 'negative test agrees with ifNo')
  t.equal(paragraphs.filter(p => p.has('birds')).text(), 'Birds fly.', 'single sentence paragraph')
  t.equal(nlp('').paragraphs().filter(() => true).length, 0, 'empty input')
  t.end()
})
