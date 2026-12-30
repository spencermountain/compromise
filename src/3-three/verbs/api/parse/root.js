// find the main verb, from a verb phrase
const getMain = function (vb) {
  // 'is on' - only the copula is conjugated
  const copula = vb.match('[(is|are|am|was|were|be|been|being)] #Particle$', 0)
  if (copula.found) {
    return copula
  }
  let root = vb
  if (vb.wordCount() > 1) {
    root = vb.not('(#Neg|#Aux|#Mod|#Adv|#Prefix)')
  }
  // fallback to just the last word, sometimes
  if (root.length > 1 && !root.has('#Phrasal #Particle')) {
    root = root.last()
  }
  // look for more modals
  root = root.not('(want|wants|wanted) to')

  // fallback
  if (!root.found) {
    root = vb.not('#Neg')
    return root
  }
  return root
}
export default getMain
