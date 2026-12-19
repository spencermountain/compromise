import nlp = require('compromise')
import type View from 'compromise/view/one'
import type { WrapMatches } from 'compromise/view/one'

type Equal<A, B> = (<T>() => T extends A ? 1 : 2) extends
  (<T>() => T extends B ? 1 : 2) ? true : false
type Expect<T extends true> = T

const doc = nlp('cats chase mice')

const wrapped = doc.wrap({
  cats: match => {
    type Match = Expect<Equal<typeof match, typeof doc>>
    const view: View = match
    return view.text()
  },
  mice: match => match.length,
})
type Wrapped = Expect<Equal<typeof wrapped, string>>

const output = doc.out({
  mice: match => {
    type Match = Expect<Equal<typeof match, typeof doc>>
    return match.text()
  },
})
type Output = Expect<Equal<typeof output, string>>

const nouns = doc.nouns()
nouns.wrap({
  cats: match => {
    type Match = Expect<Equal<typeof match, typeof nouns>>
    return match.toPlural().text()
  },
})

const invalidMatches: WrapMatches<View> = {
  // @ts-expect-error wrap callbacks return string or number
  cats: () => ({ text: 'cats' }),
}

const legacy: object = { cats: (match: View) => match.text() }
doc.wrap(legacy)
doc.out(legacy)

const wrapParameters: Parameters<typeof doc.wrap> = [legacy]
const outParameters: Parameters<typeof doc.out> = ['text']
type WrapReturn = Expect<Equal<ReturnType<typeof doc.wrap>, string>>
type OutReturn = Expect<Equal<ReturnType<typeof doc.out>, any>>

void [wrapped, output, invalidMatches, wrapParameters, outParameters]
