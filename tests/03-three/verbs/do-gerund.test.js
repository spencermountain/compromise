import test from 'tape'
import nlp from '../lib.js'
const here = '[three/verbs/do-gerund] '

const methods = ['toPastTense', 'toPresentTense', 'toFutureTense', 'toNegative']

const check = (t, rows) => {
  rows.forEach(([input, ...expected]) => {
    methods.forEach((method, i) => {
      for (const selection of ['verbs', 'sentences']) {
        const doc = nlp(input)
        doc[selection]()[method]()
        t.equal(doc.text(), expected[i], `${here}${selection}.${method}: ${input}`)
      }
    })
  })
}

test('do-support before a gerund changes tense', t => {
  // input, past, present, future, negative
  check(t, [
    // questions
    ['Do you love swimming?', 'Did you love swimming?', 'Do you love swimming?', 'Will you love swimming?', 'Do you not love swimming?'],
    ['Does she enjoy reading?', 'Did she enjoy reading?', 'Does she enjoy reading?', 'Will she enjoy reading?', 'Does she not enjoy reading?'],
    ['Did he stop smoking?', 'Did he stop smoking?', 'Does he stop smoking?', 'Will he stop smoking?', 'Did he not stop smoking?'],
    // statements
    ['My friends do enjoy reading.', 'My friends did enjoy reading.', 'My friends do enjoy reading.', 'My friends will enjoy reading.', 'My friends do not enjoy reading.'],
    ['She does enjoy reading.', 'She did enjoy reading.', 'She does enjoy reading.', 'She will enjoy reading.', 'She does not enjoy reading.'],
    ['They did keep walking.', 'They did keep walking.', 'They do keep walking.', 'They will keep walking.', 'They did not keep walking.'],
    // negatives
    ["We don't mind waiting.", 'We did not mind waiting.', "We don't mind waiting.", 'We will not mind waiting.', "We don't mind waiting."],
    ["She doesn't like losing.", 'She did not like losing.', "She doesn't like losing.", 'She will not like losing.', "She doesn't like losing."],
    ["He didn't stop smoking.", "He didn't stop smoking.", 'He does not stop smoking.', 'He will not stop smoking.', "He didn't stop smoking."],
    ['We don’t enjoy cooking.', 'We did not enjoy cooking.', 'We don’t enjoy cooking.', 'We will not enjoy cooking.', 'We don’t enjoy cooking.'],
    // particles
    ['Did he give up smoking?', 'Did he give up smoking?', 'Does he give up smoking?', 'Will he give up smoking?', 'Did he not give up smoking?'],
    ['He did give up smoking.', 'He did give up smoking.', 'He does give up smoking.', 'He will give up smoking.', 'He did not give up smoking.'],
    // 'feel' is parsed as an auxiliary, and has to stay
    ["I didn't feel like fighting.", "I didn't feel like fighting.", 'I do not feel like fighting.', 'I will not feel like fighting.', "I didn't feel like fighting."],
  ])
  t.end()
})

test('possible commands stay as they are', t => {
  const commands = [
    "Don't stop walking.",
    "But don't stop walking.",
    "Also don't stop walking.",
    "Kindly don't keep asking.",
    "And don't feel like cooking.",
    "And please don't stop talking.",
    "Don't you stop walking.",
    "Call her, but don't keep calling.",
    "Don't stop walking and don't stop talking.",
    "After a few steps don't stop walking.",
  ]
  commands.forEach(str => {
    methods.slice(0, 3).forEach(method => {
      for (const selection of ['verbs', 'sentences']) {
        const doc = nlp(str)
        doc[selection]()[method]()
        t.equal(doc.text(), str, `${here}${selection}.${method}: ${str}`)
      }
    })
  })
  t.end()
})
