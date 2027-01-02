import spacetime from 'spacetime'
import { knownTimes } from '../_lib.js'

class Unit {
  constructor(input, unit, context, setTime) {
    this.unit = unit || 'day'
    this.setTime = setTime || false
    context ||= {}
    let today = {}
    if (context.today) {
      today = {
        date: context.today.date(),
        month: context.today.month(),
        year: context.today.year(),
      }
    }
    if (input && input.month === 'sept') {
      input.month = 'sep'
    }
    // set it to the beginning of the given unit
    const d = spacetime(input, context.timezone, { today: today, dmy: context.dmy })
    Object.defineProperty(this, 'd', {
      enumerable: false,
      writable: true,
      value: d,
    })
    Object.defineProperty(this, 'context', {
      enumerable: false,
      writable: true,
      value: context,
    })
  }
  // make a new one - keep the subclass, and exact state, without re-running the constructor
  clone() {
    const copy = Object.create(Object.getPrototypeOf(this))
    Object.assign(copy, this)
    Object.defineProperty(copy, 'd', { enumerable: false, writable: true, value: this.d })
    Object.defineProperty(copy, 'context', { enumerable: false, writable: true, value: this.context })
    return copy
  }
  log() {
    console.log('--')//eslint-disable-line
    this.d.log()
    console.log('\n')//eslint-disable-line
    return this
  }
  applyShift(obj = {}) {
    Object.keys(obj).forEach((unit) => {
      this.d = this.d.add(obj[unit], unit)
      if (unit === 'hour' || unit === 'minute' || unit === 'second') {
        this.setTime = true
      }
    })
    return this
  }
  applyTime(str) {
    if (str) {
      // 'noon', 'midnight'
      if (Object.hasOwn(knownTimes, str)) {
        str = knownTimes[str]
      }
      const justHour = /^[0-9]{1,2}$/
      if (justHour.test(str)) {
        this.d = this.d.hour(str)
      } else {
        this.d = this.d.time(str)
      }
      // wiggle the best am/pm - but not for unambiguous 24-hour times
      const amPM = /[ap]m/.test(str)
      const is24Hour = /^(0[0-9]|1[3-9]|2[0-3]):/.test(str) || Number(str) > 12
      if (!amPM && !is24Hour) {
        const tooEarly = this.d.time('6:00am')
        if (this.d.isBefore(tooEarly)) {
          this.d = this.d.ampm('pm')
        }
        const tooLate = this.d.time('10:00pm')
        if (this.d.isAfter(tooLate)) {
          this.d = this.d.ampm('am')
        }
      }
    } else {
      this.d = this.d.startOf('day') //zero-out time
    }
    this.setTime = true
    return this
  }
  applyWeekDay(day) {
    if (day) {
      const epoch = this.d.epoch
      this.d = this.d.day(day)
      if (this.d.epoch < epoch) {
        this.d = this.d.add(1, 'week')
      }
    }
    return this
  }
  applyRel(rel) {
    if (rel === 'next') {
      return this.next()
    }
    if (rel === 'last' || rel === 'this-past') {
      // special 'this past' logic is handled in WeekDay
      return this.last()
    }
    return this
  }
  applySection(section) {
    if (section === 'start') {
      return this.start()
    }
    if (section === 'end') {
      return this.end()
    }
    if (section === 'middle') {
      return this.middle()
    }
    return this
  }
  format(fmt) {
    return this.d.format(fmt)
  }
  start() {
    this.d = this.d.startOf(this.unit)
    // do we have a custom day-start?
    if (this.context.dayStart) {
      this.d = this.d.time(this.context.dayStart)
    }
    return this
  }
  end() {
    // do we have a custom day-end?
    this.d = this.d.endOf(this.unit)
    if (this.context.dayEnd) {
      this.d = this.d.startOf('day')
      const dayEnd = this.d.time(this.context.dayEnd)
      if (dayEnd.isAfter(this.d)) {
        this.d = dayEnd
        return this
      }
    }
    return this
  }
  middle() {
    const diff = this.d.diff(this.d.endOf(this.unit))
    const minutes = Math.round(diff.minutes / 2)
    this.d = this.d.add(minutes, 'minutes')
    return this
  }
  // move it to 3/4s through
  beforeEnd() {
    const diff = this.d.startOf(this.unit).diff(this.d.endOf(this.unit))
    const mins = Math.round(diff.minutes / 4)
    this.d = this.d.endOf(this.unit)
    this.d = this.d.minus(mins, 'minutes')
    if (this.context.dayStart) {
      this.d = this.d.time(this.context.dayStart)
    }
    return this
  }
  // the millescond before
  before() {
    this.d = this.d.minus(1, this.unit)
    this.d = this.d.endOf(this.unit)
    if (this.context.dayEnd) {
      this.d = this.d.time(this.context.dayEnd)
    }
    return this
  }
  // 'after 2019'
  after() {
    this.d = this.d.add(1, this.unit)
    this.d = this.d.startOf(this.unit)
    return this
  }
  // tricky: 'next june' 'next tuesday'
  next() {
    this.d = this.d.add(1, this.unit)
    this.d = this.d.startOf(this.unit)
    return this
  }
  // tricky: 'last june' 'last tuesday'
  last() {
    this.d = this.d.minus(1, this.unit)
    this.d = this.d.startOf(this.unit)
    return this
  }
}
export default Unit
