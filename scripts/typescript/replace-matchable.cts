import nlp = require('compromise')
import type View from 'compromise/view/one'
import type { Matchable } from 'compromise/view/one'

const doc = nlp('Ada met Bob')
const parsed = nlp.parseMatch('#Person')
const net = nlp.buildNet([{ match: '#Person' }])
const selected = doc.match('Ada')

doc.replace(parsed, 'someone')
doc.replace(net, (match, index) => `${index}:${match.text()}`)
doc.replace(selected, nlp('Grace'))

doc.match('#Person').replace((match, index) => {
  const view: View = match
  const position: number = index
  return position === 0 ? view.toUpperCase() : undefined
})

const matchable: Matchable = parsed
doc.replace(matchable, 'someone')

// @ts-expect-error a compiled net needs replacement content
doc.replace(net)
// @ts-expect-error a parsed match needs replacement content
doc.replace(parsed)

void [doc, matchable]
