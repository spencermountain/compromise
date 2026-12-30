import swapVerb from './swap-verb.js'

const swapNoun = function (m, from, lemma) {
  let str = lemma
  const terms = m.termList()
  let isGerund = false
  if (terms.length === 1 && m.has('%Noun|Gerund%')) {
    const conjugate = m.methods.two.transform.verb.conjugate
    isGerund = terms[0].normal === conjugate(from.toLowerCase().trim(), m.model).Gerund
    if (isGerund) {
      str = conjugate(lemma, m.model).Gerund
    }
  }
  if (!isGerund && m.has('#Plur')) {
    const toPlural = m.methods.two.transform.noun.toPlural
    str = toPlural(lemma, m.model)
  }
  m.replaceWith(str, { possessives: true })
  return m
}

const swapAdverb = function (m, lemma) {
  const { toAdverb } = m.methods.two.transform.adjective
  const adv = toAdverb(lemma, m.model)
  if (adv) {
    m.replaceWith(adv)
  }
  return m
}
const swapAdjective = function (m, lemma) {
  const { toComparative, toSuperlative } = m.methods.two.transform.adjective
  let str = lemma
  if (m.has('#Comp')) {
    str = toComparative(str, m.model)
  } else if (m.has('#Sup')) {
    str = toSuperlative(str, m.model)
  }
  if (str) {
    m.replaceWith(str)
  }
  return m
}

const swap = function (from, to, tag) {
  const reg = from.split(/ /g).map(str => str.toLowerCase().trim()).filter(str => str).map(str => `{${str}}`).join(' ')
  let m = this.match(reg)
  // guard against some homonyms
  if (tag) {
    m = m.if(tag)
  }
  if (!m.has('#Verb') && !m.has('#NN') && !m.has('#Adv') && !m.has('#Adj')) {
    return this
  }
  this.uncache()
  const ptrs = []
  m.forEach(one => {
    let out = one
    if (one.has('#Verb')) {
      out = swapVerb(one, to)
    } else if (one.has('#NN')) {
      out = swapNoun(one, from, to)
    } else if (one.has('#Adv')) {
      out = swapAdverb(one, to)
    } else if (one.has('#Adj')) {
      out = swapAdjective(one, to)
    } else {
      out = one.replaceWith(to)
    }
    ptrs.push(...out.fullPointer)
  })
  m.ptrs = ptrs
  return m
}
export default swap