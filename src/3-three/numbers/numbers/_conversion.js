import { symbolWords } from './format/suffix.js'

// Shift decimal places without introducing multiplication rounding artifacts.
const shiftDecimal = (num, places) => {
  const [coefficient, exponent = '0'] = String(num).split('e')
  return Number(`${coefficient}e${Number(exponent) + places}`)
}

// Keep generated values readable by the number parser.
const decimalText = num => {
  const str = String(num)
  if (!str.includes('e')) {
    return str
  }
  const [coefficient, exponent] = str.split('e')
  const sign = num < 0 ? '-' : ''
  const unsigned = coefficient.replace('-', '')
  const digits = unsigned.replace('.', '')
  const point = unsigned.split('.')[0].length + Number(exponent)
  if (point <= 0) {
    return `${sign}0.${'0'.repeat(-point)}${digits}`
  }
  if (point >= digits.length) {
    return sign + digits + '0'.repeat(point - digits.length)
  }
  return `${sign}${digits.slice(0, point)}.${digits.slice(point)}`
}

const decimalFraction = num => {
  const [coefficient, exponent = '0'] = String(num).split('e')
  const places = (coefficient.split('.')[1] || '').length - Number(exponent)
  let numerator = BigInt(coefficient.replace('.', ''))
  let denominator = 1n
  if (places > 0) {
    denominator = 10n ** BigInt(places)
  } else {
    numerator *= 10n ** BigInt(-places)
  }
  let divisor = numerator < 0n ? -numerator : numerator
  for (let remainder = denominator; remainder !== 0n;) {
    const next = divisor % remainder
    divisor = remainder
    remainder = next
  }
  return [numerator / divisor, denominator / divisor]
}

const isPercent = value => value.has('#Pct') || value.after('^per cent').found

// the words toText() writes for a symbol are not part of the number - 'five [percent]'
const unitWord = `(#Currency|#Unit|${symbolWords.join('|')})`
const dropUnits = value => {
  // cheap check of the last term, before any matching
  if (value.docs[0]?.at(-1).tags.has('Value') || !value.has(`#Value ${unitWord}+$`)) {
    return value
  }
  return value.not(`${unitWord}+$`)
}

// the sign and point of '(-.5)' are stored as pre-punctuation - drop them, the new text has its own
const dropPreSign = value => {
  const first = value.docs[0][0]
  first.pre = first.pre.replace(/(?<!\.)\.$/, '').replace(/[-−]$/, '')
}

// '(2)' is one word, like a list marker - the new text keeps its brackets
const bracketed = /^\(.*\)$/
const replaceValue = function (value, str, keep) {
  dropPreSign(value)
  const terms = value.docs[0]
  if (terms.length === 1 && bracketed.test(terms[0].text) && !bracketed.test(str)) {
    str = `(${str})`
  }
  return value.replaceWith(str, keep)
}

const replaceNumber = (value, str) => replaceValue(value, str).firstTerm()

// Unicode normalization maps '¢' to 'c'; restore each '¢' from its original term.
const restoreCent = m => {
  const reduced = m.text('reduced')
  if (!m.text().includes('¢')) {
    return reduced
  }
  const unicode = m.world.model.one.unicode || {}
  const flags = []
  for (const terms of m.docs) {
    for (const term of terms) {
      const raw = term.text || ''
      const word = term.root || term.implicit || term.normal || ''
      const count = (word.match(/c/g) || []).length
      if (!raw.includes('¢')) {
        for (let i = 0; i < count; i += 1) {
          flags.push(false)
        }
        continue
      }
      const found = []
      for (const ch of raw) {
        const low = ch.toLowerCase()
        if (low === 'c' || unicode[low] === 'c') {
          found.push(ch === '¢')
        }
      }
      if (found.length === count) {
        flags.push(...found)
      } else {
        for (let i = 0; i < count; i += 1) {
          flags.push(false)
        }
      }
    }
  }
  let idx = 0
  return reduced.replace(/c/g, () => (flags[idx++] ? '¢' : 'c'))
}

export { shiftDecimal, decimalText, decimalFraction, isPercent, replaceNumber, replaceValue, unitWord, dropUnits, restoreCent }
