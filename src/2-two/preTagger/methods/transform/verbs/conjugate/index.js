import { convert } from 'suffix-thumb'
import { Adj } from '../../../../tagSet/_lib.js'

// mistake, overdraw, undertake
const prefix = /^(back|be|brow|fore?|ghost|inter|mis|out|over|par|re|under)/

// the packed model only knows the double-l roots (fulfill, enroll, ...),
// so the single-l spellings conjugate to themselves or lose the doubling
const exceptions = {
  fulfil: { PastTense: 'fulfilled', Gerund: 'fulfilling' },
  enrol: { PastTense: 'enrolled', Gerund: 'enrolling' },
  instil: { PastTense: 'instilled', Gerund: 'instilling' },
  distil: { PastTense: 'distilled', Gerund: 'distilling' },
  annul: { Gerund: 'annulling' },
  imperil: { Gerund: 'imperiling' },
}

const isParticiple = (str, model) => {
  const lex = model.one.lexicon || {}
  return lex[str] === 'Participle' || lex[str] === Adj
}

//we run this on every verb in the lexicon, so please keep it fast
//we assume the input word is a proper infinitive
const conjugate = function (inf, model) {
  const { toPast, toPresent, toGerund, toParticiple } = model.two.models
  // ad-hoc Copula response
  if (inf === 'be') {
    return {
      Infinitive: inf,
      Gerund: 'being',
      PastTense: 'was',
      Participle: 'been',
      PresentTense: 'is',
    }
  }
  // pull-apart phrasal verb 'fall over'
  const [str, particle = ''] = inf.split(' ')
  const found = {
    Infinitive: str,
    PastTense: convert(str, toPast),
    PresentTense: convert(str, toPresent),
    Gerund: convert(str, toGerund),
    FutureTense: 'will ' + str
  }
  if (exceptions[str]) {
    Object.assign(found, exceptions[str])
  }
  // add past-participle if it's interesting
  // drive -> driven (not drove)
  let pastPrt = convert(str, toParticiple)
  if (/(came|ran)$/.test(found.PastTense)) {
    // became -> become, ran -> run
    found.Participle = str
  } else if (pastPrt !== inf && pastPrt !== found.PastTense) {
    // ensure it's a known participle, or built on one (mistaken, overdrawn)
    const isIrregular = !found.PastTense.endsWith('ed')
    if (isParticiple(pastPrt, model) || (isIrregular && isParticiple(pastPrt.replace(prefix, ''), model))) {
      // one exception
      if (inf === 'play') {
        pastPrt = 'played'
      }
      found.Participle = pastPrt
    }
  }
  // put phrasal-verbs back together again
  if (particle) {
    Object.keys(found).forEach(k => {
      found[k] += ' ' + particle
    })
  }
  return found
}


export default conjugate

// console.log(toPresent.rules.y)
// console.log(convert('buy', toPresent))
