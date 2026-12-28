const postPunct = /[,)"'”’;:\-–—.…!?]/

const contractTerms = function (terms, suffix) {
  //avoid any problematic punctuation
  for (let i = 0; i < terms.length - 1; i++) {
    const t = terms[i]
    if (postPunct.test(t.post)) {
      return
    }
  }
  // set first word as full text
  terms[0].implicit = terms[0].normal
  terms[0].text += suffix
  terms[0].normal += suffix
  // clean-up the others
  terms.slice(1).forEach(t => {
    t.implicit = t.normal
    t.text = ''
    t.normal = ''
  })
  for (let i = 0; i < terms.length - 1; i++) {
    terms[i].post = terms[i].post.replace(/ /, '')
  }
}

// contract each match on its own
const setContraction = function (m, suffix, canEnd) {
  m.docs.forEach(terms => {
    // "i didn't." is fine, but not "yes, i'm." or "wherever you're, call me"
    if (canEnd || !postPunct.test(terms[terms.length - 1].post)) {
      contractTerms(terms, suffix)
    }
  })
}

// [match, suffix, canEnd] - in order, as earlier contractions hide words from later ones
const contractions = [
  // we are -> we're
  ['(we|they|you) are', `'re`],
  // they will -> they'll
  ['(he|she|they|it|we|you) will', `'ll`],
  // she is -> she's
  ['(he|she|they|it|we) is', `'s`],
  // spencer is -> spencer's
  ['#Pers is', `'s`],
  // spencer would -> spencer'd
  ['#Pers would', `'d`],
  // would not -> wouldn't
  ['(is|was|were|had|would|should|could|do|does|did|have|has) not', `n't`, true],
  // can not -> can't
  ['can not', `'t`, true],
  // i have -> i've
  ['(i|we|they) have', `'ve`],
  // would have -> would've
  ['(would|should|could) have', `'ve`, true],
  // i am -> i'm
  ['i am', `'m`],
]

/** turn 'i am' into i'm */
const contract = function () {
  const doc = this.not('@hasContraction')
  contractions.forEach(([match, suffix, canEnd]) => {
    let m = doc.match(match)
    // don't turn he's into he'sn't
    if (suffix === `n't`) {
      m = m.ifNo('@hasContraction')
    }
    setContraction(m, suffix, canEnd)
  })
  return this
}
export default contract
