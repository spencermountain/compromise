import select from '../../_select.js'
const hasSlash = /\//

const api = function (View) {

  class Slashes extends View {
    split() {
      const splitWord = (m) => {
        // only the word - replaceWith() keeps the punctuation around it
        const { text } = m.docs[0][0]
        return m.replaceWith(text.split(hasSlash).join(' '))
      }
      // find each word again, as the document may have changed since
      return this.map((m) => m.match('#SlashedTerm').map(splitWord))
    }
  }
  Slashes.prototype.viewType = 'Slashes'

  View.prototype.slashes = select(Slashes, '#SlashedTerm')
}
export default api
