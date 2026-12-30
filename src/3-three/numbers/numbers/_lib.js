import parse from './parse/index.js'
import format from './format/index.js'
import agree from './agree.js'
import { dropPreSign, unitWord, dropUnits } from './_conversion.js'
import { keepWord } from '../../_lib.js'
import { Ord, Card, TxtNum } from '../../../2-two/preTagger/tagSet/_lib.js'

// Keep conversion skips and format choices specific to each public method.
const convert = (view, tag, skip, getFormat) => {
  const res = view._mapNumbers(val => {
    if (skip(val)) {
      return val
    }
    val = dropUnits(val)
    // a slash-fraction is spelled out as a fraction - '1/2' -> 'one half'
    if (val.has('(#Frac && #Numeric)')) {
      return tag === TxtNum ? val.fractions().toText() : val
    }
    const obj = parse(val)
    if (obj.num === null) {
      return val
    }
    // amounts, percentages and decimals have no ordinal form -
    // leave '50%', '$5', 'five dollars' and '2.5' alone
    if (tag === Ord && (!Number.isInteger(obj.num) || obj.suffix || obj.unit || (obj.prefix && obj.prefix !== '+' && obj.prefix !== '-'))) {
      return val
    }
    const str = format(obj, getFormat(val))
    dropPreSign(val)
    val.replaceWith(str, { ...keepWord, possessives: true })
    // Generated unit words keep their noun tags.
    val.not(unitWord).tag(tag)
    // the tagger misses these - 'won' reads as a verb, 'kip' as a first name
    val.match('(won|kip|colón|yen|baht)').tag(['Currency', 'Unit'])
    val.match('(euro|ruble)').tag('Currency')
    if (tag === Ord || tag === Card) {
      agree(val, tag === Ord || obj.num === 1)
    }
    return val
  })
  return view.update(res.pointer)
}

export default convert
