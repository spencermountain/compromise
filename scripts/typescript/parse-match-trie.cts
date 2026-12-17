import nlp = require('compromise')
import one = require('compromise/one')
import two = require('compromise/two')
import type { ParsedMatch, Trie } from 'compromise/misc'

const parsedOne: ParsedMatch = one.parseMatch('cat')
const parsedTwo: ParsedMatch = two.parseMatch('#Noun')
const parsedThree: ParsedMatch = nlp.parseMatch('(cat|dog)+')
const caseSensitive: ParsedMatch = nlp.parseMatch('Cat', { caseSensitive: true })

one('cat').match(parsedOne)
two('cat').match(parsedTwo)
nlp('cat').match(parsedThree)

const words = ['smart and cool', 'smart and nice'] as const
const mutableWords: string[] = ['cool', 'nice']
const trieOne: Trie = one.buildTrie(words)
const trieTwo: Trie = two.buildTrie(mutableWords)
const trieThree: Trie = nlp.buildTrie(words)

const state: number | undefined = trieOne.goNext[0]?.smart
const lengths: number[] | null | undefined = trieTwo.endAs[0]
const fallback: number | undefined = trieThree.failTo[0]

one('smart and cool').lookup(trieOne)
two('smart and cool').lookup(trieTwo)
nlp('smart and cool').lookup(trieThree)
nlp('smart and cool').lookup(words)
nlp('smart and cool').lookup(mutableWords)
nlp('smart and cool').lookup('smart and cool')

// @ts-expect-error parseMatch requires match syntax as a string
nlp.parseMatch(['cat'])
// @ts-expect-error buildTrie requires an array of phrases
one.buildTrie('cat')
// @ts-expect-error buildNet requires rule objects, not parsed match tokens
two.buildNet(parsedTwo)

void [caseSensitive, state, lengths, fallback]
