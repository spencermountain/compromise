import nlp from 'compromise'

type DatesPlugin = typeof import('../../plugins/dates/types/index.js').default
declare const datesPlugin: DatesPlugin
const doc = nlp.extend(datesPlugin)('We met June 5 at 3pm for 2 hours.')

const selections = [doc.sentences(), doc.dates(), doc.times(), doc.durations()] as const
selections.forEach(m => {
  const texts: string[] = m.json(0).map(row => row.text)
  void texts
})
const byOptions: { text: string }[] = doc.sentences().json({ normal: true })
doc.dates().json({ normal: true })
const typed: { sentence: { verb: string } }[] = doc.sentences().json<{ sentence: { verb: string } }>()
// @ts-expect-error an index is a number, not a boolean.
doc.sentences().json(true)
void [byOptions, typed]
