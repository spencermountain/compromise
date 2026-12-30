import { isTitleCase, toTitleCase } from '../../../1-one/change/api/lib/_case.js'
import contract from './contract.js'

const api = function (View) {
  /** */
  class Contractions extends View {
    /** i've -> 'i have' */
    expand() {
      this.docs.forEach(terms => {
        // uppercase, then lowercase - also 'Tis
        const capital = isTitleCase(terms[0].text)
        terms.forEach((t, i) => {
          // an overlapping match may have expanded it already
          t.text = t.implicit || t.text
          delete t.implicit
          //add whitespace
          if (i < terms.length - 1 && t.post === '') {
            t.post += ' '
          }
          // flag it as dirty
          t.dirty = true
        })
        // make the first word title-case?
        if (capital) {
          terms[0].text = toTitleCase(terms[0].text)
        }
      })
      this.compute('normal') //re-set normalized text
      return this
    }
  }
  Contractions.prototype.viewType = 'Contraction'
  // add fn to View
  View.prototype.contractions = function (n) {
    const m = this.match('@hasContraction')
    const selected = m.getNth(n)
    return new Contractions(selected.document, selected.pointer)
  }
  View.prototype.contract = contract
}

export default api
