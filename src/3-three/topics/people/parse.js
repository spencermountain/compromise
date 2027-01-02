const given = /^(Male|Female|First)Name$/

const parse = function (m) {
  const res = {}
  res.firstName = m.match('#First+')
  res.lastName = m.match('#Last+')
  // Only the first part of a hyphenated surname may be tagged LastName.
  if (res.lastName.has('@hasHyphen')) {
    res.lastName = res.lastName.union(m.match('(#Last && @hasHyphen) #Hyphenated'))
  }
  // John [William] Smith - a middle name has this tag, too
  if (!res.lastName.has('(abu|abdul|ben)')) {
    const middle = res.lastName.terms().slice(0, -1).not('@hasHyphen')
    res.lastName = res.lastName.not(middle.filter(t => given.test(m.model.one.lexicon[t.text('normal')])))
  }
  res.honorific = m.match('#Hon+')

  // assume 'Mr Springer', or 'Vice President Springer' is a last-name
  if (!res.firstName.found && !res.lastName.found && m.has('^#Hon #Hon? .$')) {
    res.lastName = m.match('.$')
  }
  return res
}
export default parse
