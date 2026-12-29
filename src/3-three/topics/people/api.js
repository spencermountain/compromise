import select from '../../_select.js'
import keepClass, { jsonWith, cloneSelection } from '../../_lib.js'
import find from './find.js'
import parse from './parse.js'
import gender from './gender.js'


const addMethod = function (View) {
  /**
   *
   */
  class People extends View {
    parse(n) {
      return this.getNth(n).map(parse, [])
    }
    json(n) {
      return jsonWith(this, n, 'person', p => {
        // read the names from a copy, without its possessive - "Biden's" → 'biden'
        const tmp = cloneSelection(p)
        tmp.possessives().strip()
        const parsed = parse(tmp)
        // The normal text preset replaces hyphens with spaces.
        const format = parsed.lastName.has('@hasHyphen') ? { form: 'normal', keepEndPunct: false } : 'normal'
        return {
          firstName: parsed.firstName.text('normal'),
          lastName: parsed.lastName.text(format),
          honorific: parsed.honorific.text('normal'),
          presumed_gender: gender(parsed, p),
        }
      })
    }
    // used for co-reference resolution only
    presumedMale() {
      return this.filter(m => {
        return m.has('(#MaleName|mr|mister|sr|jr|king|pope|prince|sir)')//todo configure these in .world
      })
    }
    presumedFemale() {
      return this.filter(m => {
        return m.has('(#FemaleName|mrs|miss|queen|princess|madam)')
      })
    }
  }
  keepClass(People, 'People')

  View.prototype.people = select(People, find, true)
}
export default addMethod
