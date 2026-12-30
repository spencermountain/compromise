import test from 'tape'
import nlp from '../lib.js'
const here = '[three/money/cent-symbol] '

const makeRand = seed => {
  let state = seed
  return () => {
    state = (state * 48271) % 2147483647
    return (state - 1) / 2147483646
  }
}

test(here + 'prefix cent arithmetic preserves symbol and value', t => {
  const cases = [
    ['it costs ¢50', 'add', 1, 'it costs ¢150', '¢150', 1.5],
    ['it costs ¢50', 'add', 0.01, 'it costs ¢51', '¢51', 0.51],
    ['it costs ¢50', 'subtract', 1, 'it costs -¢50', '-¢50', -0.5],
    ['it costs ¢50', 'set', 0.25, 'it costs ¢25', '¢25', 0.25],
    ['it costs ¢50', 'set', -0.25, 'it costs -¢25', '-¢25', -0.25],
    ['it costs ¢50', 'set', 0, 'it costs ¢0', '¢0', 0],
    ['it costs ¢50', 'increment', undefined, 'it costs ¢150', '¢150', 1.5],
    ['it costs ¢50', 'decrement', undefined, 'it costs -¢50', '-¢50', -0.5],
    ['it costs ¢50', 'plus', 0.5, 'it costs ¢100', '¢100', 1],
    ['it costs ¢50', 'minus', 0.25, 'it costs ¢25', '¢25', 0.25],
    ['¢0.50', 'add', 0.01, '¢1.50', '¢1.50', 0.015],
    ['¢1,200', 'add', 1, '¢1,300', '¢1,300', 13],
    ['¢1,200', 'subtract', 1, '¢1,100', '¢1,100', 11],
  ]
  cases.forEach(([input, method, operand, expectedDoc, expectedSel, expectedNum]) => {
    const doc = nlp(input)
    const result = doc.money()[method](operand)
    t.equal(doc.text(), expectedDoc, `${input} ${method} doc`)
    t.equal(result.text(), expectedSel, `${input} ${method} selection`)
    t.equal(result.viewType, 'Money', `${input} ${method} class`)
    t.deepEqual(result.get(), [expectedNum], `${input} ${method} get`)
    t.deepEqual(nlp(doc.text()).money().get(), [expectedNum], `${input} ${method} reparse`)
  })
  // Crossing zero and coming back must keep recognizing the signed prefix cent.
  const chain = nlp('it costs ¢50').money().subtract(1).add(1)
  t.equal(chain.text(), '¢50', 'cross zero round trip text')
  t.deepEqual(chain.get(), [0.5], 'cross zero round trip value')
  t.end()
})

test(here + 'signed, punctuated, and compound cent amounts', t => {
  const cases = [
    ['-¢50', -0.5, 'add', 1, '¢50', 0.5],
    ['it costs -¢50', -0.5, 'subtract', 1, 'it costs -¢150', -1.5],
    ['+¢50', 0.5, 'add', 0.01, '¢51', 0.51],
    ['¢+50', 0.5, 'add', 1, '¢150', 1.5],
    ['¢-50', -0.5, 'add', 1, '¢50', 0.5],
    ['¢-50', -0.5, 'subtract', 1, '-¢150', -1.5],
    ['(¢50)', 0.5, 'add', 1, '(¢150)', 1.5],
    ['(-¢50)', -0.5, 'add', 1, '(¢50)', 0.5],
    ['(-¢50)', -0.5, 'subtract', 1, '(-¢150)', -1.5],
    ['it costs (-¢50)', -0.5, 'add', 1, 'it costs (¢50)', 0.5],
    ['"¢50"', 0.5, 'add', 0.25, '"¢75"', 0.75],
    ['"-¢50"', -0.5, 'add', 1, '"¢50"', 0.5],
    ['[-¢50]', -0.5, 'add', 1, '[¢50]', 0.5],
    ['5 dollars and ¢50', 5.5, 'add', 1, '6 dollars and ¢50', 6.5],
    ['5 dollars and ¢90', 5.9, 'add', 0.2, '6 dollars and ¢10', 6.1],
    ['$5 and ¢50', 5.5, 'add', 0.01, '$5 and ¢51', 5.51],
  ]
  cases.forEach(([input, startVal, method, operand, expectedDoc, expectedVal]) => {
    const doc = nlp(input)
    t.deepEqual(doc.money().get(), [startVal], `${input} initial get`)
    doc.money()[method](operand)
    t.equal(doc.text(), expectedDoc, `${input} ${method} doc`)
    t.deepEqual(nlp(doc.text()).money().get(), [expectedVal], `${input} ${method} reparse`)
  })

  // Conversions and multi-word cent forms keep their cent unit and sign.
  t.equal(nlp('-¢50').money().toText().text(), 'minus fifty cents', '-¢50 toText')
  t.deepEqual(nlp('-¢50').money().toText().get(), [-0.5], '-¢50 toText get')
  t.equal(nlp('-¢1200').money().toLocaleString().text(), '-¢1,200', '-¢1200 toLocaleString')
  t.deepEqual(nlp('minus ¢50').money().get(), [-0.5], 'minus ¢50 get')
  t.equal(nlp('minus ¢50').money().toText().text(), 'minus fifty cents', 'minus ¢50 toText')
  t.equal(nlp('¢50 million').money().toNumber().text(), '¢50000000', '¢50 million toNumber')
  t.equal(nlp('¢50 million').money().add(1).text(), 'fifty million one hundred cents', '¢50 million add')

  // Suffix cent after non-digits keeps ¢ (no regression vs dev).
  t.equal(nlp('5k¢').money().add(1).text(), '105k¢', '5k¢ keeps ¢')
  t.equal(nlp('250US¢').money().add(1).text(), '350us¢', '250US¢ keeps ¢')
  t.equal(nlp('50.¢').money().add(1).text(), '150¢', '50.¢ keeps ¢')
  // Typographic dashes and malformed signs before/inside ¢ are not misparsed as positive.
  for (const input of ['¢\u221250', '\u2212¢50', '\u2013¢50', '\u2014¢50', '(\u2212¢50)', '--¢50', '-(¢50)']) {
    const doc = nlp(input)
    t.equal(doc.money().found, false, `${input} is not misparsed as money`)
    doc.money().add(1)
    t.equal(doc.text(), input, `${input} unchanged`)
  }

  // Direct .numbers() arithmetic on a money selection keeps ¢.
  const numDoc = nlp('it costs -¢50')
  numDoc.money().numbers().add(1)
  t.equal(numDoc.text(), 'it costs -¢49', 'numbers() add on -¢50')
  t.end()
})

test(here + 'qualified cent amounts preserve qualifiers and ASCII c', t => {
  const cases = [
    ['¢50 CAD', 'CAD', 0.5, 'add', 1, '¢150 CAD', 1.5],
    ['CAD ¢50', 'CAD', 0.5, 'add', 1, 'CAD ¢150', 1.5],
    ['¢50 USD', 'USD', 0.5, 'add', 0.01, '¢51 USD', 0.51],
    ['USD ¢50', 'USD', 0.5, 'subtract', 0.25, 'USD ¢25', 0.25],
    ['¢50CAD', 'CAD', 0.5, 'add', 1, '¢150CAD', 1.5],
    ['¢50USD', 'USD', 0.5, 'subtract', 1, '-¢50USD', -0.5],
    ['-¢50 CAD', 'CAD', -0.5, 'add', 1, '¢50 CAD', 0.5],
    ['CAD -¢50', 'CAD', -0.5, 'add', 1, 'CAD ¢50', 0.5],
    ['USD -¢50', 'USD', -0.5, 'add', 1, 'USD ¢50', 0.5],
    ['CAD (-¢50)', 'CAD', -0.5, 'add', 1, 'CAD (¢50)', 0.5],
    ['CAD ¢-50', 'CAD', -0.5, 'add', 1, 'CAD ¢50', 0.5],
    ['CAD -50¢', 'CAD', -0.5, 'add', 1, 'CAD 50¢', 0.5],
    ['-¢50CAD', 'CAD', -0.5, 'subtract', 1, '-¢150CAD', -1.5],
    ['50¢CAD', 'CAD', 0.5, 'add', 1, '150¢CAD', 1.5],
    ['50¢USD', 'USD', 0.5, 'add', 0.01, '51¢USD', 0.51],
    ['-50¢CAD', 'CAD', -0.5, 'add', 1, '50¢CAD', 0.5],
    ['50¢ CAD', 'CAD', 0.5, 'add', 1, '150¢ CAD', 1.5],
    ['CAD 50¢', 'CAD', 0.5, 'add', 1, 'CAD 150¢', 1.5],
  ]
  cases.forEach(([input, cur, startVal, method, operand, expectedDoc, expectedVal]) => {
    const doc = nlp(input)
    t.deepEqual(doc.money().currency(), [cur], `${input} currency`)
    t.deepEqual(doc.money().get(), [startVal], `${input} get`)
    doc.money()[method](operand)
    t.equal(doc.text(), expectedDoc, `${input} ${method} doc`)
    t.deepEqual(nlp(doc.text()).money().get(), [expectedVal], `${input} ${method} reparse`)
    t.deepEqual(nlp(doc.text()).money().currency(), [cur], `${input} ${method} currency`)
  })
  t.equal(nlp('50¢CAD').money().toLocaleString().text(), '50¢cad', '50¢CAD toLocaleString keeps cent symbol')
  // Leading minus before qualifier must remain negative (no regression vs dev).
  t.deepEqual(nlp('-CAD 5').money().get(), [-5], '-CAD 5 stays negative')
  t.deepEqual(nlp('-USD 5').money().get(), [-5], '-USD 5 stays negative')
  t.deepEqual(nlp('(-CAD 5)').money().get(), [-5], '(-CAD 5) stays negative')
  t.deepEqual(nlp('-USD ¢50').money().get(), [-0.5], '-USD ¢50 stays negative')
  t.end()
})

test(here + 'plain ASCII c tokens are untouched alone or alongside ¢', t => {
  const plain = ['c50', '-c50', 'C50', 'c50 CAD', 'CAD c50', '50c', '50c CAD']
  plain.forEach(input => {
    const doc = nlp(input)
    t.equal(doc.money().found, false, `${input} is not money`)
    doc.money().add(1)
    t.equal(doc.text(), input, `${input} unchanged`)
  })
  // 'CAD 50c' parses as CAD dollars with unit 'c', never as cents.
  t.deepEqual(nlp('CAD 50c').money().get(), [50], 'CAD 50c stays 50 CAD, not cents')
  t.equal(nlp('CAD 50c').money().add(1).text().includes('¢'), false, 'CAD 50c never gains ¢')
  // Plain ASCII '50c' in numbers() stays ASCII 'c', never turned into '¢'.
  t.deepEqual(nlp('50c').numbers().parse()[0].suffix, '', '50c numbers() has no ¢ suffix')
  t.equal(nlp('50c').numbers().add(1).text().includes('¢'), false, '50c numbers().add(1) never gains ¢')

  const mixed = [
    ['model c50 costs ¢50', 'model c50 costs ¢150', [1.5]],
    ['item 50c costs ¢50', 'item 50c costs ¢150', [1.5]],
    ['model c50 costs -¢50 CAD', 'model c50 costs ¢50 CAD', [0.5]],
  ]
  mixed.forEach(([input, expectedDoc, expectedVal]) => {
    const doc = nlp(input)
    doc.money().add(1)
    t.equal(doc.text(), expectedDoc, `${input} mixed doc`)
    t.deepEqual(nlp(doc.text()).money().get(), expectedVal, `${input} mixed get`)
  })

  // Two-way interaction: prefix ¢ with ASCII c, and ASCII c with suffix ¢.
  t.equal(nlp('¢50c').money().add(1).text(), '¢150c', 'prefix ¢ keeps trailing ASCII c')
  t.equal(nlp('¢50-c60').money().add(1).text(), '¢150-c60', '¢50-c60 keeps ASCII c60')
  t.equal(nlp('50c-60¢').money().add(1).text(), '150c-60¢', '50c-60¢ keeps ASCII 50c')
  t.equal(nlp('50¢-60c').money().add(1).text(), '150¢-60c', '50¢-60c keeps ASCII 60c')
  const tail = nlp('c50¢')
  t.equal(tail.money().found, false, 'c50¢ is not mistaken for prefix ¢')
  t.equal(tail.text(), 'c50¢', 'c50¢ text unchanged')
  t.end()
})

test(here + 'property: randomized prefix and suffix cent arithmetic round-trips cleanly', t => {
  const rand = makeRand(20261230)
  const pick = arr => arr[Math.floor(rand() * arr.length)]
  const forms = [
    { style: 'prefix', wrap: '', qualPre: '', qualPost: '', cur: 'cent' },
    { style: 'prefix', wrap: 'paren', qualPre: '', qualPost: '', cur: 'cent' },
    { style: 'prefix', wrap: 'quote', qualPre: '', qualPost: '', cur: 'cent' },
    { style: 'prefix', wrap: 'sent', qualPre: '', qualPost: '', cur: 'cent' },
    { style: 'prefix', wrap: '', qualPre: '', qualPost: ' CAD', cur: 'CAD' },
    { style: 'prefix', wrap: '', qualPre: 'CAD ', qualPost: '', cur: 'CAD' },
    { style: 'prefix', wrap: '', qualPre: '', qualPost: ' USD', cur: 'USD' },
    { style: 'prefix', wrap: '', qualPre: 'USD ', qualPost: '', cur: 'USD' },
    { style: 'prefix', wrap: '', qualPre: '', qualPost: 'CAD', cur: 'CAD' },
    { style: 'prefix', wrap: '', qualPre: '', qualPost: 'USD', cur: 'USD' },
    { style: 'suffix', wrap: '', qualPre: '', qualPost: '', cur: 'cent' },
    { style: 'suffix', wrap: '', qualPre: '', qualPost: ' CAD', cur: 'CAD' },
    { style: 'suffix', wrap: '', qualPre: '', qualPost: 'CAD', cur: 'CAD' },
    { style: 'suffix', wrap: '', qualPre: '', qualPost: 'USD', cur: 'USD' },
  ]
  const signs = ['', '-', '+']

  let checked = 0
  for (let i = 0; i < 120; i += 1) {
    const form = pick(forms)
    const sign = pick(signs)
    const cents = Math.floor(rand() * 5000)
    const dec = pick([0, 0, 1, 2])
    const frac = dec === 0 ? 0 : Math.floor(rand() * (10 ** dec))
    const scalePow = 10 ** dec
    const rawUnits = cents * scalePow + frac
    const numStr = dec === 0 ? String(cents) : `${cents}.${String(frac).padStart(dec, '0')}`
    const core = form.style === 'prefix' ? `${sign}¢${numStr}` : `${sign}${numStr}¢`
    let token = `${form.qualPre}${core}${form.qualPost}`
    if (form.wrap === 'paren') {
      token = `(${token})`
    } else if (form.wrap === 'quote') {
      token = `"${token}"`
    } else if (form.wrap === 'sent') {
      token = `model c${cents} costs ${token}.`
    }

    const signedUnits = sign === '-' ? -rawUnits : rawUnits
    const deltaCents = Math.floor(rand() * 400) - 200
    if (deltaCents === 0) {
      continue
    }
    const deltaMajor = deltaCents / 100
    const expectedMajor = (signedUnits + deltaCents * scalePow) / (100 * scalePow)

    const doc = nlp(token)
    const afterAdd = doc.money().add(deltaMajor)
    const textAfterAdd = doc.text()
    const reparsed = nlp(textAfterAdd).money()

    if (!textAfterAdd.includes('¢') ||
      (form.style === 'prefix' && /¢[a-z]/i.test(textAfterAdd)) ||
      ((form.qualPre + form.qualPost).includes('CAD') && !textAfterAdd.includes('CAD')) ||
      ((form.qualPre + form.qualPost).includes('USD') && !textAfterAdd.includes('USD'))) {
      t.fail(`corrupted cent symbol for ${token} + ${deltaMajor} => ${textAfterAdd}`)
      break
    }
    if (form.wrap === 'sent' && !textAfterAdd.startsWith(`model c${cents} costs `)) {
      t.fail(`plain ASCII c token mutated for ${token} => ${textAfterAdd}`)
      break
    }
    const got = reparsed.get()[0]
    if (Math.abs((got ?? NaN) - expectedMajor) > 1e-9) {
      t.fail(`wrong value for ${token} + ${deltaMajor}: got ${got}, want ${expectedMajor} (${textAfterAdd})`)
      break
    }
    if (reparsed.currency()[0] !== form.cur) {
      t.fail(`wrong currency for ${token} + ${deltaMajor}: got ${reparsed.currency()[0]}, want ${form.cur}`)
      break
    }
    // Round-trip inverse: subtract the same delta returns to original value.
    afterAdd.subtract(deltaMajor)
    const back = nlp(doc.text()).money().get()[0]
    const origMajor = signedUnits / (100 * scalePow)
    if (Math.abs((back ?? NaN) - origMajor) > 1e-9) {
      t.fail(`inverse failed for ${token}: back=${back}, orig=${origMajor} (${doc.text()})`)
      break
    }
    checked += 1
  }
  t.ok(checked >= 100, `checked ${checked} randomized cent cases`)
  t.end()
})
