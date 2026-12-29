const preps = '(in|by|before|during|on|until|after|of|within|all)' //6
const thisNext = '(last|next|this|previous|current|upcoming|coming)' //2
const sections = '(start|end|middle|starting|ending|midpoint|beginning|mid)' //2
const seasons = '(spring|summer|winter|fall|autumn)'
const knownDate = '(yesterday|today|tomorrow)'
const verbSubject = '(#Pronoun|#Plural) (/^(march|may)$/ && !@isTitleCase)'

// { match: '', tag: '', reason:'' },
const matches = [
  // Christmas eve
  { match: '#Holiday (day|eve)', hook: '#Holiday', tag: 'Holiday', reason: 'holiday-day' },
  // new year's eve, valentine's day - the lexicon has the forms without an apostrophe
  { match: "new year's (eve|day)", tag: 'Holiday', reason: 'new-years-eve' },
  { match: "(valentine's|st patrick's|saint patrick's|mother's|father's|april fool's|all saint's|all hallow's) (day|eve)", tag: 'Holiday', reason: 'holiday-possessive' },
  // in the evening
  { match: 'in the (night|evening|morning|afternoon|day|daytime)', tag: 'Time', reason: 'in-the-night' },
  // 8 pm
  { match: '(#Value|#Time) (am|pm)', tag: 'Time', reason: 'value-ampm' },
  // 2012-06
  // { match: '/^[0-9]{4}-[0-9]{2}$/', tag: 'Date', reason: '2012-06' },
  // 30mins
  // { match: '/^[0-9]+(min|sec|hr|d)s?$/', tag: 'Duration', reason: '30min' },
  // misc weekday words
  { match: '(tue|thu)', tag: 'WeekDay', reason: 'misc-weekday' },
  //June 5-7th
  { match: `#Month #Date+`, tag: 'Date', reason: 'correction-numberRange' },
  //5th of March
  { match: '#Value of #Month', tag: 'Date', unTag: 'Time', reason: 'value-of-month' },
  //5 March
  { match: '#Cardinal #Month', tag: 'Date', reason: 'cardinal-month' },
  //march 5 to 7
  { match: '#Month #Value (and|or|to)? #Value+', tag: 'Date', reason: 'value-to-value' },
  //march the 12th
  { match: '#Month the #Value', tag: 'Date', reason: 'month-the-value' },
  // march to april - but not 'the soldiers march tomorrow', or 'they march to monday'
  { match: '(#Pronoun|#Plural)? [(march|may)] (to|through|thru|until|and|or) #Date', group: 0, tag: 'Month', notIf: verbSubject, reason: 'march-to' },
  // march 2020
  { match: '[(march|may)] of? #Year', group: 0, tag: 'Month', reason: 'march-year' },
  // march 5th - but not 'they march 5 miles'
  { match: '(#Pronoun|#Plural)? [(march|may)] the? (#Value && !#Year)', group: 0, tag: 'Month', notIf: verbSubject, reason: 'march-value' },
  // 'the soldiers march tomorrow' - not a month
  { match: '[(march|may)] (today|tomorrow|tonight|yesterday)', group: 0, unTag: 'Date', reason: 'march-tomorrow' },
  // 'march'
  { match: '^(march|may)$', tag: 'Month', reason: 'single-march' },
  //March or June
  { match: '#Month or #Month', tag: 'Date', reason: 'month-or-month' },
  //june 7
  { match: '(#WeekDay|#Month) #Value', ifNo: '#Money', tag: 'Date', reason: 'date-value' },
  //7 june
  { match: '#Value (#WeekDay|#Month)', ifNo: '#Money', tag: 'Date', reason: 'value-date' },
  //may twenty five
  // { match: '#TextValue #TextValue', if: '#Date', tag: '#Date', reason: 'textvalue-date' },
  //two thursdays back
  { match: '#Value (#WeekDay|#Duration) back', tag: '#Date', reason: '3-back' },
  //for 4 months
  { match: 'for #Value #Duration', tag: 'Date', reason: 'for-x-duration' },
  //two days before
  { match: '#Value #Duration (before|ago|hence|back)', tag: 'Date', reason: 'val-duration-past' },
  //for four days
  { match: `${preps}? #Value #Duration`, tag: 'Date', reason: 'value-duration' },
  // 6-8 months
  { match: 'in? #Value to #Value #Duration time?', tag: 'Date', reason: '6-to-8-years' },
  //two years old
  { match: '#Value #Duration old', unTag: 'Date', reason: 'val-years-old' },
  //
  { match: `${preps}? ${thisNext} ${seasons}`, tag: 'Date', reason: 'thisNext-season' },
  //
  { match: `the? ${sections} of ${seasons}`, tag: 'Date', reason: 'section-season' },
  //
  { match: `${seasons} ${preps}? #Cardinal`, tag: 'Date', reason: 'season-year' },
  //june the 5th
  { match: '#Date the? #Ordinal', tag: 'Date', reason: 'correction' },
  //last month
  { match: `${thisNext} #Date`, tag: 'Date', reason: 'thisNext-date' },
  //by 5 March
  { match: 'due? (by|before|after|until) #Date', tag: 'Date', reason: 'by' },
  //next feb
  { match: '(last|next|this|previous|current|upcoming|coming|the) #Date', tag: 'Date', reason: 'next-feb' },
  //start of june
  { match: `#Preposition? the? ${sections} of #Date`, tag: 'Date', reason: 'section-of' },
  //fifth week in 1998
  { match: '#Ordinal #Duration in #Date', tag: 'Date', reason: 'duration-in' },
  //early june, late next month
  { match: '[(early|late)] #Month', group: 0, tag: 'Date', reason: 'early-june' },
  { match: '[(early|late)] (next|this|last) month', group: 0, tag: 'Date', reason: 'early-next-month' },
  //the next few days
  { match: '(next|last|past|coming|following|previous) (few|couple) of? [(days|weeks|months|years|hours|minutes|seconds)]', group: 0, tag: 'Duration', reason: 'few-days' },
  { match: '(next|last|past|coming|following|previous) (few|couple) of? #Duration', tag: 'Date', reason: 'next-few-days' },
  //early to mid june
  { match: '(early|mid|late) (to|through|until) (early|mid|late) #Date', tag: 'Date', reason: 'early-to-mid' },
  //towards the end of june
  { match: '[(towards|toward)] the (end|start|beginning|middle) of #Date', group: 0, tag: 'Date', reason: 'towards-the-end' },
  //early in the evening - but not 'early june'
  { match: '(early|late) (at|in)? the? #Date', notIf: '(#Month|month)', tag: 'Time', reason: 'early-evening' },
  //tomorrow before 3
  { match: '#Date [(by|before|after|at|@|about) #Cardinal]', group: 0, tag: 'Time', reason: 'date-before-Cardinal' },
  //feb to june
  { match: '#Date (#Preposition|to) #Date', ifNo: '#Duration', tag: 'Date', reason: 'date-prep-date' },
  //at 2:62pm - an impossible clock-time still belongs to the date, so it can be rejected
  { match: '(at|by|@) [/^[0-9]{1,2}:[0-9]{2}(:[0-9]{2})?(am|pm)?$/]', group: 0, tag: 'Time', reason: 'hh:mm' },
  //by 6pm
  { match: '(by|before|after|at|@|about) #Time', tag: 'Time', reason: 'preposition-time' },
  // in 20mins
  { match: '(in|after) /^[0-9]+(min|sec|wk)s?/', tag: 'Date', reason: 'shift-units' },
  //tuesday night
  { match: '#Date [(now|night|sometime)]', group: 0, tag: 'Time', reason: 'date-now' },
  //saturday late night
  { match: 'late night', tag: 'Time', reason: 'late-night' },
  { match: 'early morning', tag: 'Time', reason: 'early-morning' },
  // 4 days from now
  { match: '(from|starting|until|by) now', tag: 'Date', reason: 'for-now' },
  // every night
  { match: '(each|every) night', tag: 'Date', reason: 'for-now' },
  //saturday am
  { match: '#Date [(am|pm)]', group: 0, tag: 'Time', reason: 'date-am' },
  // mid-august
  { match: `[${sections}] #Date`, group: 0, tag: 'Date', reason: 'mid-sept' },

  //june 5 to 7th
  { match: '#Month #Value to #Value of? #Year?', tag: 'Date', reason: 'june 5 to 7th' },
  //5 to 7th june, the tenth through the twelfth of june
  { match: '#Value (to|through|thru) the? #Value of? #Month #Year?', tag: 'Date', reason: '5 to 7th june' },
  //third week of may
  { match: '#Value #Duration of #Date', tag: 'Date', reason: 'third week of may' },
  //two days after
  { match: '#Value+ #Duration (after|before|into|later|afterwards|ago)?', tag: 'Date', reason: 'two days after' },
  //two days - don't absorb amounts before 'yesterday'
  { match: '#Value #Date', notIf: '(#Money|#Percentage)', tag: 'Date', reason: 'two days' },
  //june 5th
  { match: '#Date #Value', tag: 'Date', reason: 'june 5th' },
  //tuesday at 5
  { match: '#Date #Preposition #Value', tag: 'Date', reason: 'tuesday at 5' },
  //tomorrow before 3
  { match: '#Date (after|before|during|on|in) #Value', tag: 'Date', reason: 'tomorrow before 3' },
  //a year and a half
  { match: '#Value (year|month|week|day) and a half', tag: 'Date', reason: 'a year and a half' },
  //a year and a half ago
  { match: '(#Value|a|an) #Duration and a half (before|after|ago|hence|back|from)', tag: 'DateShift', reason: 'year-and-a-half-ago' },
  //in a year and a half
  { match: 'in (#Value|a|an) #Duration and a half', tag: 'DateShift', reason: 'in-year-and-a-half' },
  //in one and a half years
  { match: 'in #Cardinal and a half #Duration', tag: 'DateShift', reason: 'in-one-and-a-half' },
  //three and a half days from now
  { match: '#Cardinal and a half #Duration (before|after|ago|hence|back|from)', tag: 'DateShift', reason: 'one-and-a-half-ago' },
  //5 and a half years
  { match: '#Value and a half (years|months|weeks|days)', tag: 'Date', reason: '5 and a half years' },
  //on the fifth
  { match: 'on the #Ordinal', tag: 'Date', reason: 'on the fifth' },
  // 'jan 5 or 8'
  { match: '#Month #Value+ (and|or) #Value', tag: 'Date', reason: 'date-or-date' },
  // 5 or 8 of jan
  { match: '#Value+ (and|or) #Value of #Month ', tag: 'Date', reason: 'date-and-date' },

  { match: '(spring|summer|winter|fall|autumn|springtime|wintertime|summertime)', tag: 'Season', reason: 'date-tag1' },
  { match: '(q1|q2|q3|q4)', tag: 'FinancialQuarter', reason: 'date-tag2' },
  { match: '(this|next|last|current) quarter', tag: 'FinancialQuarter', reason: 'date-tag3' },
  { match: '(this|next|last|current) season', tag: 'Season', reason: 'date-tag4' },
  //friday to sunday
  { match: '#Date #Preposition #Date', tag: 'Date', reason: 'friday to sunday' },
  //once a day..
  { match: '(once|twice) (a|an|each) #Date', tag: 'Date', reason: 'once a day' },
  //a year after..
  { match: 'a #Duration', tag: 'Date', reason: 'a year' },
  //between x and y
  { match: '(between|from) #Date', tag: 'Date', reason: 'between x and y' },
  { match: '(to|until|upto) #Date', tag: 'Date', reason: 'between x and y2' },
  { match: 'between #Date+ and #Date+', tag: 'Date', reason: 'between x and y3' },
  // every monday and wednesday
  { match: '(every|any|each) #WeekDay+ [(and|or|&)] #WeekDay', group: 0, tag: 'Date', reason: 'every monday and wednesday' },
  // tuesdays and thursdays
  { match: '(#WeekDay && #Plural) [(and|or|&)] (#WeekDay && #Plural)', group: 0, tag: 'Date', reason: 'tuesdays and thursdays' },
  { match: '#Month and #Month #Year', tag: 'Date', reason: 'x and y4' },
  //day after next
  { match: 'the? #Date after next one?', tag: 'Date', reason: 'day after next' },
  //approximately...
  { match: '(about|approx|approximately|around) #Date', tag: 'Date', reason: 'approximately june' },

  // until june
  {
    match: '(by|until|through|thru|on|in|at|during|over|every|each|due) the? #Date',
    ifNo: '#PhrasalVerb',
    tag: 'Date',
    reason: 'until june',
  },
  // until last june
  {
    match: '(by|until|after|before|during|on|in|following|since) (next|this|last)? #Date',
    ifNo: '#PhrasalVerb',
    tag: 'Date',
    reason: 'until last june',
  },

  //next september
  {
    match: 'this? (last|next|past|this|previous|current|upcoming|coming|the) #Date',
    tag: 'Date',
    reason: 'next september',
  },
  //starting this june
  { match: '(starting|beginning|ending) #Date', tag: 'Date', reason: 'starting this june' },
  //start of june
  { match: 'the? (start|end|middle|beginning) of (last|next|this|the) #Date', tag: 'Date', reason: 'start of june' },
  //this coming june
  { match: '(the|this) #Date', tag: 'Date', reason: 'this coming june' },
  //january up to june
  { match: '#Date up to #Date', tag: 'Date', reason: 'january up to june' },

  // 2 oclock
  { match: "#Cardinal (oclock|o'clock)", tag: 'Time', reason: '2 oclock' },
  // // 13h30
  // { match: '/^[0-9]{2}h[0-9]{2}$/', tag: 'Time', reason: '13h30' },
  // // 03/02
  // { match: '/^[0-9]{2}/[0-9]{2}/', tag: 'Date', unTag: 'Value', reason: '03/02' },
  // 3 in the morning
  { match: '#Value (in|at) the? (morning|evening|night|nighttime)', tag: 'Time', reason: '3 in the morning' },
  // ten past seven
  {
    match: '(5|10|15|20|five|ten|fifteen|quarter|twenty|half) (after|past) #Cardinal',
    tag: 'Time',
    reason: 'ten-past-seven',
  }, //add check for 1 to 1 etc.
  // ten past 7pm
  {
    match: '(5|10|15|20|five|ten|fifteen|quarter|twenty|half) (after|past) /^[0-9]{1,2}(am|pm)$/',
    tag: 'Time',
    reason: 'ten-past-7pm',
  },
  // quarter to seven
  {
    match: '(quarter|half) to #Cardinal',
    tag: 'Time',
    reason: 'quarter-to-seven',
  },
  // quarter to noon, ten past midnight
  {
    match: '(5|10|15|20|25|five|ten|fifteen|quarter|twenty|half) (after|past|to) (noon|midday|midnight)',
    tag: 'Time',
    reason: 'quarter-to-noon',
  },
  // quarter to 7pm
  { match: 'quarter to /^[0-9]{1,2}(am|pm)$/', tag: 'Time', reason: 'quarter-to-7pm' },
  // at ten to seven
  {
    match: '(at|by|before|around) [(5|10|15|20|five|ten|fifteen|twenty) to #Cardinal]',
    group: 0,
    tag: 'Time',
    reason: 'at-ten-to-seven',
  },
  // at 10 past
  {
    match: '(at|by|before) (5|10|15|20|five|ten|fifteen|twenty|quarter|half) (after|past|to)',
    tag: 'Time',
    reason: 'at-20-past',
  },
  // iso  (2020-03-02T00:00:00.000Z)
  // { match: '/^[0-9]{4}[:-][0-9]{2}[:-][0-9]{2}T[0-9]/', tag: 'Time', reason: 'iso-time-tag' },
  // tuesday at 4
  { match: '#Date [at #Cardinal]', group: 0, ifNo: '#Year', tag: 'Time', reason: ' tuesday at 4' },
  // half an hour
  { match: 'half an (hour|minute|second)', tag: 'Date', reason: 'half an hour' },
  // in eastern time
  { match: '(in|for|by|near|at) #Timezone', tag: 'Date', reason: 'in eastern time' },
  // 3pm to 4pm
  { match: '#Time to #Time', tag: 'Date', reason: '3pm to 4pm' },
  // 4pm sharp
  { match: '#Time [(sharp|on the dot)]', group: 0, tag: 'Time', reason: '4pm sharp' },

  // around four thirty
  {
    match: '(at|around|near|#Date) [(#Cardinal && !#Year) (thirty|fifteen) (am|pm)?]',
    group: 0,
    tag: 'Time',
    reason: 'around four thirty',
  },
  // four thirty am
  { match: '#Cardinal (thirty|fifteen) (am|pm)', tag: 'Time', reason: 'four thirty am' },
  // four thirty tomorrow
  { match: '[(#Cardinal && !#Year) (thirty|fifteen)] #Date', group: 0, tag: 'Time', reason: 'four thirty tomorrow' },
  //anytime around 3
  { match: '(anytime|sometime) (before|after|near) [#Cardinal]', group: 0, tag: 'Time', reason: 'antime-after-3' },

  //'two days before'/ 'nine weeks frow now'
  {
    match: '(a|an)? (#Cardinal+|a|an) #Duration (before|after|ago|from|hence|back)',
    tag: 'DateShift',
    reason: 'nine weeks frow now',
  },
  // in two weeks
  { match: 'in (around|about|maybe|perhaps)? #Cardinal+ #Duration', tag: 'DateShift', reason: 'in two weeks' },
  // in a hundred years - but not 'in a 12-hour day', or 'in a hundred-year flood'
  { match: 'in (around|about|maybe|perhaps)? (a|an) (hundred|thousand|dozen) (#Duration && #Plural)', tag: 'DateShift', reason: 'in a hundred years' },
  { match: 'in (a|an) #Duration', tag: 'DateShift', reason: 'in a week' },
  // an hour from now
  { match: '[(a|an) #Duration from] #Date', group: 0, tag: 'DateShift', reason: 'an hour from now' },
  // a month ago
  { match: '(a|an) #Duration ago', tag: 'DateShift', reason: 'a month ago' },
  // a week friday
  { match: '[(a|an) #Duration] #WeekDay', group: 0, tag: 'DateShift', reason: 'a week friday' },
  // in half an hour
  { match: 'in half (a|an) #Duration', tag: 'DateShift', reason: 'in half an hour' },
  // half an hour ago
  { match: 'half (a|an) #Duration (ago|back|hence)', tag: 'DateShift', reason: 'half an hour ago' },
  // 'couple of weeks' - the unit can lose its Duration tag in this context
  {
    match: 'a (few|couple) of? [(second|seconds|minute|minutes|hour|hours|day|days|week|weeks|month|months|year|years)]',
    group: 0,
    tag: 'Duration',
    reason: 'couple-of-units',
  },
  // in a few weeks
  { match: 'in a (few|couple) of? #Duration', tag: 'DateShift', reason: 'in a few weeks' },
  // a few weeks ago
  { match: 'a (few|couple) of? #Duration (ago|back|hence|from)', tag: 'DateShift', reason: 'a few weeks ago' },
  //two weeks and three days before
  // { match: '#Cardinal #Duration and? #DateShift', tag: 'DateShift', reason: 'three days before' },
  // { match: '#DateShift and #Cardinal #Duration', tag: 'DateShift', reason: 'date-shift' },
  // 'day after tomorrow'
  { match: '[#Duration (after|before)] #Date', group: 0, tag: 'DateShift', reason: 'day after tomorrow' },

  // july 3rd and 4th
  { match: '#Month #Ordinal and #Ordinal', tag: 'Date', reason: 'ord-and-ord' },
  // every other week
  { match: 'every other #Duration', tag: 'Date', reason: 'every-other' },
  // every weekend
  { match: '(every|any|each|a) (day|weekday|week day|weekend|weekend day)', tag: 'Date', reason: 'any-weekday' },
  // any-wednesday
  { match: '(every|any|each|a) (#WeekDay)', tag: 'Date', reason: 'any-wednesday' },
  // any week
  { match: '(every|any|each|a) (#Duration)', tag: 'Date', reason: 'any-week' },
  // wed nov
  { match: '[(wed|sat)] (#Month|#Year|on|between|during|from)', group: 0, tag: 'WeekDay', reason: 'wed' },
  //'spa day'
  { match: '^day$', unTag: 'Date', reason: 'spa-day' },
  // tomorrow's meeting - but not 2020's election
  // but keep "valentine's day"
  { match: '(in|of|by|for)? (#Possessive && #Date && !#Year && !#Holiday) time?', notIf: '#Duration time$', unTag: 'Date', reason: 'tomorrows meeting' },
  //yesterday 7
  { match: `${knownDate} [#Value]$`, unTag: 'Date', group: 0, reason: 'yesterday-7' },
  //7 yesterday
  { match: `^[#Value] ${knownDate}$`, group: 0, unTag: 'Date', reason: '7 yesterday' },
  //friday yesterday
  // { match: `#WeekDay+ ${knownDate}$`, unTag: 'Date').lastTerm(, tag:'Date',  reason: 'fri-yesterday'},
  //tomorrow on 5
  { match: `on #Cardinal$`, unTag: 'Date', reason: 'on 5' },
  //this tomorrow
  { match: `[this] tomorrow`, group: 0, unTag: 'Date', reason: 'this-tomorrow' },
  //q2 2019
  { match: `(q1|q2|q3|q4) #Year`, tag: 'Date', reason: 'q2 2016' },
  //5 next week
  { match: `^[#Value] (this|next|last)`, group: 0, unTag: 'Date', reason: '4 next' },
  //this month 7
  { match: `(last|this|next) #Duration [#Value]`, group: 0, unTag: 'Date', reason: 'this month 7' },
  // over the years
  { match: '(in|over) the #Duration #Date+?', unTag: 'Date', reason: 'over-the-duration' },
  // second quarter of 2020
  { match: '#Ordinal quarter of? #Year', unTag: 'Fraction' },
  // a good morning routine, my evening class - a generic time is not a date
  { match: '(a|an|#Possessive) #Adjective? [(morning|afternoon|evening|night)] (#Noun|#Adjective)', group: 0, tag: 'Singular', unTag: 'Date', reason: 'time-modifier' },
  // third quarter of the game, a quarter of the pie (but not of the fiscal year)
  { match: '[(#Ordinal|a|one)? quarter] of #Determiner #Adjective? (#Noun && !#Date && !#Possessive)', group: 0, unTag: 'Date', reason: 'quarter-of-noun' },
  // a month from now
  { match: '(from|by|before) now', unTag: 'Time', tag: 'Date' },
  // 18th next month
  { match: '#Value of? (this|next|last) #Date', tag: 'Date' },
  // first half of march
  { match: '(first|initial|second|latter) half of (#Month|#Year)', tag: 'Date' },
]
export default matches
