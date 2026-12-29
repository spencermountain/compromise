import parseDate from '../one/index.js'
import repeating from './intervals/index.js'
// ranges
import doTwoTimes from './01-two-times.js'
import doCombos from './combos/index.js'
import doDateRange from './02-date-range.js'
import doOneDate from './03-one-date.js'
import { green, isDebug } from '../../../_debug.js'

const ranges = [].concat(doTwoTimes, doCombos, doDateRange, doOneDate)

const log = msg => {
  if (isDebug()) {
    console.log(`\n  ${green(` ${msg} `)}`) // eslint-disable-line
  }
}

//else, try whole thing, non ranges
const tryFull = function (doc, context) {
  let res = {
    start: null,
    end: null,
  }
  if (!doc.found) {
    return res
  }
  const unit = parseDate(doc, context)
  if (unit) {
    const end = unit.clone().end()
    res = {
      start: unit,
      end: end,
      unit: unit.setTime ? 'time' : unit.unit,
    }
  }
  return res
}

const tryRanges = function (doc, context) {

  // try each template in order
  for (let i = 0; i < ranges.length; i += 1) {
    const fmt = ranges[i]
    const m = doc.match(fmt.match)
    if (m.found) {
      log(`  ---[${fmt.desc}]---`)
      let res = fmt.parse(m, context)
      if (res !== null) {
        // did it return more than one date?
        if (!Array.isArray(res)) {
          res = [res]
        }
        return res
      }
    }
  }
  return null
}

// 'quarter to five' is a time, not a range
const isClockTime = function (doc) {
  // 'quarter to 5pm'
  if (/^((at|by|before|around) )?quarter to [0-9]{1,2} ?(am|pm)$/.test(doc.text('reduced'))) {
    return true
  }
  return doc.has('^(at|by|before|around)? (quarter|half|five|ten|fifteen|twenty|5|10|15|20|25) (to|past|after) (#Cardinal|noon|midday|midnight)$')
}

const dayNames = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday']
// 'at 7am', '5pm to 6pm', but not '5pm until february', or 'now until 5pm'
const isJustTime = function (doc) {
  doc = doc.not('for #Value+ (hour|hours|hr|hrs|minute|minutes|min|mins)')
  return doc.has('#Time') && !doc.has('now') && !doc.has('!(#Time|#Timezone|#Preposition|#Conjunction)')
}

// a time without a date is read as today - in 'every monday at 7am', use the next monday
const nextDay = function (today, weekDays) {
  let d = today
  for (let i = 0; i < 7 && !weekDays[dayNames[d.day()]]; i += 1) {
    d = d.add(1, 'day')
  }
  return d
}

// loop thru each range template
const parseRanges = function (m, context) {
  // parse-out 'every week ..'
  const repeats = repeating(m, context) || {}
  const weekDays = repeats.repeat?.filter?.weekDays
  if (weekDays && isJustTime(m)) {
    context = { ...context, today: nextDay(context.today, weekDays) }
  }
  // try picking-apart ranges
  let found = isClockTime(m) ? null : tryRanges(m, context)
  if (!found) {
    found = [tryFull(m, context)]
  }
  // add the repeat info to each date
  found = found.map((o) => ({ ...repeats, ...o }))
  // ensure start is not after end
  found.forEach((res) => {
    if (res.start && res.end && res.start.d.epoch > res.end.d.epoch) {
      const tmp = res.start
      res.start = res.end
      res.end = tmp
    }
  })
  return found
}
export default parseRanges
