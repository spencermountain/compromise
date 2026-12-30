//directory of files to pack with `pnpm run pack`
//they are stored in compressed form
import misc from './misc.js'
import { addWords } from '../validate.js'
import { shared } from '../../src/2-two/preTagger/model/lexicon/frozenLex.js'

import demonyms from './nouns/demonyms.js'
import organizations from './nouns/organizations.js'
import possessives from './nouns/possessives.js'
import actors from './nouns/actors.js'
import pronouns from './nouns/pronouns.js'
import singulars from './nouns/singulars.js'
import sportsTeams from './nouns/sportsTeams.js'
import uncountables from './nouns/uncountables.js'
import properNouns from './nouns/properNouns.js'

import cities from './places/cities.js'
import countries from './places/countries.js'
import femaleNames from './people/femaleNames.js'
import firstnames from './people/firstnames.js'
import lastnames from './people/lastnames.js'
import maleNames from './people/maleNames.js'
import honorifics from './people/honorifics.js'
import people from './people/people.js'
import places from './places/places.js'
import regions from './places/regions.js'

import dates from './dates/dates.js'
import timezones from './dates/timezones.js'
import months from './dates/months.js'
import weekdays from './dates/weekdays.js'
import durations from './dates/durations.js'

import infinitives from './verbs/infinitives.js'
import modals from './verbs/modals.js'
import phrasals from './verbs/phrasals.js'
import verbs from './verbs/verbs.js'
import participles from './verbs/participles.js'
import pastTense from './verbs/pastTense.js'

import adjectives from './adjectives/adjectives.js'
import comparables from './adjectives/comparables.js'

import units from './numbers/units.js'
import ordinals from './numbers/ordinals.js'
import cardinals from './numbers/cardinals.js'
import multiples from './numbers/multiples.js'

import adverbs from './misc/adverbs.js'
import conjunctions from './misc/conjunctions.js'
import currencies from './misc/currencies.js'
import determiners from './misc/determiners.js'
import expressions from './misc/expressions.js'
import prepositions from './misc/prepositions.js'

import actorVerb from './switches/actor-verb.js'
import adjGerund from './switches/adj-gerund.js'
import adjNoun from './switches/adj-noun.js'
import adjPast from './switches/adj-past.js'
import adjPresent from './switches/adj-present.js'
import nounVerb from './switches/noun-verb.js'
import nounGerund from './switches/noun-gerund.js'
import personNoun from './switches/person-noun.js'
import personDate from './switches/person-date.js'
import personVerb from './switches/person-verb.js'
import personPlace from './switches/person-place.js'
import personAdj from './switches/person-adj.js'
import unitNoun from './switches/unit-noun.js'

//add-in the generic, flat word-lists
const data = [
  // nouns
  [demonyms, 'Demonym'],
  [organizations, 'Organization'],
  [possessives, 'Possessive'],
  [actors, 'Actor'],
  [pronouns, 'Pronoun'],
  [singulars, 'Singular'],
  [sportsTeams, 'SportsTeam'],
  [uncountables, 'Uncountable'],
  [properNouns, 'ProperNoun'],

  // numbers
  [ordinals, 'Ordinal'],
  [cardinals, 'Cardinal'],
  [units, 'Unit'],
  [multiples, 'Multiple'],

  [cities, 'City'],
  [countries, 'Country'],
  [places, 'Place'],
  [regions, 'Region'],

  [weekdays, 'WeekDay'],
  [months, 'Month'],
  [dates, 'Date'],
  [durations, 'Duration'],
  [timezones, 'Timezone'],

  [femaleNames, 'FemaleName'], //5kb
  [firstnames, 'FirstName'],
  [lastnames, 'LastName'], //3k
  [maleNames, 'MaleName'], //5kb
  [honorifics, 'Honorific'],
  [people, 'Person'],

  [adjectives, 'Adjective'],
  [adverbs, 'Adverb'],
  [conjunctions, 'Conjunction'],
  [currencies, 'Currency'],
  [determiners, 'Determiner'],
  [expressions, 'Expression'],
  [prepositions, 'Preposition'],
  [comparables, 'Comparable'],

  [infinitives, 'Infinitive'], //3kb
  [modals, 'Modal'],
  [verbs, 'Verb'],
  [participles, 'Participle'],
  [pastTense, 'PastTense'],
  [phrasals, 'PhrasalVerb'], //3kb

  // switches - 10kb
  [actorVerb, 'Actor|Verb'],
  [adjGerund, 'Adj|Gerund'],
  [adjNoun, 'Adj|Noun'],
  [adjPast, 'Adj|Past'],
  [adjPresent, 'Adj|Present'],
  [nounVerb, 'Noun|Verb'],
  [nounGerund, 'Noun|Gerund'],
  [personNoun, 'Person|Noun'],
  [personPlace, 'Person|Place'],
  [personDate, 'Person|Date'],
  [personVerb, 'Person|Verb'],
  [personAdj, 'Person|Adj'],
  [unitNoun, 'Unit|Noun'],
]
const lex = {}
for (const [word, tag] of Object.entries(misc)) {
  addWords(lex, [word], tag, 'lexicon/misc.js')
}
for (const [words, tag] of data) {
  addWords(lex, words, tag, tag + ' list')
}
// shared phrases are merged at load-time, and only need to stay unique here
addWords({ ...lex }, Object.keys(shared), 'shared', 'shared frozen lexicon')

export default lex
