import test from 'tape'
import nlp from '../lib.js'

test('ambiguous verbs introducing conditional commands', t => {
  const commands = [
    'Alert user when error occurs',
    'alert staff if an error occurs.',
    'Empty bins if it rains!',
    'Open gates when the bell rings.',
  ]
  commands.forEach(text => {
    t.ok(nlp(text).terms(0).has('#Imperative'), text)
  })

  const adjectives = [
    'An alert user noticed it.',
    'Alert users receive notifications.',
    'Alert users, when an error occurs, report it.',
    'Empty bins are light.',
    'Open gates when the bell rings are a safety risk.',
  ]
  adjectives.forEach(text => {
    t.ok(nlp(text).match('(alert|empty|open)').has('#Adjective'), text)
  })

  t.ok(nlp('We should alert users if it fails.').match('alert').has('#Infinitive'), 'following a modal')
  t.ok(nlp('She needs to alert users when it fails.').match('alert').has('#Infinitive'), 'after to')
  t.ok(nlp('Alert the user if it fails.').terms(0).has('#Imperative'), 'object with an article')
  t.end()
})
