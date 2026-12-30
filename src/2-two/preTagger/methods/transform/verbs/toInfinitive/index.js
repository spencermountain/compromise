import { convert } from 'suffix-thumb'
import getTense from '../getTense/index.js'
import conjugate from '../conjugate/index.js'
import { toSet } from '../../../../../_lib.js'
import { Participle, Past, Pres, Ger } from '../../../../tagSet/_lib.js'

const toParts = function (str, model) {
  let prefix = ''
  const prefixes = model.one?.prefixes || {}
  // pull-apart phrasal verb 'fall over'
  let [verb, particle] = str.split(/ /)
  // support 'over cleaned'
  if (particle && prefixes[verb] === true) {
    prefix = verb
    verb = particle
    particle = ''
  }
  return {
    prefix, verb, particle
  }
}


// dunno about these..
const copulas = toSet('are were been is am was be being')

// which model turns each tense into an infinitive
const byTense = {
  [Participle]: 'fromParticiple',
  [Past]: 'fromPast',
  [Pres]: 'fromPresent',
  [Ger]: 'fromGerund',
}

// 'broken' can be tagged as a past-tense, and 'put' as a participle
// so look for a known verb that conjugates back
const fromIrregular = (verb, inf, model) => {
  const { fromPast, fromParticiple } = model.two.models
  const lex = model.one.lexicon || {}
  const isFrom = str => {
    const { PastTense, Participle: pastPrt } = conjugate(str, model)
    return PastTense === verb || pastPrt === verb
  }
  if (isFrom(inf)) {
    return inf
  }
  const others = [convert(verb, fromPast), convert(verb, fromParticiple)]
  return others.find(str => lex[str] && isFrom(str)) || inf
}

const toInfinitive = function (str, model, tense) {
  const { prefix, verb, particle } = toParts(str, model)
  let inf = ''
  if (!tense) {
    tense = getTense(str)
  }
  // a sentence-start can keep its case: 'Is happy'
  const lower = str.toLowerCase()
  if (copulas.has(lower)) {
    inf = 'be'
  } else if (Object.hasOwn(byTense, tense)) {
    inf = convert(verb, model.two.models[byTense[tense]])
    // the model invents 'annull' and 'imperile' for these gerunds
    if (tense === Ger && (verb === 'annulling' || verb === 'imperiling')) {
      inf = verb === 'annulling' ? 'annul' : 'imperil'
    }
    if ((tense === Past || tense === Participle) && !verb.endsWith('ed')) {
      inf = fromIrregular(verb, inf, model)
    }
  } else {
    return str
  }

  // stitch phrasal back on
  if (particle) {
    inf += ' ' + particle
  }
  // stitch prefix back on
  if (prefix) {
    inf = prefix + ' ' + inf
  }
  return inf
}
export default toInfinitive

// console.log(toInfinitive('snarled', { one: {} }))
// console.log(convert('snarled', fromPast))