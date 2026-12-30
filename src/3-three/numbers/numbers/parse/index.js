import parseText from './toNumber/index.js'
import parseFraction from '../../fractions/parse.js'
import spokenYear from '../../../../2-two/preTagger/methods/spokenYear.js'
import { dropUnits, shiftDecimal } from '../_conversion.js'

// 'twenty twenty-six'
const parseYear = str => spokenYear(str.split(/[ -]/))

// '3 to 5 kg' - the first number takes the unit of the second
const punct = '(@hasComma|@hasSemicolon|@hasColon|@hasDash)'
const rangeUnit = function (m) {
  if (!m.found) {
    return ''
  }
  // cheap check of the next term, before any matching
  const [n, start, end] = m.fullPointer[0]
  const terms = m.document[n]
  const next = terms[end] ? terms[end].implicit || terms[end].normal : ''
  const between = next === 'and' && start > 0 && terms[start - 1].normal === 'between'
  if (!between && next !== 'to' && next !== 'through' && next !== 'or') {
    return ''
  }
  if (m.has('(#Money|#Fraction|#Year)') || m.has(`${punct}$`)) {
    return ''
  }
  const val = '(#Value && !@hasComma && !@hasSemicolon && !@hasColon && !@hasDash)+'
  const range = m.after(`^${next} ${val} #Unit`)
  if (range.has('(#Money|#Fraction|#Year)') || range.terms().first().has(punct)) {
    return ''
  }
  return range.match('#Unit$').text('machine')
}

// '-$4.00kg' -> ['-$', '4.00', 'kg']
const numericForm = /^([^0-9.]*)(\.?[0-9][0-9,.]*)([^0-9,.].*)?$/

// '$1.5 million' -> '$'
const leadSymbol = /^(?:minus |negative |[-−])?([$€¥£])[0-9.]/
// 'pounds' can be tagged as a unit, and 'US dollars' has no currency tag
const currencyWord = '(#Currency|dollar|dollars|euro|pound|pounds|quid)'

// the currency symbol of a many-word number, unless its currency is written out, too - '$2 million US dollars'
const findSymbol = function (str, m) {
  const found = str.match(leadSymbol)
  if (found === null || m.after('^!#Value{1,5}').not('usd').has(currencyWord)) {
    return ''
  }
  return found[1]
}

// zeros to add for a short magnitude - '5k'
const magnitudes = { k: 3, m: 6, b: 9, bn: 9 }

const parseNumeric = function (str, m) {
  str = str.replace(/,/g, '')
  const found = str.match(numericForm)
  if (found === null || m.length >= 2) {
    return null
  }
  let [, prefix, num, suffix = ''] = found
  num = Number(num)
  if (Number.isNaN(num)) {
    num = null
  } else if (/[-−]/.test(prefix)) {
    // a leading minus is part of the value - '-5', '-$5', '(-5)'
    num = -num || 0
  }
  prefix = prefix.replace(/[-−]/, '')
  // '5%!'
  suffix = suffix.replace(/[!?]/g, '')
  // strip an ordinal off the suffix
  if (suffix === 'st' || suffix === 'nd' || suffix === 'rd' || suffix === 'th') {
    suffix = ''
  }
  // strip a possessive, too - it gets kept when replaced
  if (suffix === "'s" && m.has('#Poss')) {
    suffix = ''
  }
  // '$2.5m' and '2.5M' are 2,500,000 - but '2.5m' may be metres
  const isMagnitude = /\p{Currency_Symbol}$/u.test(prefix) || suffix === 'k' || suffix === 'bn' || /[0-9]M\b/.test(m.text('text'))
  if (num !== null && isMagnitude && Object.hasOwn(magnitudes, suffix)) {
    num = shiftDecimal(num, magnitudes[suffix])
    suffix = ''
  }
  return {
    prefix,
    num,
    suffix,
  }
}

// get a numeric value from this phrase
const parseNumber = function (m) {
  if (typeof m === 'string') {
    return { num: parseYear(m) ?? parseText(m) }
  }
  m = dropUnits(m)
  let str = m.text('reduced')
  if (m.text().includes('¢')) {
    str = str.replace(/^c|c$/g, '¢')
  }
  // reach for '12 litres'
  const ownUnit = m.growRight('#Unit').match('#Unit$').text('machine')
  const unit = ownUnit || rangeUnit(m)
  // is it in '3,123' format?
  const hasComma = /[0-9],[0-9]/.test(m.text('text'))
  // parse a numeric-number like '$4.00'
  if (m.terms().length === 1 && !m.has('#Mult')) {
    // '1/2' is its quotient, not its numerator
    if (m.has('#Frac') && str.includes('/')) {
      const frac = parseFraction(m)
      let num = null
      if (frac && frac.decimal !== undefined) {
        num = frac.decimal
      }
      return { prefix: '', num, suffix: '', hasComma, unit }
    }
    const res = parseNumeric(str, m)
    if (res !== null) {
      res.hasComma = hasComma
      res.unit = unit
      return res
    }
  }
  // 'minus 5%' keeps its symbol, like '-5%'
  if (m.terms().length === 2 && /^(minus|negative) /.test(str) && !m.has('#Frac')) {
    const res = parseNumeric(str.replace(/^[a-z]+ /, ''), m.terms().last())
    if (res !== null && res.num !== null && res.suffix) {
      return { ...res, num: -res.num || 0, hasComma, unit }
    }
  }
  const prefix = findSymbol(str, m)
  // 'two and a half thousand' is (2 + 0.5) * 1000
  if (m.has('(#Frac && !(a|of|and)) (#Mult && !#Frac && !#Ord)+$')) {
    const mult = m.match('(#Mult && !#Frac && !#Ord)+$')
    const lead = parseNumber(m.not(mult))
    const scale = parseText(mult.text('reduced'))
    if (lead.num !== null && scale) {
      return { ...lead, prefix, num: lead.num * scale, unit }
    }
  }
  // -- parse text-formats --
  // Fractions: remove 'and a half' etc. from the end
  let frPart = m.match('#Frac{2,}$')
  frPart = frPart.found ? frPart : m.match('^#Frac$')
  let fraction = null
  const isNegative = /^(minus |negative |[-−])/.test(str)
  if (frPart.found) {
    if (frPart.has('#Val and #Val #Frac')) {
      frPart = frPart.match('and #Val #Frac')
    }
    fraction = parseFraction(frPart)
    // remove it from our string
    m = m.not(frPart)
    m = m.not('and$')
    str = m.text('reduced')
  }
  let num = null
  if (str) {
    let end = str.length
    for (; end > 0 && /[.!?]/.test(str[end - 1]); end -= 1) {
      // Sentence punctuation is not part of the number.
    }
    const text = str.slice(0, end)
    // the tagger already decided if this is a year
    const year = m.has('#Year') ? parseYear(text) : null
    // '-$2 million' has its sign before the symbol
    num = year ?? parseText(text.replace(/^[-−]/, 'minus '))
    // 'negative zero'
    if (num === 0) {
      num = 0
    }
  }
  // apply numeric fraction - a sign is for the whole number, 'minus five and a half'
  if (fraction && fraction.decimal !== undefined) {
    const isMinus = isNegative || fraction.decimal < 0
    num = Math.abs(num || 0) + Math.abs(fraction.decimal)
    num = isMinus ? -num || 0 : num
  }


  return {
    hasComma,
    prefix,
    num,
    suffix: '',
    isOrdinal: m.has('#Ord'),
    isText: m.has('#TxtNum'),
    isFraction: m.has('#Frac'),
    isMoney: m.has('#Money'),
    unit
  }
}
export default parseNumber
