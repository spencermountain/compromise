import {
  Sing, Pres, NN, Vb, Past, Plur, Det, Phrasal, Adj, Prop, Adv, Pron, Poss, Prep,
  Inf, Mod, Conj, Ger, First, Actor, TxtNum, Date, Year, Hyphenated, PluralVerb, AdjPast, NounGerund, AdjNoun,
  Val, Money, Pers,
} from '../../preTagger/tagSet/_lib.js'
import { hasAny, toSet } from '../../_lib.js'
const spatial = toSet('above below under over beside behind against outside inside near beneath underneath aboard')
const demonstratives = toSet('this that these those')
const doForms = toSet('do does did')
const degrees = toSet('very remarkably extremely quite unusually')
// Will, Wíll
const titleCase = /^\p{Lu}[a-z'\u00C0-\u00FF]/u
const clauseBreak = /[,;:]/
// her/his/their/your are seeded with both #Possessive and #Pronoun, because
// earlier passes use that overlap. Their use is settled here, once the main
// sweep has tagged the following noun phrase: determiner use before a noun
// phrase is #Possessive only, object her is #Pronoun only, and standalone
// his keeps both tags, like hers/theirs/ours/yours.
const possessiveDeterminers = toSet('her his their your')
const sharedDeterminers = toSet('my your his her its our their')
const quantifiers = toSet('many few several more most both each every some any much enough')
const ditransitives = toSet(
  'give gave gives given buy bought buys get got gets make made makes send sent sends ' +
  'bring brought brings show showed shows tell told tells offer offered offers hand handed hands ' +
  'pass passed passes lend lent lends sell sold sells fetch fetched fetches order ordered orders ' +
  'pour poured pours save saved saves throw threw throws toss tossed tosses deal dealt deals ' +
  'award awarded awards grant granted grants promise promised promises owe owed owes pay paid pays ' +
  'teach taught teaches feed fed feeds serve served serves deliver delivered delivers mail mailed mails ' +
  'ship shipped ships return returned returns cook cooked cooks write wrote writes sing sang sings ' +
  'play played plays kick kicked kicks'
)
// made her happy, found her alone: an adjective complement, not her happy face
const complementVerbs = toSet(
  'make made makes making keep kept keeps leave left leaves turn turned turns get got gets ' +
  'drive drove drives render rendered renders find found finds see saw sees watch watched watches ' +
  'feel felt feels hear heard hears'
)
// wore her red, chose her red, liked her red: an elided noun after the adjective
const ellipsisVerbs = toSet(
  'wear wore wears wearing choose chose chooses choosing pick picked picks picking ' +
  'prefer preferred prefers like liked likes love loved loves hate hated hates ' +
  'want wanted wants need needed needs take took takes grab grabbed grabs wash washed washes read reads'
)

// Does a noun phrase start after terms[i], for a determiner to determine?
// 2 = a noun head, 1 = modifiers only (her red, her two), 0 = neither.
const nounPhraseAfter = (terms, i) => {
  if (clauseBreak.test(terms[i].post)) {
    return 0
  }
  let modifier = false
  for (let j = i + 1; j < terms.length; j += 1) {
    const term = terms[j]
    // her own, her all, her own book
    if ((term.normal === 'own' || term.normal === 'all') && term.tags.has(Adj)) {
      return 2
    }
    // her red book, her very red book, her well known book
    if (hasAny(term, Adj, Adv)) {
      modifier ||= term.tags.has(Adj)
      continue
    }
    // her two books, her first book, her 2020 book, her $5 book, her one
    if (hasAny(term, Val, Year, Money)) {
      modifier = true
      continue
    }
    // her few books, her several books, her both hands, her no vote
    if ((term.tags.has(Det) && quantifiers.has(term.normal)) ||
      (term.normal === 'no' && terms[j + 1]?.tags.has(NN))) {
      modifier = true
      continue
    }
    // her following book
    if (term.tags.has(Ger) && terms[j + 1]?.tags.has(NN) && !terms[j + 1].tags.has(Pron)) {
      modifier = true
      continue
    }
    // her book, her mother's book, her London home; not give her his book,
    // where his is a pronoun and starts the next noun phrase itself
    if (term.tags.has(NN) && !term.tags.has(Pron)) {
      return 2
    }
    break
  }
  // her red, her two: an elided noun. Not know her well.
  return modifier ? 1 : 0
}

// Collect against the main sweep's output, before either correction pass tags it.
const localCorrections = sentences => {
  const pending = []
  const add = (list, tag, reason) => pending.push([list, tag, reason])
  const remove = (list, tag, reason) => pending.push([list, null, reason, tag])
  sentences.forEach(terms => {
    // Sentence-final relative predicates: 'the dog that barks sleeps'.
    const last = terms.length - 1
    if (terms[last]?.switch === PluralVerb &&
      /^(barks|snores)$/.test(terms[last - 1]?.normal) &&
      /^(that|which|who)$/.test(terms[last - 2]?.normal) &&
      terms[last - 3]?.tags.has(Sing)) {
      add([terms[last - 1], terms[last]], Pres, 'relative-main-verb')
    }
    terms.forEach((term, i) => {
      const next = terms[i + 1]
      const prev = terms[i - 1]
      // the books she read: noun readings can settle in the main sweep.
      if (term.normal === 'read' && /^(he|she|it)$/.test(prev?.normal) &&
        terms[i - 2]?.tags.has(NN) && !terms[i - 2].tags.has(Vb)) {
        add([term], Past, 'embedded-read')
      }
      // The engine-controls failed: the subject becomes plural in the main sweep.
      if (term.switch === AdjPast && prev?.tags.has(Plur) &&
        prev.tags.has(Hyphenated) && !next) {
        add([term], Past, 'hyphen-subject-past')
      }
      // a left-out-type existence
      if (term.normal === 'type' && prev?.post === '-' && terms[i - 2]?.post === '-' &&
        terms[i - 3]?.tags.has(Det) && next?.tags.has(NN) &&
        terms[i - 2].tags.has(Phrasal)) {
        add([terms[i - 2], prev], Adj, 'phrasal-type-adjective')
      }
      // Resolve predicates after noun corrections from the main sweep.
      if (term.switch === PluralVerb && prev?.tags.has(Sing) && !prev.tags.has(Prop) && !prev.tags.has(Poss)) {
        let before = i - 2
        for (; before >= 0; before -= 1) {
          if (!hasAny(terms[before], Adj, Adv)) {
            break
          }
        }
        if (/^(this|that)$/.test(terms[before]?.normal)) {
          add([term], Pres, 'demonstrative-predicate')
        }
        // Each pay rise helps: allow noun modifiers before the singular head.
        for (; before >= 0; before -= 1) {
          if (terms[before].post.includes(',') || !hasAny(terms[before], Sing, Adj, Adv)) {
            break
          }
        }
        if (terms[before]?.normal === 'each' && (!next || !next.tags.has(NN) || next.tags.has(Pron))) {
          add([term], Pres, 'each-predicate')
        }
      }
      // food, clothing and watches (the comma splits the earlier passes).
      if (term.switch === NounGerund && prev?.tags.has(NN) && prev.post.includes(',') &&
        next?.normal === 'and' && terms[i + 2]?.switch === PluralVerb) {
        add([term], NN, 'noun-list-gerund')
        add([terms[i + 2]], Plur, 'noun-list-plural')
      }
      // A comma can split a coordinated predicate before left/right tagging.
      if (term.switch === PluralVerb && prev?.tags.has(Pres) &&
        prev.post.includes(',') && next?.normal === 'and' && terms[i + 2]?.tags.has(Pres)) {
        add([term], Pres, 'coordinated-present')
      }
      // her book / it was her: settle possessive determiner against pronoun use
      if (possessiveDeterminers.has(term.normal) && term.tags.has(Poss) && term.tags.has(Pron)) {
        const after = terms[i + 2]
        let determiner = false
        let pronoun = false
        if (next && (next.normal === 'and' || next.normal === 'or')) {
          // her and his books, against her and me / books for her and his
          determiner = Boolean(after && sharedDeterminers.has(after.normal) && nounPhraseAfter(terms, i + 2))
          pronoun = term.normal === 'her' && !determiner
        } else if (term.normal === 'her' && prev?.tags.has(Vb) && ditransitives.has(prev.normal) && next &&
          (hasAny(next, Val, Money) || quantifiers.has(next.normal) ||
            (next.normal === 'all' && nounPhraseAfter(terms, i + 1) === 2))) {
          // she gave her two books / bought her one: a quantified direct object,
          // against she gave her all and she gave her book
          pronoun = true
        } else if (term.normal === 'her' && prev && (prev.normal === 'and' || prev.normal === 'or') &&
          terms[i - 2]?.tags.has(Pron) && nounPhraseAfter(terms, i) < 2) {
          // me and her left, against she and her sister left
          pronoun = true
        } else if (term.normal === 'her' && prev?.tags.has(Vb) && next?.tags.has(Pers)) {
          // call her Ana, against her Ana called and call her mother
          pronoun = true
        } else if (next && next.tags.has(Vb) && hasAny(next, Ger, Inf)) {
          // her leaving surprised us / about her leaving, against saw her leave.
          // his/their/your leaving is a noun phrase in every position.
          determiner = term.normal !== 'her' || !prev?.tags.has(Vb)
          pronoun = !determiner
        } else if (term.normal === 'her' && prev?.tags.has(Vb) &&
          (!ditransitives.has(prev.normal) || complementVerbs.has(prev.normal)) &&
          !ellipsisVerbs.has(prev.normal) &&
          next && hasAny(next, Adj, Adv) && nounPhraseAfter(terms, i) === 1) {
          // hit her hard, made her happy, against gave her red and wore her red
          pronoun = true
        } else {
          determiner = nounPhraseAfter(terms, i) > 0
          pronoun = term.normal === 'her' && !determiner
        }
        // their/your are never pronouns; standalone his is a possessive pronoun
        if (determiner || term.normal === 'their' || term.normal === 'your') {
          remove([term], Pron, 'possessive-determiner')
        }
        if (pronoun) {
          remove([term], Poss, 'object-pronoun')
        }
      }
      if (!next) {
        return
      }
      if (spatial.has(term.normal) && !term.tags.has(Vb) && hasAny(next, Det, Poss, Pron, Prop)) {
        add([term], Prep, 'space-obj')
      }
      if (demonstratives.has(term.normal)) {
        let end = i + 1
        for (; end < terms.length && terms[end].tags.has(Adv); end += 1) {
          // Skip intervening degree/frequency adverbs.
        }
        const tags = terms[end]?.tags
        if (tags?.has(Inf) && (doForms.has(prev?.normal) || prev?.tags.has(Mod))) {
          add([term], Pron, 'dem-q')
        }
        const subject = term.normal === 'this' || (term.normal === 'that' &&
          (!prev || hasAny(prev, Conj, Vb)))
        if (subject && tags?.has(Pres) && !hasAny(terms[end], Inf, Ger)) {
          add([term], Pron, 'this-finite-subj')
        }
      }
      if (term.normal === 'will' && titleCase.test(term.text)) {
        if (next.tags.has(Past)) {
          add([term], First, 'will-past-subj')
        }
        // modal 'will' is never followed by 'is' - 'Will is tall'
        if ((next.machine || next.normal) === 'is') {
          add([term], First, 'will-is-subj')
        }
      }
      if (term.switch === AdjNoun && next.tags.has(Actor) &&
        degrees.has(prev?.normal) && terms[i - 2]?.tags.has(Det)) {
        add([term], Adj, 'degree-actor')
      }
      // a spoken year may still be un-tagged, when followed by a unit
      if (term.tags.has(TxtNum) && term.tags.has(Date) && !term.tags.has(Year) && next.tags.has(TxtNum)) {
        add([term, next], Date, 'textvalue-date')
      }
    })
  })
  return pending
}

export default localCorrections
