import nlp = require('compromise')
import type { Groups } from 'compromise/misc'
import type View from 'compromise/view/one'

const matched = nlp('cats chase mice').match('[cats] chase [mice]')

const all: Record<string, View> = matched.groups()
const first: View = matched.groups(0)
const second: View = matched.groups('1')

const nouns = nlp('cats chase mice').nouns()
const nounGroups: Record<string, View> = nouns.groups()
const nounGroup: View = nouns.groups(0)

const matchedNouns = nouns.match('[cats]')
const matchedNounGroup = matchedNouns.groups(0)

// match() turns a subclass selection into a base view
// @ts-expect-error
matchedNounGroup.toPlural()

// keep the exported compatibility type and utility-type results broad
const legacy: Groups = { custom: true }
const parameters: Parameters<typeof matched.groups> = [0]
const result: ReturnType<typeof matched.groups> = matched.groups('0')

const emptyGroups: Record<string, View> = matched.groups('')
const dynamicName = '0' as string
const dynamicGroup: View | Groups = matched.groups(dynamicName)
const literalName = 'subject' as 'subject' | ''
const literalGroup: View | Record<string, View> = matched.groups(literalName)

// inputs accepted by the previous declaration remain accepted
const maybeName = '0' as string | undefined
matched.groups()
matched.groups(undefined)
matched.groups('')
matched.groups('0')
matched.groups('subject')
matched.groups(dynamicName)
matched.groups(maybeName)
matched.groups(null as any)
matched.groups(false as any)
matched.groups({} as any)

void [all, first, second, nounGroups, nounGroup, matchedNounGroup, legacy, parameters, result, emptyGroups, dynamicGroup, literalGroup]
