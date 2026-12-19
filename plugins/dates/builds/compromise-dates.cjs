(function (global, factory) {
  typeof exports === 'object' && typeof module !== 'undefined' ? module.exports = factory() :
  typeof define === 'function' && define.amd ? define(factory) :
  (global = typeof globalThis !== 'undefined' ? globalThis : global || self, global.compromiseDates = factory());
})(this, (function () { 'use strict';

  // chop things up into bite-size pieces
  const split = function (dates) {
    let m = null;
    // don't split a range, or a repeat - but only exempt that phrase, not the whole document
    const isWhole = d => d.has('^(between|within|every|any|each) #Date') || d.has('^(#WeekDay && #Plural) (and|or)');
    const ranges = dates.filter(isWhole);
    if (ranges.found) {
      let rest = dates.filter(d => !isWhole(d));
      rest = split(rest);
      return ranges.concat(rest)
    }

    if (dates.has('#Month')) {
      // 'june 5, june 10'
      m = dates.match('[#Month #Value] and? #Month', 0).ifNo('@hasDash$');
      if (m.found) {
        dates = dates.splitAfter(m);
      }

      // '5 june, 10 june'
      m = dates.match('[#Value #Month] and? #Value #Month', 0);
      if (m.found) {
        dates = dates.splitAfter(m);
      }

      // 'june, august'
      m = dates.match('^[#Month] and? #Month #Ordinal?$', 0);
      if (m.found) {
        dates = dates.splitAfter(m);
      }

      // 'june 5th, june 10th'
      m = dates.match('[#Month #Value] #Month', 0).ifNo('@hasDash$');
      if (m.found) {
        dates = dates.splitAfter(m);
      }
    }

    if (dates.has('#WeekDay')) {
      // 'tuesday, wednesday'
      m = dates.match('^[#WeekDay] and? #WeekDay$', 0).ifNo('@hasDash$');
      if (m.found) {
        dates = dates.splitAfter(m);
      }

      // 'tuesday, wednesday, and friday'
      m = dates.match('#WeekDay #WeekDay and? #WeekDay');
      if (m.found) {
        dates = dates.splitOn('#WeekDay');
      }

      // monday, wednesday
      m = dates.match('[#WeekDay] (and|or|this|next)? #WeekDay', 0).ifNo('@hasDash$');
      if (m.found) {
        dates = dates.splitAfter('#WeekDay');
      }
    }

    // next week tomorrow
    m = dates.match('(this|next) #Duration [(today|tomorrow|yesterday)]', 0);
    if (m.found) {
      dates = dates.splitBefore(m);
    }
    // tomorrow 15 march
    m = dates.match('[(today|tomorrow|yesterday)] #Value #Month', 0);
    if (m.found) {
      dates = dates.splitAfter(m);
    }
    // tomorrow yesterday
    m = dates.match('[(today|tomorrow|yesterday)] (today|tomorrow|yesterday|#WeekDay)', 0).ifNo('@hasDash$');
    if (m.found) {
      dates = dates.splitAfter(m);
    }
    //1998 and 1999
    m = dates.match('#Year [and] #Year', 0);
    if (m.found) {
      dates = dates.splitAfter(m);
    }
    // cleanup any splits
    dates = dates.not('^and');
    dates = dates.not('and$');
    return dates
  };

  const findDate = function (doc) {
    let dates = doc.match('#Date+');
    // ignore only-durations like '20 minutes'
    dates = dates.filter(m => {
      const isDuration = m.has('^#Duration+$') || m.has('^#Value+ #Duration+$');
      // allow 'q4', etc
      if (isDuration === true && m.has('(#FinancialQuarter|quarter)')) {
        return true
      }
      return isDuration === false
    });
    // 30 minutes on tuesday
    let m = dates.match('[#Cardinal+ #Duration (in|on|this|next|during|for)] #Date', 0);
    if (m.found) {
      dates = dates.not(m);
    }
    // 30 minutes tuesday
    m = dates.match('[#Cardinal+ #Duration] #WeekDay', 0);
    if (m.found) {
      dates = dates.not(m);
    }
    // 'tuesday for 30 mins' keeps its duration - the range parser reads it as an end
    // '20 minutes june 5th'
    m = dates.match('[#Cardinal+ #Duration] #Date', 0); //but allow '20 minutes ago'
    if (m.found && !dates.has('#Cardinal+ #Duration (ago|from|before|after|back|hence)')) {
      dates = dates.not(m);
    }
    // for 20 minutes - alone, it is only a duration
    m = dates.match('^for #Cardinal+ #Duration$');
    if (m.found) {
      dates = dates.not(m);
    }
    // 'one saturday'
    dates = dates.notIf('^one (#WeekDay|#Month)$');
    // tokenize the dates
    dates = split(dates);

    // $5 an hour
    dates = dates.notIf('(#Money|#Percentage)');
    dates = dates.notIf('^per #Duration');
    return dates
  };

  const knownUnits = {
    second: true,
    minute: true,
    hour: true,
    day: true,
    week: true,
    weekend: true,
    month: true,
    season: true,
    quarter: true,
    year: true,
  };

  const aliases$1 = {
    wk: 'week',
    min: 'minute',
    sec: 'second',
    weekend: 'week', //for now...
  };

  // units made of other units
  const multiples$1 = {
    fortnight: [2, 'week'],
  };

  // half of a unit, in smaller whole units
  const halfUnits = {
    year: [6, 'month'],
    quarter: [45, 'day'],
    season: [45, 'day'],
    month: [15, 'day'],
    week: [84, 'hour'],
    day: [12, 'hour'],
    hour: [30, 'minute'],
    minute: [30, 'second'],
  };

  const parseUnit = function (m) {
    let unit = m.match('#Duration').text('normal');
    // 'weeks', or "a month's time"
    unit = unit.replace(/'?s$/, '');
    // support shorthands like 'min'
    if (Object.hasOwn(aliases$1, unit)) {
      unit = aliases$1[unit];
    }
    return unit
  };

  //turn '5 weeks before' to {weeks:5}
  const parseShift = function (doc) {
    const result = {};
    let m = doc.none();
    let shift = doc.match('#DateShift+');
    if (shift.found === false) {
      return { result, m }
    }
    //is it 2 weeks ago?  → -2  ('hence' means the future)
    const isNegative = shift.has('(before|ago|back)$') === true;

    // '5 weeks'
    shift.match('#Cardinal #Duration').forEach((ts) => {
      let num = ts.match('#Cardinal').numbers().get()[0];
      if (num && typeof num === 'number') {
        let unit = parseUnit(ts);
        // '1 fortnight' is 2 weeks
        if (Object.hasOwn(multiples$1, unit)) {
          num *= multiples$1[unit][0];
          unit = multiples$1[unit][1];
        }
        if (knownUnits[unit] === true) {
          result[unit] = isNegative ? num * -1 : num;
        }
      }
    });
    m = shift.match('#Cardinal #Duration');
    shift = shift.not(m);

    // supoprt '1 day after tomorrow'
    m = shift.match('[<unit>#Duration] [<dir>(after|before)]');
    if (m.found) {
      const unit = m.groups('unit').text('reduced');
      // unit = unit.replace(/s$/, '')
      const dir = m.groups('dir').text('reduced');
      if (dir === 'after') {
        result[unit] = 1;
      } else if (dir === 'before') {
        result[unit] = -1;
      }
    }

    // in half an hour
    m = shift.match('half (a|an) [#Duration]', 0);
    if (m.found) {
      const unit = parseUnit(m);
      if (knownUnits[unit] === true) {
        result[unit] = isNegative ? -0.5 : 0.5;
      }
    }

    // a few years / a couple of weeks
    m = shift.match('a [<amt>(few|couple)] of? [<unit>#Duration]');
    if (m.found) {
      const unit = parseUnit(m.groups('unit'));
      if (knownUnits[unit] === true) {
        const num = m.groups('amt').has('few') ? 3 : 2;
        result[unit] = isNegative ? num * -1 : num;
      }
    }

    // '2 weeks and a half'
    m = doc.match('[<unit>#Duration] and a half');
    if (m.found) {
      const unit = parseUnit(m.groups('unit'));
      if (knownUnits[unit] === true && result[unit] !== undefined) {
        result[unit] += isNegative ? -0.5 : 0.5;
      }
    }

    // spacetime drops fractional units - swap a half-unit for smaller whole units
    Object.keys(result).forEach((k) => {
      const whole = Math.trunc(result[k]);
      const frac = result[k] - whole;
      if (frac === 0.5 || frac === -0.5) {
        const [num, smaller] = halfUnits[k] || [];
        if (smaller) {
          result[k] = whole;
          result[smaller] = (result[smaller] || 0) + (frac > 0 ? num : num * -1);
          if (result[k] === 0) {
            delete result[k];
          }
        }
      }
    });

    // finally, remove it from our text
    m = doc.match('#DateShift+');
    return { result, m }
  };

  /*
  a 'counter' is a Unit determined after a point
    * first hour of x
    * 7th week in x
    * last year in x
    * 
  unlike a shift, like "2 weeks after x"
  */
  const oneBased = {
    minute: true,
  };

  const getCounter = function (doc) {
    // '2nd monday of' / 'last friday in'
    let m = doc.match('[<num>(#Value|first|initial|last|final)] [<day>#WeekDay] (of|in)');
    if (m.found) {
      const obj = m.groups();
      const day = obj.day.text('reduced');
      const str = obj.num.text('reduced');
      const result = { unit: 'weekday', day };
      if (/^(last|final)$/.test(str)) {
        result.dir = 'last';
      } else if (/^(first|initial)$/.test(str)) {
        result.num = 0;
      } else {
        const num = obj.num.numbers().get()[0];
        result.num = (Number(num) || 1) - 1; //0-based
      }
      return { result, m }
    }
    // 7th week of
    m = doc.match('[<num>#Value] [<unit>#Duration+] (of|in)');
    if (m.found) {
      const obj = m.groups();
      const num = obj.num.numbers().get()[0];
      const unit = obj.unit.text('reduced');
      const result = {
        unit: unit,
        num: Number(num) || 0,
      };
      // 0-based or 1-based units
      if (!oneBased[unit]) {
        result.num -= 1;
      }
      return { result, m }
    }
    // first week of
    m = doc.match('[<dir>(first|initial|last|final)] [<unit>#Duration+] (of|in)');
    if (m.found) {
      const obj = m.groups();
      let dir = obj.dir.text('reduced');
      const unit = obj.unit.text('reduced');
      if (dir === 'initial') {
        dir = 'first';
      }
      if (dir === 'final') {
        dir = 'last';
      }
      const result = {
        unit: unit,
        dir: dir,
      };
      return { result, m }
    }

    return { result: null, m: doc.none() }
  };

  const e=e=>e%4==0&&e%100!=0||e%400==0,t=e=>"[object Object]"===Object.prototype.toString.call(e),n=(e,t=2)=>{const n=e+"";return n.length>=t?n:new Array(t-n.length+1).join("0")+n},r=e=>{const t=e%10,n=e%100;return 1===t&&11!==n?e+"st":2===t&&12!==n?e+"nd":3===t&&13!==n?e+"rd":e+"th"},a=e=>{let t=String(e);return t=t.replace(/([0-9])(st|nd|rd|th)$/i,"$1"),parseInt(t,10)},o=(e="")=>"day"===(e=(e=(e=(e=e.toLowerCase().trim()).replace(/ies$/,"y")).replace(/s$/,"")).replace(/-/g,""))||"days"===e?"date":"min"===e||"mins"===e?"minute":e,s=e=>{return "number"==typeof e?e:(t=e,"[object Date]"!==Object.prototype.toString.call(t)||isNaN(t.valueOf())?e.epoch||0===e.epoch?e.epoch:null:e.getTime());var t;},i=(e,t)=>e instanceof Object&&"epoch"in e&&"function"==typeof e.clone?e:null==e?t.clone().set():t.clone().set(e),u=["year","month","date","hour","minute","second","millisecond"],c=e=>u.includes(e),l=(e,t)=>e[t].call(e),h=(e,t,n)=>e[t].call(e,n),m=(e,t="")=>{const r=Math.round(60*Math.abs(e));return `${e>0||0===r?"+":"-"}${n(Math.trunc(r/60))}${t}${n(r%60)}`},d=(e,t)=>{ false===e.silent&&console.warn(`Warn: ${t}`);},f=(e,t)=>"iso8601"!==t.calendarId?(d(e,`Temporal calendar "${t.calendarId}" converted to iso8601`),t.withCalendar("iso8601")):t,p=()=>"undefined"==typeof globalThis?void 0:globalThis.Temporal,y=e=>{const t=e.timezone();return /^etc\/gmt[+-]/.test(e.tz)?m(t.current.offset,":"):t.name},g=(e,t)=>{const n=p();if(!n)return null;if(t instanceof n.ZonedDateTime||t instanceof n.Instant){const r=t instanceof n.ZonedDateTime?f(e,t):t;r.epochNanoseconds%1000000n!=0n&&d(e,"Temporal sub-millisecond precision discarded; use spacetime/temporal to preserve it"),e.epoch=r.epochMilliseconds;const a=r instanceof n.Instant?r.toZonedDateTimeISO(y(e)):r.withTimeZone(y(e));return Math.round(6e10*e.offset())!==a.offsetNanoseconds&&d(e,"Spacetime timezone rules differ from Temporal at this instant; use spacetime/temporal for native wall-clock values"),e}return t instanceof n.PlainDate||t instanceof n.PlainDateTime?g(e,f(e,t).toZonedDateTime(y(e))):((e,t)=>e instanceof t.PlainTime||e instanceof t.PlainYearMonth||e instanceof t.PlainMonthDay||e instanceof t.Duration)(t,n)?(d(e,"Temporal input requires a complete date; convert it to a PlainDateTime or ZonedDateTime first"),e.epoch=null,e):null},b=(e,t,n)=>{const[r,a]=e.split("/"),[o,s,i="0"]=a.split(":");return Date.UTC(n,Number(r)-1,Number(o),Number(s),Number(i))-36e5*t},w=(e,t,n,r,a)=>{const o=new Date(e).getUTCFullYear(),s=t?b(t,a,o):-1/0,i=n?b(n,r,o):1/0;return e>=s&&e<i},k=e=>"australia/lord_howe"===e||"australia/lhi"===e?.5:"antarctica/troll"===e?2:1,v=/^([+-])([01][0-9]|2[0-3]):([0-5][0-9])$/,z={},$=e=>{const t=Math.round(60*e);if(!(Math.abs(t)<1440))return null;if(0===t)return "etc/gmt";if(t%60==0&&t>=-720&&t<=840){const e=t/-60;return "etc/gmt"+(e>0?"+":"")+e}return m(t/60,":")},_=e=>{if(void 0===z[e]){const t=e.match(v);if(!t)return;const n=60*Number(t[2])+Number(t[3]);z[e]={offset:("-"===t[1]?-n:n)/60,hem:"n"};}return z[e]};var j={"9|s":"2/dili,2/jayapura","9|n":"2/chita,2/khandyga,2/pyongyang,2/seoul,2/tokyo,2/yakutsk,11/palau,japan,rok","9.5|s|04/04:03->10/03:02":"4/adelaide,4/broken_hill,4/south,4/yancowinna","9.5|s":"4/darwin,4/north","8|s":"12/casey,2/makassar,4/perth,2/ujung_pandang,4/west","8|n":"2/brunei,2/hong_kong,2/irkutsk,2/kuala_lumpur,2/kuching,2/macau,2/manila,2/shanghai,2/singapore,2/taipei,2/ulaanbaatar,2/chongqing,2/chungking,2/harbin,2/macao,2/ulan_bator,2/choibalsan,hongkong,prc,roc,singapore","8.75|s":"4/eucla","7|s":"12/davis,2/jakarta,2/pontianak,9/christmas","7|n":"2/bangkok,2/barnaul,2/hovd,2/krasnoyarsk,2/novokuznetsk,2/novosibirsk,2/phnom_penh,2/ho_chi_minh,2/tomsk,2/vientiane,2/saigon","6|s":"9/chagos","6|n":"2/bishkek,2/dhaka,2/omsk,2/thimphu,2/urumqi,2/dacca,2/kashgar,2/thimbu","6.5|s":"9/cocos","6.5|n":"2/yangon,2/rangoon","5|s":"12/mawson,12/vostok,9/kerguelen","5|n":"2/almaty,2/aqtau,2/aqtobe,2/ashgabat,2/atyrau,2/dushanbe,2/karachi,2/oral,2/qyzylorda,2/qostanay,2/samarkand,2/tashkent,2/yekaterinburg,9/maldives,2/ashkhabad","5.75|n":"2/kathmandu,2/katmandu","5.5|n":"2/kolkata,2/colombo,2/calcutta","4|s":"9/mahe,9/mauritius,9/reunion","4|n":"2/baku,2/dubai,2/muscat,2/tbilisi,2/yerevan,8/astrakhan,8/samara,8/saratov,8/ulyanovsk","4.5|n":"2/kabul","3|s":"0/dar_es_salaam,0/nairobi,12/syowa,9/antananarivo,9/comoro,9/mayotte","3|n|04/30:00->10/28:24":"0/cairo,egypt","3|n|03/28:03->10/31:04":"2/famagusta,2/nicosia,8/athens,8/bucharest,8/chisinau,8/helsinki,8/kyiv,8/mariehamn,8/riga,8/sofia,8/tallinn,8/uzhgorod,8/vilnius,8/zaporozhye,8/nicosia,8/tiraspol,8/kiev,eet","3|n|03/28:00->10/30:24":"2/beirut","3|n|03/27:02->10/30:02":"2/gaza,2/hebron","3|n|03/26:02->10/31:02":"2/jerusalem,2/tel_aviv,israel","3|n":"0/addis_ababa,0/asmara,0/asmera,0/djibouti,0/kampala,0/mogadishu,2/aden,2/amman,2/baghdad,2/bahrain,2/damascus,2/kuwait,2/qatar,2/riyadh,8/istanbul,8/kirov,8/minsk,8/moscow,8/simferopol,8/volgograd,2/volgograd,2/istanbul,turkey,w-su","3.5|n":"2/tehran,iran","2|s":"0/blantyre,0/bujumbura,0/gaborone,0/harare,0/johannesburg,0/kigali,0/lubumbashi,0/lusaka,0/maputo,0/maseru,0/mbabane,0/windhoek","2|n|03/28:02->10/31:03":"0/ceuta,arctic/longyearbyen,8/amsterdam,8/andorra,8/belgrade,8/berlin,8/bratislava,8/brussels,8/budapest,8/busingen,8/copenhagen,8/gibraltar,8/ljubljana,8/luxembourg,8/madrid,8/malta,8/monaco,8/oslo,8/paris,8/podgorica,8/prague,8/rome,8/san_marino,8/sarajevo,8/skopje,8/stockholm,8/tirane,8/vaduz,8/vatican,8/vienna,8/warsaw,8/zagreb,8/zurich,3/jan_mayen,poland,cet,met","2|n|03/28:01->10/31:03":"12/troll","2|n":"0/juba,0/khartoum,0/tripoli,8/kaliningrad,libya","1|s":"0/brazzaville,0/kinshasa,0/luanda","1|n|03/28:01->10/31:02":"3/canary,3/faroe,3/madeira,8/dublin,8/guernsey,8/isle_of_man,8/jersey,8/lisbon,8/london,3/faeroe,eire,8/belfast,gb-eire,gb,portugal,wet","1|n":"0/algiers,0/bangui,0/douala,0/lagos,0/libreville,0/malabo,0/ndjamena,0/niamey,0/porto-novo,0/tunis","14|n":"11/kiritimati","13|s":"11/apia,11/enderbury,11/kanton,11/fakaofo,11/tongatapu","12|s|04/04:03->09/26:02":"12/mcmurdo,11/auckland,12/south_pole,nz","12|s":"11/fiji,11/funafuti,11/nauru,11/wallis","12|n":"2/anadyr,2/kamchatka,11/kwajalein,11/majuro,11/tarawa,11/wake,kwajalein","12.75|s|04/04:03:45->09/26:02:45":"11/chatham,nz-chat","11|s|04/04:03->10/03:02":"11/norfolk","11|s":"11/bougainville,11/efate,11/guadalcanal,11/noumea","11|n":"2/magadan,2/sakhalin,2/srednekolymsk,11/kosrae,11/pohnpei,11/ponape","10|s|04/04:03->10/03:02":"12/macquarie,4/currie,4/hobart,4/melbourne,4/sydney,4/act,4/canberra,4/nsw,4/tasmania,4/victoria","10|s":"12/dumontdurville,4/brisbane,4/lindeman,11/port_moresby,4/queensland","10|n":"2/ust-nera,2/vladivostok,11/guam,11/saipan,11/chuuk,11/truk,11/yap","10.5|s|04/04:02->10/03:02":"4/lord_howe,4/lhi","0|s":"0/casablanca,0/el_aaiun,3/st_helena","0|n|03/28:00->10/31:01":"3/azores","0|n":"0/abidjan,0/accra,0/bamako,0/banjul,0/bissau,0/conakry,0/dakar,0/freetown,0/lome,0/monrovia,0/nouakchott,0/ouagadougou,0/sao_tome,1/danmarkshavn,3/reykjavik,13/gmt,13/utc,0/timbuktu,13/greenwich,13/uct,13/universal,13/zulu,gmt-0,gmt+0,gmt0,greenwich,iceland,uct,universal,utc,zulu,13/unknown,factory","-9|s":"11/gambier","-9|n|03/14:02->11/07:02":"1/adak,1/atka,us/aleutian","-9.5|s":"11/marquesas","-8|s":"11/pitcairn","-8|n|03/14:02->11/07:02":"1/anchorage,1/juneau,1/metlakatla,1/nome,1/sitka,1/yakutat,us/alaska","-7|n|03/14:02->11/07:02":"1/los_angeles,1/santa_isabel,1/tijuana,1/ensenada,10/bajanorte,us/pacific-new,us/pacific,pst8pdt","-7|n":"1/creston,1/dawson,1/dawson_creek,1/fort_nelson,1/hermosillo,1/mazatlan,1/phoenix,1/vancouver,1/whitehorse,6/pacific,6/yukon,10/bajasur,us/arizona,mst","-6|s|04/03:22->09/04:22":"11/easter,7/easterisland","-6|s":"11/galapagos","-6|n|03/14:02->11/07:02":"1/boise,1/cambridge_bay,1/denver,1/ciudad_juarez,1/shiprock,navajo,us/mountain,mst7mdt","-6|n":"1/bahia_banderas,1/belize,1/chihuahua,1/costa_rica,1/edmonton,1/el_salvador,1/guatemala,1/inuvik,1/managua,1/merida,1/mexico_city,1/monterrey,1/regina,1/swift_current,1/tegucigalpa,1/yellowknife,6/east-saskatchewan,6/mountain,6/saskatchewan,10/general","-5|s":"1/eirunepe,1/guayaquil,1/lima,1/rio_branco,1/porto_acre,5/acre","-5|n|03/14:02->11/07:02":"1/chicago,1/matamoros,1/menominee,1/north_dakota,1/ojinaga,1/rankin_inlet,1/resolute,1/indiana/knox,1/indiana/tell_city,1/north_dakota/beulah,1/north_dakota/center,1/north_dakota/new_salem,1/knox_in,us/central,us/indiana-starke,cst6cdt","-5|n":"1/bogota,1/cancun,1/cayman,1/coral_harbour,1/jamaica,1/panama,1/rainy_river,1/winnipeg,1/atikokan,6/central,jamaica,est","-4|s|04/03:24->09/05:00":"1/santiago,7/continental","-4|s":"1/campo_grande,1/cuiaba,1/la_paz,1/manaus,1/porto_velho,5/west","-4|n|03/14:02->11/07:02":"1/detroit,1/grand_turk,1/indiana,1/indianapolis,1/iqaluit,1/kentucky,1/louisville,1/montreal,1/nassau,1/new_york,1/nipigon,1/pangnirtung,1/port-au-prince,1/thunder_bay,1/toronto,1/indiana/marengo,1/indiana/petersburg,1/indiana/vevay,1/indiana/vincennes,1/indiana/winamac,1/kentucky/monticello,1/fort_wayne,1/indiana/indianapolis,1/kentucky/louisville,6/eastern,us/east-indiana,us/eastern,us/michigan,est5edt","-4|n":"1/anguilla,1/antigua,1/aruba,1/barbados,1/blanc-sablon,1/boa_vista,1/caracas,1/curacao,1/dominica,1/grenada,1/guadeloupe,1/guyana,1/havana,1/kralendijk,1/lower_princes,1/marigot,1/martinique,1/montserrat,1/port_of_spain,1/puerto_rico,1/santo_domingo,1/st_barthelemy,1/st_kitts,1/st_lucia,1/st_thomas,1/st_vincent,1/tortola,1/virgin,cuba","-3|s":"1/araguaina,1/argentina,1/asuncion,1/bahia,1/belem,1/buenos_aires,1/catamarca,1/cordoba,1/coyhaique,1/fortaleza,1/jujuy,1/maceio,1/mendoza,1/montevideo,1/punta_arenas,1/recife,1/santarem,1/sao_paulo,12/palmer,12/rothera,3/stanley,1/argentina/la_rioja,1/argentina/rio_gallegos,1/argentina/salta,1/argentina/san_juan,1/argentina/san_luis,1/argentina/tucuman,1/argentina/ushuaia,1/argentina/comodrivadavia,1/argentina/buenos_aires,1/argentina/catamarca,1/argentina/cordoba,1/argentina/jujuy,1/argentina/mendoza,1/argentina/rosario,1/rosario,5/east","-3|n|03/14:02->11/07:02":"1/glace_bay,1/goose_bay,1/halifax,1/moncton,1/thule,3/bermuda,6/atlantic","-3|n":"1/cayenne,1/paramaribo","-2|s":"1/noronha,3/south_georgia,5/denoronha","-2|n|03/14:02->11/07:02":"1/miquelon","-2.5|n|03/14:02->11/07:02":"1/st_johns,6/newfoundland","-1|n|03/27:23->10/30:24":"1/nuuk,1/scoresbysund,1/godthab","-1|n":"3/cape_verde","-11|s":"11/niue,11/pago_pago,11/samoa,us/samoa","-11|n":"11/midway","-10|s":"11/rarotonga,11/tahiti","-10|n":"11/honolulu,11/johnston,us/hawaii,hst"},M=["africa","america","asia","atlantic","australia","brazil","canada","chile","europe","indian","mexico","pacific","antarctica","etc"];const O={};Object.keys(j).forEach(e=>{const t=e.split("|"),n={offset:Number(t[0]),hem:t[1]};t[2]&&(n.dst=t[2]);j[e].split(",").forEach(e=>{e=e.replace(/(^[0-9]+)\//,(e,t)=>M[Number(t)]+"/"),O[e]=n;});}),O.utc={offset:0,hem:"n"};for(let e=-14;e<=14;e+=1){const t=e>0?"+"+e:String(e);let n="etc/gmt"+t;O[n]={offset:-1*e,hem:"n"},n="utc/gmt"+t,O[n]={offset:-1*e,hem:"n"};}const T=/^(?:(?:etc|utc)\/)?(?:(utc|gmt)\s*)?([+-]?)(\d+)(?:(\.\d+)|:([0-5]\d))?(?:\s*(?:h|hrs?|hours?))?$/i,N=/(?:^|\s)([+-]?\d+(?:\.\d+|:[0-5]\d)?\s*(?:h|hrs?|hours?))$/i;let D=(()=>{const e=(()=>{if("undefined"==typeof Intl||void 0===Intl.DateTimeFormat)return null;const e=Intl.DateTimeFormat();if(void 0===e||void 0===e.resolvedOptions)return null;const t=e.resolvedOptions().timeZone;return t?t.toLowerCase():null})();return null===e?"utc":e})();const C=/^(?:z|(?:etc\/)?(?:utc|uct|universal|zulu))$/,S={};Object.keys(O).forEach(e=>{const t=e.split("/").pop().replace(/_/g," ");S[t]=e;});const q=(e,t)=>{if(!e)return t.hasOwnProperty(D)||(console.warn(`Unrecognized IANA id '${D}'. Setting fallback tz to UTC.`),D="utc"),D;"string"!=typeof e&&console.error("Timezone must be a string - recieved: '",e,"'\n");let n=e.trim();if(n=n.toLowerCase(),C.test(n))return "utc";if(true===t.hasOwnProperty(n))return n;if(n=(e=>(e=(e=(e=(e=(e=e.replace(/ time/g,"")).replace(/ (standard|daylight|summer)/g,"")).replace(/\b(east|west|north|south)ern/g,"$1")).replace(/\b(africa|america|australia)n/g,"$1")).replace(/\beuropean/g,"europe")).replace(/islands/g,"island"))(n),true===t.hasOwnProperty(n))return n;if(true===S.hasOwnProperty(n))return S[n];if(true===/[0-9]/.test(n)){const e=(e=>{const t=e.trim();let n=t.match(T);if(!n){const e=t.match(N);e&&(n=e[1].match(T));}if(!n)return null;const[,r,a,o,s="0",i="0"]=n;let u=Number(o)+Number(s)+Number(i)/60;return "-"===a&&(u*=-1),null!=r&&"gmt"===r.toLowerCase()&&(u*=-1),$(u)})(n);if(e)return e}throw new Error("Spacetime: Cannot find timezone named: '"+e+"'. Please enter an IANA timezone id.")},U=[31,28,31,30,31,30,31,31,30,31,30,31],I=(e,t="")=>{if(!(t=t.trim().toLowerCase()))return e.startOf("day");let n=t.match(/^([0-9]{1,2}):([0-9]{2})(?::([0-9]{1,2})(?:[:.]([0-9]+))?|\.([0-9]+))?(?: ?(am|pm|gmt))?$/);if(null!==n){const[,t,r,a,o,s,i]=n,u=o??s,c=Number(t),l=Number(r),h="am"===i||"pm"===i;return c>23||l>59||Number(a||0)>59||h&&(c<1||c>12)?(e.epoch=null,e):(e=(e=(e=(e=e.hour(c)).minute(l)).second(Number(a||0))).millisecond(function(e=""){return (e=String(e)).length>3?e=e.substring(0,3):1===e.length?e+="00":2===e.length&&(e+="0"),Number(e)||0}(u)),h&&(e=e.ampm(i)),e)}if(n=t.match(/^([0-9]{1,2}) ?(am|pm)$/),null!==n&&n[1]){const t=Number(n[1]);return t>12||t<1?(e.epoch=null,e):e=(e=(e=e.hour(n[1]||0)).ampm(n[2])).startOf("hour")}return e.epoch=null,e};let E=["jan","feb","mar","apr","may","jun","jul","aug","sep","oct","nov","dec"],V=["january","february","march","april","may","june","july","august","september","october","november","december"];function P(){return E}function x(){return function(){const e={sep:8};for(let t=0;t<E.length;t++)e[E[t]]=t;for(let t=0;t<V.length;t++)e[V[t]]=t;return e}()}const A=t=>{if(true!==U.hasOwnProperty(t.month)||t.date<1)return  false;if(1===t.month)return !!(e(t.year)&&t.date<=29)||t.date<=28;const n=U[t.month]||0;return t.date<=n},Z=t=>{let n=U[t.month]||31;return 1===t.month&&e(t.year)&&(n=29),Math.min(t.date,n)},F=(e="",t)=>{if(e=e.trim(),true===/^'?[0-9][0-9]$/.test(e)){const t=Number(e.replace(/'/,""));return t>50?1900+t:2e3+t}const n=parseInt(e,10);return Number.isNaN(n)?t?.year??(new Date).getFullYear():n},Y=function(e){const t=x();return "sept"===(e=e.toLowerCase().trim())?t.sep:t[e]},L=()=>({year:(new Date).getFullYear(),month:0,date:1}),B=["year","month","date","hour","minute","second","millisecond"],Q=(e,t,n)=>{const r=e;for(const e of [t,n]){const t=r[e];if("string"==typeof t&&""!==t)return t}};var G={parseArray:(e,t,n)=>{if(0===t.length)return e;const r=L();for(let a=0;a<B.length;a++){let o=t[a];null==o&&(o=n[B[a]]),null==o&&(o=r[B[a]]),null==o&&(o=0),e=h(e,B[a],o);}return e},parseObject:(e,t)=>{if(0===Object.keys(t).length)return e;t=Object.assign({},L(),t);const n=Q(t,"timezone","tz");void 0!==n&&(e.tz=q(n,e.timezones));for(let n=0;n<B.length;n++){const r=B[n];void 0!==t[r]&&(e=h(e,r,t[r]));}return e},parseNumber:function(e,t){return t>0&&t<25e8&&false===e.silent&&(console.warn("  - Warning: You are setting the date to January 1970."),console.warn("       -   did input seconds instead of milliseconds?")),e.epoch=t,e},objectTimezone:Q};const H=function(e){return e.epoch=Date.now(),Object.keys(e._today||{}).forEach(t=>{c(t)&&(e=h(e,t,e._today[t]));}),e},W={now:e=>H(e),today:e=>H(e),tonight:e=>e=(e=H(e)).hour(18),tomorrow:e=>e=(e=(e=H(e)).add(1,"day")).startOf("day"),yesterday:e=>e=(e=(e=H(e)).subtract(1,"day")).startOf("day"),christmas:e=>{const t=H(e).year();return e=e.set([t,11,25,18,0,0])},"new years":e=>{const t=H(e).year();return e=e.set([t,11,31,18,0,0])}};W["new years eve"]=W["new years"];const K=[{reg:/^(-?0{0,2}[0-9]{3,4})-([0-9]{1,2})-([0-9]{1,2})[T ]([0-9.:]+)(Z|[+-][0-9:]+)?(\[[^[\]]*\])?(\[[^[\]]*\])?$/i,parse:e=>{const t={year:Number(e[1]),month:parseInt(e[2],10)-1,date:Number(e[3])};if(false===A(t))return null;const n=e[6]?e[6].trim().replace(/[[\]]/g,""):"";return n?{parts:t,timezone:n,offset:e[5],time:e[4]}:{parts:t,offset:e[5],time:e[4]}}},{reg:/^([0-9]{4})[\-/. ]([0-9]{1,2})[\-/. ]([0-9]{1,2})( [0-9]{1,2}(:[0-9]{0,2})?(:[0-9]{0,3})? ?(am|pm)?)?$/i,parse:e=>{const t={year:Number(e[1]),month:parseInt(e[2],10)-1,date:parseInt(e[3],10)};return t.month>=12&&(t.date=parseInt(e[2],10),t.month=parseInt(e[3],10)-1),false===A(t)?null:{parts:t,time:e[4]||""}}},{reg:/^([0-9]{4})[\-/. ]([a-z]+)[\-/. ]([0-9]{1,2})( [0-9]{1,2}(:[0-9]{0,2})?(:[0-9]{0,3})? ?(am|pm)?)?$/i,parse:(e,t)=>{const n={year:F(e[1],t._today),month:Y(e[2]),date:a(e[3]||"")};return  false===A(n)?null:{parts:n,time:e[4]||""}}}],J=[{reg:/^([0-9]{1,2})[-/.]([0-9]{1,2})(?:[\-/.]([0-9]{4}|[0-9]{2}))?( [0-9]{1,2}:[0-9]{2}:?[0-9]{0,2} ?(am|pm|gmt))?$/i,parse:(e,t)=>{let n=parseInt(e[1],10)-1,r=parseInt(e[2],10);(t.british||n>=12)&&(r=parseInt(e[1],10),n=parseInt(e[2],10)-1);const a={date:r,month:n,year:F(e[3],t._today)};return  false===A(a)?null:{parts:a,time:e[4]||""}}},{reg:/^([a-z]+)[\-/. ]([0-9]{1,2})[\-/. ]?([0-9]{4}|'[0-9]{2})?( [0-9]{1,2}(:[0-9]{0,2})?(:[0-9]{0,3})? ?(am|pm)?)?$/i,parse:(e,t)=>{const n={year:F(e[3],t._today),month:Y(e[1]),date:a(e[2]||"")};return  false===A(n)?null:{parts:n,time:e[4]||""}}},{reg:/^([a-z]+) ([0-9]{1,2})( [0-9]{4})?( ([0-9:]+( ?am| ?pm| ?gmt)?))?$/i,parse:(e,t)=>{const n={year:F(e[3],t._today),month:Y(e[1]),date:a(e[2]||"")};return  false===A(n)?null:{parts:n,time:e[4]||""}}},{reg:/^([a-z]+) ([0-9]{1,2}) ([0-9]{1,2}:[0-9]{2}:?[0-9]{0,2})( \+[0-9]{4})?( [0-9]{4})?$/i,parse:(e,t)=>{const[,n,r,o,s,i]=e,u={year:F(i,t._today),month:Y(n),date:a(r||"")};return  false===A(u)?null:{parts:u,offset:s,time:o}}},{reg:/^([a-z]+) ([0-9]{1,2}) ([0-9]{4}) ([0-9]{1,2}:[0-9]{2}:?[0-9]{0,2}) (?:gmt)?([+-][0-9]{4})/i,parse:(e,t)=>{const[,n,r,o,s,i]=e,u={year:F(o,t._today),month:Y(n),date:a(r||"")};return  false===A(u)?null:{parts:u,offset:i,time:s}}}],R=[{reg:/^([0-9]{4})[\-/]([0-9]{2})$/,parse:e=>{const t={year:Number(e[1]),month:parseInt(e[2],10)-1,date:1};return  false===A(t)?null:{parts:t,time:""}}},{reg:/^([a-z]+) ([0-9]{4})$/i,parse:(e,t)=>{const n={year:F(e[2],t._today),month:Y(e[1]),date:t._today.date||1};return n.date=Z(n),false===A(n)?null:{parts:n,time:""}}},{reg:/^(q[1-4])( of)?( [0-9]{4})?$/i,parse:e=>{const t=(e[3]||"").trim();return {quarter:e[1]||"",parts:t?{year:Number(t)}:void 0}}},{reg:/^(spring|summer|winter|fall|autumn)( of)?( [0-9]{4})?$/i,parse:e=>{const t=(e[3]||"").trim();return {season:e[1].toLowerCase(),parts:t?{year:Number(t)}:void 0}}},{reg:/^[0-9,]+ ?b\.?c\.?$/i,parse:e=>{let t=e[0]||"";t=t.replace(/^([0-9,]+) ?b\.?c\.?$/i,"-$1");const n=new Date,r={year:parseInt(t.trim(),10),month:n.getMonth(),date:n.getDate()};return r.date=Z(r),false===A(r)?null:{parts:r,time:""}}},{reg:/^[0-9,]+ ?(a\.?d\.?|c\.?e\.?)$/i,parse:e=>{let t=e[0]||"";t=t.replace(/,/g,"");const n=new Date,r={year:parseInt(t.trim(),10),month:n.getMonth(),date:n.getDate()};return r.date=Z(r),false===A(r)?null:{parts:r,time:""}}},{reg:/^[0-9]{4}( ?a\.?d\.?)?$/i,parse:(e,t)=>{const n=t._today,r=new Date,a={year:F(e[0],n),month:n.month??r.getMonth(),date:n.date||(void 0!==n.month?1:r.getDate())};return a.date=Z(a),false===A(a)?null:{parts:a,time:""}}}],X=[...K,...J,...[{reg:/^([0-9]{1,2})[-/]([a-z]+)[\-/]?([0-9]{4})?$/i,parse:(e,t)=>{const n={year:F(e[3],t._today),month:Y(e[2]),date:a(e[1]||"")};return  false===A(n)?null:{parts:n,time:""}}},{reg:/^([0-9]{1,2})( [a-z]+)( [0-9]{4}| '[0-9]{2})? ?([0-9]{1,2}:[0-9]{2}:?[0-9]{0,2} ?(am|pm|gmt))?$/i,parse:(e,t)=>{const n={year:F(e[3],t._today),month:Y(e[2]),date:a(e[1])};return  false===A(n)?null:{parts:n,time:e[4]||""}}},{reg:/^([0-9]{1,2})[. \-/]([a-z]+)[. \-/]([0-9]{4})?( [0-9]{1,2}(:[0-9]{0,2})?(:[0-9]{0,3})? ?(am|pm)?)?$/i,parse:e=>{const t={date:Number(e[1]),month:Y(e[2]),year:Number(e[3])};return  false===A(t)?null:{parts:t,time:e[4]||""}}}],...R],ee=36e5,te=864e5,ne=6048e5,re=25488e5,ae=3154e7,oe={millisecond:1,second:1e3,minute:6e4,hour:ee,day:te,date:te,week:ne,month:re,year:ae,milliseconds:1,seconds:1e3,minutes:6e4,hours:ee,days:te,dates:te,weeks:ne,months:re,years:ae},se=(e,t,n,r,a)=>{const o=e.d[n]();if(o===t)return;const s=null===a?null:e.d[a](),i=e.epoch,u=t-o;e.epoch+=oe[r]*u,"day"===r&&Math.abs(u)>28&&t<28&&(e.epoch+=oe.hour),null!==a&&s!==e.d[a]()&&(e.epoch=i);const c=oe[r]/2;for(;e.d[n]()<t;)e.epoch+=c;for(;e.d[n]()>t;)if(e.epoch-=c,null!==a&&s!==e.d[a]()){const r=e.d.getTime();e.epoch+=c;const a=e.d;a[n.replace("get","set")](t),e.epoch+=a.getTime()-r-c;break}null!==a&&s!==e.d[a]()&&(e.epoch=i);},ie={year:{valid:e=>e>-4e3&&e<4e3,walkTo:(e,t)=>se(e,t,"getUTCFullYear","year",null)},month:{valid:e=>e>=0&&e<=11,walkTo:(e,t)=>{const n=e.d,r=n.getUTCMonth(),a=e.epoch,o=n.getUTCFullYear();if(r===t)return;const s=t-r;for(e.epoch+=oe.day*(28*s),o!==e.d.getUTCFullYear()&&(e.epoch=a);e.d.getUTCMonth()<t;)e.epoch+=oe.day;for(;e.d.getUTCMonth()>t;)e.epoch-=oe.day;}},date:{valid:e=>e>0&&e<=31,walkTo:(e,t)=>se(e,t,"getUTCDate","day","getUTCMonth")},hour:{valid:e=>e>=0&&e<24,walkTo:(e,t)=>se(e,t,"getUTCHours","hour","getUTCDate")},minute:{valid:e=>e>=0&&e<60,walkTo:(e,t)=>se(e,t,"getUTCMinutes","minute","getUTCHours")},second:{valid:e=>e>=0&&e<60,walkTo:(e,t)=>{e.epoch=e.seconds(t).epoch;}},millisecond:{valid:e=>e>=0&&e<1e3,walkTo:(e,t)=>{e.epoch=e.milliseconds(t).epoch;}}},ue=(e,t)=>{const n=Object.keys(ie),r=e.clone();for(let a=0;a<n.length;a++){const o=n[a];let s=t[o];if(void 0===s&&(s=l(r,o)),"string"==typeof s&&(s=parseInt(s,10)),!ie[o].valid(s))return e.epoch=null,void(false===e.silent&&console.warn("invalid "+o+": "+s));ie[o].walkTo(e,s);}},ce=(e,t,n)=>{const r=e.tz;let a=e.tz;t.timezone&&(a=(e=e.timezone(t.timezone)).tz);const o=(e=>{if(!e)return null;if("z"===(e=e.trim().toLowerCase()))return 0;const t=e.match(/^([+-]?)([0-9]{2})(?::?([0-9]{2}))?$/);if(!t)return null;const n=Number(t[2]),r=Number(t[3]||0);return n>23||r>59?null:(n+r/60)*("-"===t[1]?-1:1)||0})(t.offset);return void 0!==t.offset&&null===o?(e.epoch=null,e):(null!==o&&(e.tz="etc/gmt"),t.parts&&ue(e,t.parts),t.quarter&&(e=e.quarter(t.quarter)),t.season&&(e=e.season(t.season)),void 0!==t.time&&(e=I(e,t.time)),null!==o&&(e.isValid()&&(e.epoch=Math.round(e.epoch-36e5*o)),t.timezone?e.tz=a:/^\s*z\s*$/i.test(t.offset)?e.tz="utc":e.tz=$(o)||a),n&&(null!==o||t.timezone)&&(e.tz=r),e)},{parseArray:le,parseObject:he,parseNumber:me,objectTimezone:de}=G,fe=(e,n,r)=>{if("number"==typeof n)return me(e,n);const a=e._today||L();if(e.epoch=Date.now(),e._today&&t(e._today)&&Object.keys(e._today).length>0){const t=he(e,a);t.isValid()&&(e.epoch=t.epoch);}if(null==n||""===n)return e;const o=g(e,n);if(o)return o;if("[object Date]"===Object.prototype.toString.call(n))return e.epoch=n.getTime(),e;if(Array.isArray(n))return e=le(e,n,a);if(t(n)){if("epoch"in n){e.epoch="number"==typeof n.epoch?n.epoch:NaN;const t=de(n,"tz","timezone");if(void 0!==t){const n=q(t,e.timezones);null==r&&(e.tz=n);}return e}const t=Object.assign({},a,n),o=e.tz;return e=he(e,t),null!=r&&e.tz!==o&&(e.tz=o),e}return "string"!=typeof n?e:(n=n.replace(/\b(mon|tues?|wed|wednes|thur?s?|fri|sat|satur|sun)(day)?\b/i,"").replace(/([0-9])(th|rd|st|nd)/,"$1").replace(/([0-9]{1,2}:[0-9]{2}:[0-9]{2}),([0-9])/g,"$1.$2").replace(/,/g,"").replace(/ +/g," ").trim(),true===W.hasOwnProperty(n)?e=W[n](e):function(e,t,n=false){if(t.length>500)return  false===e.silent&&console.warn("Warning: didn't parse long date-string."),e.epoch=null,e;for(let r=0;r<X.length;r++){const a=t.match(X[r].reg);if(a){const t=X[r].parse(a,e);if(null!==t){const r=ce(e.clone(),t,n);if(r.isValid())return r}}}return  false===e.silent&&console.warn("Warning: couldn't parse date-string: '"+t+"'"),e.epoch=null,e}(e,n,null!=r))};let pe=["sun","mon","tue","wed","thu","fri","sat"],ye=["sunday","monday","tuesday","wednesday","thursday","friday","saturday"];function ge(){return pe}function be(){return ye}const we={mo:1,tu:2,we:3,th:4,fr:5,sa:6,su:7,tues:2,weds:3,wedn:3,thur:4,thurs:4};let ke=true;const ve=e=>{const t=e.timezone().current.offset;return t?m(t,":"):"Z"},ze=e=>ke?(e=>e?e[0].toUpperCase()+e.slice(1):"")(e):e,$e={day:e=>ze(e.dayName()),"day-short":e=>ze(ge()[e.day()]),"day-number":e=>e.day(),"day-ordinal":e=>r(e.day()),"day-pad":e=>n(e.day()),date:e=>e.date(),"date-ordinal":e=>r(e.date()),"date-pad":e=>n(e.date()),month:e=>ze(e.monthName()),"month-short":e=>ze(P()[e.month()]),"month-number":e=>e.month(),"month-ordinal":e=>r(e.month()),"month-pad":e=>n(e.month()),"iso-month":e=>n(e.month()+1),year:e=>{let t=e.year();return t>0?t:(t=Math.abs(t),t+" BC")},"year-short":e=>{let t=e.year();return t>0?`'${n(t%100)}`:(t=Math.abs(t),t+" BC")},"iso-year":e=>{const t=e.year();if(t>9999)return "+"+n(t,6);const r=t<0;let a=n(Math.abs(t),4);return r&&(a=n(a,6),a="-"+a),a},time:e=>e.time(),"time-24":e=>`${e.hour24()}:${n(e.minute())}`,hour:e=>e.hour12(),"hour-pad":e=>n(e.hour12()),"hour-24":e=>e.hour24(),"hour-24-pad":e=>n(e.hour24()),minute:e=>e.minute(),"minute-pad":e=>n(e.minute()),second:e=>e.second(),"second-pad":e=>n(e.second()),millisecond:e=>e.millisecond(),"millisecond-pad":e=>n(e.millisecond(),3),ampm:e=>e.ampm(),AMPM:e=>e.ampm().toUpperCase(),quarter:e=>"Q"+e.quarter(),season:e=>e.season(),era:e=>e.era(),json:e=>e.json(),timezone:e=>e.timezone().name,"timezone-short":e=>{const t=ve(e),n="Z"===t?"UTC":`UTC${t}`;if("undefined"==typeof Intl||"function"!=typeof Intl.DateTimeFormat)return n;try{const t=new Intl.DateTimeFormat("en-US",{timeZone:e.timezone().name,timeZoneName:"short"}).formatToParts(e.epoch).find(e=>"timeZoneName"===e.type);return t?.value||n}catch{return n}},offset:e=>ve(e),numeric:e=>`${e.year()}/${n(e.month()+1)}/${n(e.date())}`,"numeric-us":e=>`${n(e.month()+1)}/${n(e.date())}/${e.year()}`,"numeric-uk":e=>`${n(e.date())}/${n(e.month()+1)}/${e.year()}`,"mm/dd":e=>`${n(e.month()+1)}/${n(e.date())}`,iso:e=>`${e.format("iso-year")}-${n(e.month()+1)}-${n(e.date())}T${n(e.h24())}:${n(e.minute())}:${n(e.second())}.${n(e.millisecond(),3)}${ve(e)}`,"iso-short":e=>{const t=n(e.month()+1),r=n(e.date());var a;return `${(a=e.year())>=0?n(a,4):(a=Math.abs(a),"-"+n(a,4))}-${t}-${r}`},"iso-utc":e=>new Date(e.epoch).toISOString(),"iso-full":e=>{const t=ve(e),n=e.millisecond(),r=n?"."+String(n/1e3).slice(2):"";let a=e.format("iso").slice(0,-(t.length+4))+r+t;const o=e.timezone().name;return o&&(a+=`[${o}]`),a},sql:e=>`${e.format("iso-year")}-${n(e.month()+1)}-${n(e.date())} ${n(e.h24())}:${n(e.minute())}:${n(e.second())}`,nice:e=>`${P()[e.month()]} ${r(e.date())}, ${e.time()}`,"nice-24":e=>`${P()[e.month()]} ${r(e.date())}, ${e.hour24()}:${n(e.minute())}`,"nice-year":e=>`${P()[e.month()]} ${r(e.date())}, ${e.year()}`,"nice-day":e=>`${ge()[e.day()]} ${ze(P()[e.month()])} ${r(e.date())}`,"nice-full":e=>`${e.dayName()} ${ze(e.monthName())} ${r(e.date())}, ${e.time()}`,"nice-full-24":e=>`${e.dayName()} ${ze(e.monthName())} ${r(e.date())}, ${e.hour24()}:${n(e.minute())}`},_e={"day-name":"day","month-name":"month","iso 8601":"iso","iso 9075":"sql","time-h24":"time-24","time-12":"time","time-h12":"time",tz:"timezone",iana:"timezone","day-num":"day-number","month-num":"month-number","month-iso":"iso-month","year-iso":"iso-year","nice-short":"nice","nice-short-24":"nice-24",mdy:"numeric-us",dmy:"numeric-uk",ymd:"numeric","yyyy/mm/dd":"numeric","mm/dd/yyyy":"numeric-us","dd/mm/yyyy":"numeric-uk","little-endian":"numeric-uk","big-endian":"numeric","day-nice":"nice-day"};Object.keys(_e).forEach(e=>$e[e]=$e[_e[e]]);const je=(e,t="",n)=>{if(true!==e.isValid())return "";const r=$e;if(r.hasOwnProperty(t)){let n=r[t](e)??"";return "json"!==t&&(n=String(n),"ampm"!==t.toLowerCase()&&(n=ze(n))),n}if(-1!==t.indexOf("{")){const n=/\{(.[^}\r\n\u2028\u2029]*)(\})?/g;return t=t.replace(n,(t,n,a)=>{if(!a)return t;if("AMPM"!==(n=n.trim())&&(n=n.toLowerCase()),r.hasOwnProperty(n)){const t=String(r[n](e));return "ampm"!==n.toLowerCase()?ze(t):t}return ""}),t}return e.format("iso-short")},Me=(e,t)=>n(e.millisecond(),3).padEnd(t,"0").slice(0,t),Oe=(e,t)=>{const r=e.year();return (r<0?"-":"")+n(Math.abs(r),t)},Te={G:e=>e.era(),GG:e=>e.era(),GGG:e=>e.era(),GGGG:e=>"AD"===e.era()?"Anno Domini":"Before Christ",y:e=>e.year(),yy:e=>n(Math.abs(e.year())%100),yyy:e=>Oe(e,3),yyyy:e=>Oe(e,4),yyyyy:e=>Oe(e,5),Q:e=>e.quarter(),QQ:e=>e.quarter(),QQQ:e=>e.quarter(),QQQQ:e=>e.quarter(),M:e=>e.month()+1,MM:e=>n(e.month()+1),MMM:e=>e.format("month-short"),MMMM:e=>e.format("month"),w:e=>e.week(),ww:e=>n(e.week()),d:e=>e.date(),dd:e=>n(e.date()),D:e=>e.dayOfYear(),DD:e=>n(e.dayOfYear()),DDD:e=>n(e.dayOfYear(),3),E:e=>e.format("day-short"),EE:e=>e.format("day-short"),EEE:e=>e.format("day-short"),EEEE:e=>e.format("day"),EEEEE:e=>e.format("day")[0],e:e=>e.day(),ee:e=>e.day(),eee:e=>e.format("day-short"),eeee:e=>e.format("day"),eeeee:e=>e.format("day")[0],a:e=>e.ampm().toUpperCase(),aa:e=>e.ampm().toUpperCase(),aaa:e=>e.ampm().toUpperCase(),aaaa:e=>e.ampm().toUpperCase(),h:e=>e.h12(),hh:e=>n(e.h12()),H:e=>e.hour(),HH:e=>n(e.hour()),k:e=>e.hour()||24,kk:e=>n(e.hour()||24),K:e=>e.hour()%12,KK:e=>n(e.hour()%12),m:e=>e.minute(),mm:e=>n(e.minute()),s:e=>e.second(),ss:e=>n(e.second()),S:e=>Me(e,1),SS:e=>Me(e,2),SSS:e=>Me(e,3),SSSS:e=>Me(e,4),A:e=>1e3*(60*(60*e.hour()+e.minute())+e.second())+e.millisecond(),z:e=>e.timezone().name,zz:e=>e.timezone().name,zzz:e=>e.timezone().name,zzzz:e=>e.timezone().name,Z:e=>m(e.timezone().current.offset),ZZ:e=>m(e.timezone().current.offset),ZZZ:e=>m(e.timezone().current.offset),ZZZZ:e=>m(e.timezone().current.offset,":")},Ne=(e,t,n)=>{let r=e,a=t;for(let o=0;o<n;o+=1)Te[r]=Te[a],r+=e,a+=t;};Ne("q","Q",4),Ne("L","M",4),Ne("Y","y",4),Ne("c","e",4),Ne("v","z",4),Ne("V","Z",4);const De={north:[["spring",2,1],["summer",5,1],["fall",8,1],["autumn",8,1],["winter",11,1]],south:[["fall",2,1],["autumn",2,1],["winter",5,1],["spring",8,1],["summer",11,1]]},Ce=[null,[0,1],[3,1],[6,1],[9,1]],Se={second:e=>(ue(e,{millisecond:0}),e),minute:e=>(ue(e,{second:0,millisecond:0}),e),quarterhour:e=>{const t=e.minutes();return e=t>=45?e.minutes(45):t>=30?e.minutes(30):t>=15?e.minutes(15):e.minutes(0),ue(e,{second:0,millisecond:0}),e},hour:e=>(ue(e,{minute:0,second:0,millisecond:0}),e),day:e=>(ue(e,{hour:0,minute:0,second:0,millisecond:0}),e),week:e=>{const t=e.clone();return (e=e.day(e._weekStart)).isAfter(t)&&(e=e.subtract(1,"week")),ue(e,{hour:0,minute:0,second:0,millisecond:0}),e},month:e=>(ue(e,{date:1,hour:0,minute:0,second:0,millisecond:0}),e),quarter:e=>{const t=e.quarter();return Ce[t]&&ue(e,{month:Ce[t][0],date:Ce[t][1],hour:0,minute:0,second:0,millisecond:0}),e},season:e=>{const t=e.season();let n="north";"South"===e.hemisphere()&&(n="south");for(let r=0;r<De[n].length;r++)if(De[n][r][0]===t){let t=e.year();return 11===De[n][r][1]&&e.month()<3&&(t-=1),ue(e,{year:t,month:De[n][r][1],date:De[n][r][2],hour:0,minute:0,second:0,millisecond:0}),e}return e},year:e=>(ue(e,{month:0,date:1,hour:0,minute:0,second:0,millisecond:0}),e),decade:e=>{const t=(e=e.startOf("year")).year(),n=10*Math.floor(t/10);return e=e.year(n)},century:e=>{const t=(e=e.startOf("year")).year(),n=100*Math.trunc(t/100);return e=e.year(n)},date:e=>(ue(e,{hour:0,minute:0,second:0,millisecond:0}),e)},qe=(e,t)=>{let n=e.clone();if(!n.isValid())return n;const r=o(t);return Object.prototype.hasOwnProperty.call(Se,r)?Se[r](n):"summer"===r||"winter"===r?(n=n.season(r),Se.season(n)):n},Ue=(e,t)=>{let n=e.clone();return n.isValid()?(t=o(t),Object.prototype.hasOwnProperty.call(Se,t)?(n=Se[t](n),n=n.add(1,t),"date"===t&&(n=Se.date(n)),n=n.subtract(1,"millisecond"),n):n):n},Ie=["century","decade","year","season","quarter","month","week","day","quarterHour","hour","minute"],Ee={decade:10,century:100},Ve=(e,t,n)=>{const r=n.epoch-t.epoch,a=(e.epoch-t.epoch)/r;return parseFloat(a.toFixed(2))},Pe=function(e,t){const[n,r]=((e,t)=>{const n=o(t);if(!e.isValid()||!Object.prototype.hasOwnProperty.call(Se,n))return [qe(e,t),Ue(e,t)];const r=Se[n](e.clone());let a=r.add(1,n);return "date"===n&&(a=Se.date(a)),a.epoch-=1,[r,a]})(e,t);return Ve(e,n,r)},xe=function(e,t,n){const r=(10===t?Math.floor:Math.trunc)(n.year()/t)*t,a=n.year(r),o=a.year(r+t);return o.epoch-=1,Ve(e,a,o)},Ae=(e,t)=>{const n=e.startOf(t);if(!e.isValid()||n.epoch===e.epoch)return n;let r=n;for(let a=1;a<=3&&r.epoch<=e.epoch;a+=1)r=n.add(a,t).startOf(t);return r.epoch>e.epoch?r:n.add(1,t)},Ze=["century","decade","year","season","quarter","month","week","date","quarterhour","hour","minute"],Fe=(e,t,n,r=0)=>{let a=r,o=e.add(a,n);for(;o.isBefore(t);)a+=1,o=e.add(a,n);for(;a>0&&o.isAfter(t);)a-=1,o=e.add(a,n);return a},Ye={seasons:["months",3],decades:["years",10],centurys:["years",100]};function Le(e,t,n){let r=i(t,e),a=false;if(e.isAfter(r)){const t=e;e=r,r=t,a=true;}let s=function(e,t){const n=t.epoch-e.epoch,r={milliseconds:n,seconds:Math.trunc(n/1e3)};return r.minutes=Math.trunc(r.seconds/60),r.hours=Math.trunc(r.minutes/60),r.years=((e,t)=>{let n=t.year()-e.year();return e.add(n,"year").isAfter(t)&&(n-=1),n})(e,t),r.months=Fe(e,t,"month",12*r.years),r.years=Math.trunc(r.months/12),r.quarters=4*r.years,r.quarters+=Math.trunc(r.months%12/3),r.weeks=Fe(e,t,"week",52*r.years),r.days=Fe(e,t,"day",7*r.weeks),r}(e,r);if(a&&(s=function(e){return Object.keys(e).forEach(t=>{e[t]*=-1;}),e}(s)),n){if(n=o(n),true!==/s$/.test(n)&&(n+="s"),"dates"===n&&(n="days"),Object.prototype.hasOwnProperty.call(Ye,n)){const[e,t]=Ye[n];return Math.trunc(s[e]/t)||0}return s[n]}return s}const Be=e=>Math.abs(e)||0;let Qe={second:"second",seconds:"seconds",minute:"minute",minutes:"minutes",hour:"hour",hours:"hours",day:"day",days:"days",month:"month",months:"months",year:"year",years:"years"};function Ge(e){return Qe[e]||""}let He="past",We="future",Ke="present",Je="now",Re="almost",Xe="over",et=e=>`${e} ago`,tt=e=>`in ${e}`;function nt(e){return et(e)}function rt(e){return tt(e)}function at(){return Je}const ot={months:{almost:10,over:4},days:{almost:25,over:10},hours:{almost:20,over:8},minutes:{almost:50,over:20},seconds:{almost:50,over:20}};function st(e,t){return 1===e?e+" "+Ge(t.slice(0,-1)):e+" "+Ge(t)}const it=function(e){let t=null,n=null;const r=[],a=[];return Object.keys(e).forEach((o,s,i)=>{const u=Math.abs(e[o]);if(0===u)return;r.push(u+o[0]);const c=st(u,o);if(a.push(c),!t){if(t=c,n=c,s>4)return;const r=i[s+1],a=Math.abs(e[r]);a>ot[r].almost?(t=st(u+1,o),n=Re+" "+t):a>ot[r].over&&(n=Xe+" "+c);}}),{qualified:n,rounded:t,abbreviated:r,englishValues:a}},ut=(e,t)=>{const n=i(t,e),r=function(e,t){const n=e.isBefore(t),r=n?t:e;let a=n?e:t;a=a.clone();const o={years:0,months:0,days:0,hours:0,minutes:0,seconds:0};return Object.keys(o).forEach(e=>{if(a.isSame(r,e))return;let t=a.diff(r,e),n=a.add(t,e);n.isAfter(r)&&(t-=1,n=a.add(t,e)),a=n,o[e]=t;}),o.months>=12&&(o.years+=Math.trunc(o.months/12),o.months=o.months%12),n&&Object.keys(o).forEach(e=>{0!==o[e]&&(o[e]*=-1);}),o}(e,n);if(true===Object.values(r).every(e=>!e))return {diff:r,rounded:at(),qualified:at(),precise:at(),abbreviated:[],iso:"P0Y0M0DT0H0M0S",direction:Ke};let a,o=We,{rounded:s,qualified:u}=it(r);const{englishValues:c,abbreviated:l}=it(r);a=c.splice(0,2).join(", "),true===e.isAfter(n)?(s=nt(s),u=nt(u),a=nt(a),o=He):(s=rt(s),u=rt(u),a=rt(a));const h=function(e){let t="P";return t+=Be(e.years)+"Y",t+=Be(e.months)+"M",t+=Be(e.days)+"DT",t+=Be(e.hours)+"H",t+=Be(e.minutes)+"M",t+=Be(e.seconds)+"S",t}(r);return {diff:r,rounded:s,qualified:u,precise:a,abbreviated:l,iso:h,direction:o}},ct=function(e,t,n,r=1){if(!t||!n&&0!==n||!Number.isInteger(r)||r<=0)return [];t=o(t);let a=e.clone().set(n);if(!e.isValid()||!a.isValid())return [];if(e.isAfter(a)){const t=e;e=a,a=t;}if(e.diff(a,t)<r)return [];let s=e.clone();if(function(e){return !!ge().find(t=>t===e)||!!be().find(t=>t===e)}(t))s=s.next(t),t="week";else {s.startOf(t).isBefore(e)&&(s=s.next(t));}const i=[];for(;s.isBefore(a);){i.push(s);const e=s.add(r,t);if(!e.isValid()||e.epoch<=s.epoch)break;s=e;}return i},lt=e=>("Utc"===(e=(e=(e=(e=(e=(e=(e=(e=e[0].toUpperCase()+e.slice(1)).replace(/[/_-]([a-z])/gi,e=>e.toUpperCase())).replace(/_(of|es)_/i,e=>e.toLowerCase())).replace(/\/gmt/i,"/GMT")).replace(/\/utc/i,"/UTC")).replace(/\/Dumontdurville$/i,"/DumontDUrville")).replace(/\/Mcmurdo$/i,"/McMurdo")).replace(/\/Port-au-prince$/i,"/Port-au-Prince"))&&(e="UTC"),e),ht=e=>{const t=e.timezones;let n=e.tz;false===t.hasOwnProperty(n)&&(n=q(e.tz,t));const r=t[n]||_(n),a={name:lt(n),hasDst:Boolean(r.dst),default_offset:r.offset,hemisphere:"s"===r.hem?"South":"North",current:{offset:r.offset,isDST:false}};if(a.hasDst){const[e="",t=""]=r.dst.split("->");a.change={start:e,back:t};}const o=r.offset;let s=o;const i=k(n);return  true===a.hasDst&&(s="North"===a.hemisphere?o-i:r.offset+i),false===a.hasDst?(a.current.offset=o,a.current.isDST=false):true===w(e.epoch,a.change.start,a.change.back,o,s)?(a.current.offset=o,a.current.isDST="North"===a.hemisphere):(a.current.offset=s,a.current.isDST="South"===a.hemisphere),a},mt=["century","decade","year","month","date","day","hour","minute","second","millisecond"];const dt={set:function(e,t){const n=this.clone();return t&&(n.tz=q(t,n.timezones)),fe(n,e,t||null)},timezone:function(e){if(void 0!==e){const t={...this.json(),timezone:e};return this.set(t,e)}return ht(this)},isDST:function(){return ht(this).current.isDST},hasDST:function(){return ht(this).hasDst},offset:function(){return Math.round(60*ht(this).current.offset)},hemisphere:function(){return ht(this).hemisphere},format:function(e){return je(this,e)},unixFmt:function(e){return ((e,t)=>{let n=t.split("");return n=function(e){for(let t=0;t<e.length;t+=1)if("'"===e[t])for(let n=t+1;n<e.length;n+=1)if(e[n]&&(e[t]+=e[n]),"'"===e[n]&&n>t+1&&"'"===e[n+1])e[n]=null,e[n+1]=null,n+=1;else {if("'"===e[n]){e[n]=null;break}e[n]=null;}return e.filter(e=>e)}(n),n=function(e){for(let t=0;t<e.length;t+=1){const n=e[t];if(null!==n)for(let r=t+1;r<e.length&&e[r]===n;r+=1)e[t]+=e[r],e[r]=null;}return (e=e.filter(e=>e)).map(e=>("''"===e&&(e="'"),e))}(n),n.reduce((t,n)=>(void 0!==Te[n]?t+=Te[n](e)??"":(/^'.+'$/.test(n)&&(n=n.slice(1,-1)),t+=n),t),"")})(this,e)},startOf:function(e){return qe(this,e)},endOf:function(e){return Ue(this,e)},leapYear:function(){const t=this.year();return e(t)},progress:function(e){return ((e,t)=>{if(t)return t=o(t),Ee[t]&&e.isValid()?xe(e,Ee[t],e.startOf("year")):Pe(e,t);const n={},r=e.startOf("year");return Ie.forEach(t=>{n[t]=Ee[t]&&e.isValid()?xe(e,Ee[t],r):Pe(e,t);}),n})(this,e)},nearest:function(e){return ((e,t)=>{if(t=o(t),!Ze.includes(t))return  false===e.silent&&console.warn("no known unit '"+t+"'"),e;const n=e.startOf(t),r=Ae(e,t);return e.epoch-n.epoch>r.epoch-e.epoch?r:n})(this,e)},ceil:function(e){return Ae(this,e)},diff:function(e,t){return Le(this,e,t)},since:function(e){return e||0===e||(e=this.clone().set()),ut(this,e)},next:function(e){return this.add(1,e).startOf(e)},last:function(e){return this.subtract(1,e).startOf(e)},isValid:function(){return !(!this.epoch&&0!==this.epoch)&&(Number.isFinite(this.epoch)&&!isNaN(new Date(this.epoch).getTime()))},goto:function(e){const t=this.clone();return t.tz=q(e,t.timezones),t},every:function(e,t,n){if("object"==typeof e&&"string"==typeof t){const n=t;t=e,e=n;}return ct(this,e,t,n)},isAwake:function(){const e=this.hour();return !(e<8||e>22)},isAsleep:function(){return !this.isAwake()},daysInMonth:function(){switch(this.month()){case 0:case 2:case 4:case 6:case 7:case 9:case 11:return 31;case 1:return this.leapYear()?29:28;case 3:case 5:case 8:case 10:return 30;default:throw new Error("Invalid Month state.")}},log:function(){return console.log("\n"+je(this,"nice-short")),this},logYear:function(){return console.log("\n"+je(this,"full-short")),this},json:function(e){if(void 0!==e){let t=this.clone();e.timezone&&(t.tz=q(String(e.timezone),t.timezones));for(let n=0;n<mt.length;n++){const r=mt[n];void 0!==e[r]&&(t=t[r].call(t,e[r]));}return t}const t={};return mt.forEach(e=>{t[e]=c(e)?l(this,e):this[e]();}),t.offset=this.timezone().current.offset,t.timezone=this.tz,t},debug:function(){const e=this.timezone();let t=this.format("MM")+" "+this.format("date-ordinal")+" "+this.year();return t+="\n     - "+this.format("time"),console.log("\n\n",t+"\n     - "+e.name+" ("+e.current.offset+")"),this},from:function(e){return this.clone().set(e).since(this)},fromNow:function(){return this.clone().set(Date.now()).since(this)},weekStart:function(e){if("number"==typeof e)return this._weekStart=e,this;if("string"==typeof e){e=e.toLowerCase().trim();let t=ge().indexOf(e);-1===t&&(t=be().indexOf(e)),-1===t&&(t=1),this._weekStart=t;}else console.warn("Spacetime Error: Cannot understand .weekStart() input:",e);return this}};var ft={...dt,inDST:dt.isDST,round:dt.nearest,floor:dt.startOf,each:dt.every};const pt=function(t,n){return 1===t&&e(n)?29:U[t]},yt=(e,t)=>{if(e.month>0){const n=Math.trunc(e.month/12);e.year=t.year()+n,e.month=e.month%12;}else if(e.month<0){const n=Math.abs(e.month);let r=Math.trunc(n/12);n%12!=0&&(r+=1),e.year=t.year()-r,e.month=e.month%12,e.month=e.month+12,12===e.month&&(e.month=0);}return e},gt=(e,t,n)=>{let r=t.year(),a=t.month(),o=pt(a,r);for(;n>o;)n-=o,a+=1,a>=12&&(a-=12,r+=1),o=pt(a,r);return e.month=a,e.date=n,e},bt=(e,t,n)=>{e.year=t.year(),e.month=t.month();const r=t.date();for(e.date=r-Math.abs(n);e.date<1;){e.month-=1,e.month<0&&(e.month=11,e.year-=1);const t=pt(e.month,e.year);e.date+=t;}return e},wt=e=>("string"==typeof e&&(e=parseInt(e,10)),e),kt=["year","month","date","hour","minute","second","millisecond"],vt=(e,t,n)=>{const r=kt.indexOf(n),a=kt.slice(r,kt.length);for(let n=0;n<a.length;n++){const r=l(t,a[n]);e.epoch=h(e,a[n],r).epoch;}return e},zt=function(e,t,n,r){return  true===n&&e.isBefore(t)?e=e.add(1,r):false===n&&e.isAfter(t)&&(e=e.minus(1,r)),e},$t=function(e,t,n){t=wt(t);const r=e.clone(),a=(e.minute()-t)*oe.minute;return e.epoch-=a,vt(e,r,"second"),(e=zt(e,r,n,"hour")).epoch},_t=function(e,t,n){(t=wt(t))>=24?t=23:t<0&&(t=0);const r=e.clone();let a=e.hour()-t,o=a*oe.hour;return e.epoch-=o,e.date()!==r.date()&&(e=r.clone(),a>1&&(a-=1),a<1&&(a+=1),o=a*oe.hour,e.epoch-=o),ue(e,{hour:t}),vt(e,r,"minute"),(e=zt(e,r,n,"day")).epoch},jt=function(e,t){"string"==typeof t&&/^'[0-9]{2}$/.test(t)&&(t=t.replace(/'/,"").trim(),t=(t=Number(t))>30?1900+t:2e3+t),t=wt(t);const n=e.month(),r=Math.min(e.date(),pt(n,t));return ue(e,{year:t,month:n,date:r}),e.epoch},Mt=function(e,t,n){const r=e.clone();return 1===(t=wt(t))&&11===e.month()&&e.date()>=29&&1===e.week()?e:(11===(e=(e=(e=e.month(0)).date(1)).day(1,false)).month()&&e.date()<29&&(e=e.add(1,"week")),t-=1,e=e.add(t,"weeks"),e=zt(e,r,n,"year"))};let Ot="am",Tt="pm";const Nt={millisecond:function(e){if(void 0!==e){const t=this.clone();return t.epoch=function(e,t){t=wt(t);const n=e.millisecond()-t;return e.epoch-n}(t,e),t}return this.d.getUTCMilliseconds()},second:function(e,t){if(void 0!==e){const n=this.clone();return n.epoch=function(e,t,n){t=wt(t);const r=e.clone(),a=(e.second()-t)*oe.second;return e.epoch=e.epoch-a,(e=zt(e,r,n,"minute")).epoch}(n,e,t),n}return this.d.getUTCSeconds()},minute:function(e,t){if(void 0!==e){const n=this.clone();return n.epoch=$t(n,e,t),n}return this.d.getUTCMinutes()},hour:function(e,t){const n=this.d;if(void 0!==e){const n=this.clone();return n.epoch=_t(n,e,t),n}return n.getUTCHours()},hourFloat:function(e,t){if(void 0!==e){const n=this.clone(),r=Math.trunc(Number((60*Number(e)).toFixed(6))),a=r%60,o=Math.trunc(r/60);return n.epoch=_t(n,o),n.epoch=$t(n,a),zt(n,this,t,"day")}const n=this.d,r=n.getUTCHours();let a=n.getUTCMinutes();return a/=60,r+a},hour12:function(e,t){const n=this.d;if(void 0!==e){const n=this.clone(),r=(e=""+e).match(/^([0-9]+)(am|pm)$/);if(r){let e=parseInt(r[1],10);12===e&&(e=0),"pm"===r[2]&&(e+=12),n.epoch=_t(n,e,t);}return n}let r=n.getUTCHours();return r>12&&(r-=12),0===r&&(r=12),r},time:function(e,t){if(void 0!==e){const n=this.clone();return e=e.toLowerCase().trim(),n.epoch=function(e,t,n){let r=t.match(/([0-9]{1,2})[:h]([0-9]{1,2})(:[0-9]{1,2})? ?(am|pm)?/);if(!r){if(r=t.match(/([0-9]{1,2}) ?(am|pm)/),!r)return null;r.splice(2,0,"0"),r.splice(3,0,"");}let a=false,o=parseInt(r[1],10),s=parseInt(r[2],10);s>=60&&(s=59),o>12&&(a=true),false===a&&("am"===r[4]&&12===o&&(o=0),"pm"===r[4]&&o<12&&(o+=12)),r[3]=r[3]||"",r[3]=r[3].replace(/:/,"");const i=parseInt(r[3],10)||0,u=e.clone();return e=(e=(e=(e=e.hour(o)).minute(s)).second(i)).millisecond(0),(e=zt(e,u,n,"day")).epoch}(n,e,t),n}return `${this.h12()}:${n(this.minute())}${this.ampm()}`},ampm:function(e,t){let n=Ot,r=this.hour();if(r>=12&&(n=Tt),"string"!=typeof e)return n;const a=this.clone();return e=e.toLowerCase().trim(),r>=12&&"am"===e?(r-=12,a.hour(r,t)):r<12&&"pm"===e?(r+=12,a.hour(r,t)):a},dayTime:function(e,t){if(void 0!==e){const n={morning:"7:00",breakfast:"7:00",noon:"12:00",lunch:"12:00",afternoon:"14:00",evening:"18:00",dinner:"18:00",night:"23:00",midnight:"00:00"};let r=this.clone();return e=(e=e||"").toLowerCase(),true===n.hasOwnProperty(e)&&(r=r.time(n[e],t)),r}const n=this.hour();return n<6?"night":n<12?"morning":n<17?"afternoon":n<22?"evening":"night"},iso:function(e){return void 0!==e?this.set(e):this.format("iso")},isoFull:function(e){return void 0!==e?this.set(e):this.format("iso-full")},epochSeconds:function(e){return void 0!==e?(this.epoch=Math.round(1e3*e),this):this.isValid()?Math.floor(this.epoch/1e3):null}},Dt={date:function(e,t){if(void 0!==e){const n=this.clone(),r=parseInt(String(e),10);return Number.isNaN(r)||(n.epoch=function(e,t,n){if((t=wt(t))>28){const n=pt(e.month(),e.year());t>n&&(t=n);}t<=0&&(t=1);const r=e.clone();return ue(e,{date:t}),(e=zt(e,r,n,"month")).epoch}(n,r,t)),n}return this.d.getUTCDate()},day:function(e,t){if(void 0===e)return this.d.getUTCDay();const n=this.clone();let r=Number(e);if("string"==typeof e){if(!(e=e.toLowerCase().trim()))return n;if(we.hasOwnProperty(e))r=we[e];else if(Number.isNaN(r)&&(r=ge().indexOf(e),-1===r&&(r=be().indexOf(e)),-1===r))return n}if(!Number.isInteger(r))return n;let a=this.d.getUTCDay()-r;true===t&&a>0&&(a-=7),false===t&&a<0&&(a+=7);const o=this.subtract(a,"days");return ue(o,{hour:n.hour(),minute:n.minute(),second:n.second()}),o},dayName:function(e,t){if(void 0===e)return be()[this.day()];let n=this.clone();return n=n.day(e,t),n}},Ct=e=>e=(e=(e=e.minute(0)).second(0)).millisecond(1),St=function(e){if(void 0!==e){if("string"==typeof e&&(e=e.replace(/([0-9])(th|rd|st|nd)/,"$1"),e=Number(e),isNaN(e)))return console.warn("Spacetime: Invalid millennium input"),this;e>0&&(e-=1);let t=1e3*e;return 0===t&&(t=1),this.year(t)}let t=Math.floor(this.year()/1e3);return t>=0&&(t+=1),t},qt={dayOfYear:function(t,n){if(void 0!==t){const r=this.clone();return r.epoch=function(t,n,r){n=wt(n);const a=t.clone();return (n-=1)<=0?n=0:n>=365&&(n=e(t.year())?365:364),t=(t=t.startOf("year")).add(n,"day"),vt(t,a,"hour"),(t=zt(t,a,r,"year")).epoch}(r,t,n),r}const r=this.d;let a=r.getUTCDate();const o=r.getUTCMonth(),s=r.getUTCFullYear();for(let e=0;e<o;e++)a+=pt(e,s);return a},week:function(e,t){if(void 0!==e){let n=this.clone();return n=Mt(n,e,t),n=Ct(n),n}const n=this.epoch;let r=this.clone();if(11===r.month()&&r.date()>=29){if(Mt(r.add(15,"days"),1,false).epoch<=r.epoch)return 1}if(r=r.month(0),r=r.date(1),r=Ct(r),r=r.day(1,false),11===r.month()&&r.date()<29&&(r=r.add(1,"week")),r=r.minus(2,"hours"),r.epoch>n)return 1;let a=0;const o=4*this.month();for(r.epoch+=oe.week*o,a+=o;a<=53;a++){if(r.epoch>n)return a;r=r.add(1,"week");}return 52},month:function(e,t){if(void 0!==e){const n=this.clone();return n.epoch=function(e,t,n){"string"==typeof t&&("sept"===(t=t.trim().toLowerCase())&&(t="sep"),t=x()[t]),(t=wt(t))>=12&&(t=11),t<=0&&(t=0);let r=e.date();const a=pt(t,e.year());r>a&&(r=a);const o=e.clone();return ue(e,{month:t,date:r}),(e=zt(e,o,n,"year")).epoch}(n,e,t),n}return this.d.getUTCMonth()},monthName:function(e,t){if(void 0!==e){let n=this.clone();return n=n.month(e,t),n}return V[this.month()]},quarter:function(e,t){if(void 0!==e){let n=this.clone();if("string"==typeof e&&(e=e.replace(/^q/i,""),e=parseInt(e,10)),Ce[e]){const r=Ce[e][0];return n=n.month(r),n=n.date(1),n=n.startOf("day"),zt(n,this,t,"year")}return n}const n=this.d.getUTCMonth();for(let e=1;e<Ce.length;e++)if(n<Ce[e][0])return e-1;return 4},season:function(e,t){let n="north";if("South"===this.hemisphere()&&(n="south"),void 0!==e){let r=this.clone();for(let a=0;a<De[n].length;a++)if(e===De[n][a][0])return r=r.month(De[n][a][1]),r=r.date(1),r=r.startOf("day"),zt(r,this,t,"year");return r}const r=this.d.getUTCMonth();for(let e=0;e<De[n].length-1;e++)if(r>=De[n][e][1]&&r<De[n][e+1][1])return De[n][e][0];return "north"===n?"winter":"summer"},year:function(e){if(void 0!==e){const t=this.clone();return t.epoch=jt(t,e),t}return this.d.getUTCFullYear()},era:function(e){if(void 0!==e){const t=this.clone();e=e.toLowerCase();const n=t.d.getUTCFullYear();return "bc"===e&&n>0&&(t.epoch=jt(t,-1*n)),"ad"===e&&n<0&&(t.epoch=jt(t,-1*n)),t}return this.d.getUTCFullYear()<0?"BC":"AD"},decade:function(e){if(void 0!==e){if(!(e=(e=(e=String(e)).replace(/([0-9])'?s$/,"$1")).replace(/([0-9])(th|rd|st|nd)/,"$1")))return console.warn("Spacetime: Invalid decade input"),this;2===e.length&&/[0-9][0-9]/.test(e)&&(e="19"+e);let t=Number(e);return isNaN(t)?this:(t=10*Math.floor(t/10),this.year(t))}return this.startOf("decade").year()},century:function(e){if(void 0!==e){"string"==typeof e&&(e=(e=(e=e.replace(/([0-9])(th|rd|st|nd)/,"$1")).replace(/(?<![0-9])([0-9]+) ?(b\.?c\.?|a\.?d\.?)/i,(e,t,n)=>(/b\.?c\.?/i.test(n)&&(t="-"+t),t))).replace(/c$/,""));let t=Number(e);return isNaN(t)?(console.warn("Spacetime: Invalid century input"),this):(0===t&&(t=1),t=t>=0?100*(t-1):100*(t+1),this.year(t))}let t=this.startOf("century").year();return t=Math.floor(t/100),t<0?t-1:t+1},millenium:St,millennium:St},Ut={...Nt,...Dt,...qt,milliseconds:Nt.millisecond,seconds:Nt.second,minutes:Nt.minute,hours:Nt.hour,hour24:Nt.hour,h12:Nt.hour12,h24:Nt.hour,days:Dt.day},It={second:"millisecond",minute:"second",quarterhour:"minute",hour:"minute",date:"hour",week:"hour",month:"day",quarter:"day",season:"day",year:"day"},Et={decade:10,century:100},Vt=["millisecond","second","minute","hour","date","month"],Pt={second:Vt.slice(0,1),minute:Vt.slice(0,2),quarterhour:Vt.slice(0,2),hour:Vt.slice(0,3),date:Vt.slice(0,4),month:Vt.slice(0,4),quarter:Vt.slice(0,4),season:Vt.slice(0,4),year:Vt,decade:Vt,century:Vt};Pt.week=Pt.hour,Pt.season=Pt.date,Pt.quarter=Pt.date;const xt={year:true,quarter:true,season:true,month:true,week:true,date:true},At={month:true,quarter:true,season:true,year:true,decade:true,century:true},Zt=function(e,t){let n=this.clone();if(!n.isValid()||!t||0===e)return n;const r=this.clone(),a=t;if("millisecond"===(t=o(t)))return n.epoch+=e,n;if("fortnight"===t&&(e*=2,t="week"),"millennium"===t)return n.add(1e3*e,"year");if(Number.isFinite(e)&&!Number.isInteger(e)){const r=((e,t,n)=>{if(Object.prototype.hasOwnProperty.call(Et,n))return e.add(t*Et[n],"year");if(!Object.prototype.hasOwnProperty.call(It,n))return null;const r=e.clone(),a=Math.trunc(t);let o=oe[n];if("month"===n||"quarter"===n||"season"===n||"year"===n){if(!(e=e.add(a,n)).isValid())return e;t%=1,o=e.add(1,n).epoch-e.epoch,"month"===n&&(o=28*oe.day);}else "quarterhour"===n&&(o=15*oe.minute);e.epoch=Math.round(e.epoch+t*o);const s=It[n];if("millisecond"===s||!e.isValid())return e;const i=((e,t,n)=>{const r=e.startOf(t),a=r.add(1,t),o=e.epoch-r.epoch,s=a.epoch-e.epoch;return o<s||o===s&&n?r:a})(e,s,t>0),u=r.add(a,n),c=r.add(a+Math.sign(t),n);if(!u.isValid()||!c.isValid())return i;const l=Math.min(u.epoch,c.epoch),h=Math.max(u.epoch,c.epoch);return i.epoch>=l&&i.epoch<=h?i:(e.epoch=Math.min(h,Math.max(l,e.epoch)),e)})(n,e,t);if(r)return r}if(!Object.prototype.hasOwnProperty.call(oe,t)&&!Object.prototype.hasOwnProperty.call(Pt,t)&&"weekend"!==t)return  false===n.silent&&console.warn(`Warn: unsupported arithmetic unit "${a}"`),n;if(oe[t]?n.epoch+=oe[t]*e:"week"===t||"weekend"===t?n.epoch+=oe.day*(7*e):"quarter"===t||"season"===t?n.epoch+=oe.month*(3*e):"quarterhour"===t&&(n.epoch+=15*oe.minute*e),!n.isValid())return n;let s={};if(Pt[t]&&Pt[t].forEach(e=>{s[e]=l(r,e);}),xt[t]){const e=r.timezone().current.offset-n.timezone().current.offset;n.epoch+=3600*e*1e3;}if("month"===t&&(s.month=r.month()+e,s=yt(s,r)),"week"===t){const t=r.date()+7*e;t<=28&&t>1&&(s.date=t);}if("weekend"===t&&6!==n.day())n=n.day(6,true);else if("date"===t){if(e<0)s=bt(s,r,e);else {const t=r.date()+e;s=gt(s,r,t);}0!==e&&r.isSame(n,"day")&&(s.date=r.date()+e);}else if("quarter"===t||"season"===t){if(s.month=r.month()+3*e,s.year=r.year(),s.month<0){const e=Math.floor(s.month/12),t=s.month+12*Math.abs(e);s.month=t,s.year+=e;}else if(s.month>=12){const e=Math.floor(s.month/12);s.month=s.month%12,s.year+=e;}s.date=r.date();}else if("year"===t){const t=r.year()+e,a=n.year();if(s.year=t,a<t){const t=Math.floor(e/4)||1;n.epoch+=Math.abs(oe.day*t);}else if(a>t){const t=Math.floor(e/4)||1;n.epoch+=oe.day*t;}}else "decade"===t?s.year=r.year()+10*e:"century"===t&&(s.year=r.year()+100*e);if(At[t]){const e=void 0!==s.year?s.year:r.year(),t=pt(s.month,e);s.date=r.date(),s.date>t&&(s.date=t);}return Object.keys(s).length>1&&ue(n,s),n},Ft=function(e,t){return this.clone().add(-1*e,t)},Yt={add:Zt,subtract:Ft,minus:Ft,plus:Zt},Lt={millisecond:e=>e.epoch,second:e=>[e.year(),e.month(),e.date(),e.hour(),e.minute(),e.second()].join("-"),minute:e=>[e.year(),e.month(),e.date(),e.hour(),e.minute()].join("-"),hour:e=>[e.year(),e.month(),e.date(),e.hour()].join("-"),day:e=>[e.year(),e.month(),e.date()].join("-"),week:e=>{const t=e.startOf("week");return [t.year(),t.month(),t.date()].join("-")},month:e=>[e.year(),e.month()].join("-"),quarter:e=>[e.year(),e.quarter()].join("-"),year:e=>e.year(),date:e=>[e.year(),e.month(),e.date()].join("-"),season:e=>{const t=e.startOf("season");return [t.year(),t.month()].join("-")},decade:e=>e.startOf("decade").year(),century:e=>e.startOf("century").year()};var Bt={isSame:function(e,t,n=true){const r=this;if(!t)return null;if("string"==typeof e&&"object"==typeof t){const n=e;e=t,t=n;}let a=e;if(null!=e&&"function"!=typeof a.isValid&&(a=this.clone().set(e)),!r.isValid()||null==a||null==a.isValid||!a.isValid())return  false;const o=t.replace(/ies$/,"y").replace(/s$/,"");return  true===n&&r.tz!==a.tz&&(a=a.clone(),a.tz=r.tz),Object.hasOwn(Lt,o)?Lt[o](r)===Lt[o](a):null}};const Qt=e=>Number.isFinite(e)&&!isNaN(new Date(e).getTime()),Gt={isAfter:function(e){e=i(e,this);const t=s(e);return !(!this.isValid()||!Qt(t))&&this.epoch>t},isBefore:function(e){e=i(e,this);const t=s(e);return !(!this.isValid()||!Qt(t))&&this.epoch<t},isEqual:function(e){e=i(e,this);const t=s(e);return !(!this.isValid()||!Qt(t))&&this.epoch===t},isBetween:function(e,t,n=false){e=i(e,this),t=i(t,this);const r=s(e);if(!this.isValid()||!Qt(r))return  false;const a=s(t);return !!Qt(a)&&(n?this.isBetween(e,t)||this.isEqual(e)||this.isEqual(t):r<this.epoch&&this.epoch<a)}},Ht={i18n:function(e){var n,r,a;return t(e.days)&&(n=e.days,pe=n.short||pe,ye=n.long||ye),t(e.months)&&function(e){E=e.short||E,V=e.long||V;}(e.months),a=e.useTitleCase,"[object Boolean]"===Object.prototype.toString.call(a)&&(r=e.useTitleCase,ke=r),t(e.ampm)&&function(e){Ot=e.am||Ot,Tt=e.pm||Tt;}(e.ampm),t(e.distance)&&function(e){et=e.pastDistance||et,tt=e.futureDistance||tt,He=e.past||He,We=e.future||We,Ke=e.present||Ke,Je=e.now||Je,Re=e.almost||Re,Xe=e.over||Xe;}(e.distance),t(e.units)&&function(e={}){Qe={second:e.second||Qe.second,seconds:e.seconds||Qe.seconds,minute:e.minute||Qe.minute,minutes:e.minutes||Qe.minutes,hour:e.hour||Qe.hour,hours:e.hours||Qe.hours,day:e.day||Qe.day,days:e.days||Qe.days,month:e.month||Qe.month,months:e.months||Qe.months,year:e.year||Qe.year,years:e.years||Qe.years};}(e.units),this}};let Wt=O;class Kt{epoch;tz;silent;british;_weekStart;_today;constructor(e,t,n={}){this.epoch=null,this.tz=q(null==t?(e=>{const t=p();return t&&e instanceof t.ZonedDateTime?e.timeZoneId:void 0})(e):t,Wt),this.silent=void 0===n.silent||n.silent,this.british=n.dmy||n.british,this._weekStart=void 0!==n.weekStart?n.weekStart:1,this._today=((e={})=>{const t={};return B.forEach(n=>{const r=e[n];if(null!=r){if("month"===n&&"string"==typeof r&&isNaN(Number(r))){const e=Y(r);return void(void 0!==e&&(t.month=e))}t[n]=Number(r);}}),t})(n.today);const r=fe(this,e,t);this.epoch=r.epoch,r.tz&&(this.tz=r.tz);}get d(){if(!Number.isFinite(this.epoch))return new Date(NaN);const e=(e=>{const t=e.timezones[e.tz]||_(e.tz);if(void 0===t)return console.warn("Warning: couldn't find timezone "+e.tz),0;if(void 0===t.dst)return t.offset;const n=t.offset,r=k(e.tz);let a=t.offset+r;"n"===t.hem&&(a=n-r);const[o="",s=""]=t.dst.split("->");return  true===w(e.epoch,o,s,n,a)?n:a})(this);return new Date(this.epoch+Math.round(36e5*e))}get timezones(){return Wt}set timezones(e){Wt=e;}clone(){return new Kt(this.isValid()?this.epoch:NaN,this.tz,{silent:this.silent,dmy:this.british,weekStart:this._weekStart,today:this._today})}toLocalDate(){return this.toNativeDate()}toNativeDate(){return new Date(this.isValid()?this.epoch:NaN)}toTemporal(){return (e=>{const t=p();if(!t)throw new Error("toTemporal() requires native Temporal (or a globally installed polyfill)");return e.isValid()?t.Instant.fromEpochMilliseconds(Math.trunc(e.epoch)).toZonedDateTimeISO(y(e)):null})(this)}}Object.assign(Kt.prototype,ft,Ut,Yt,Bt,Gt,Ht);const Jt=(e,t)=>{let n=new Kt((new Date).getTime(),e,t);return n=function(e){const t=e._today||{};return Object.keys(t).forEach(n=>{c(n)&&(e=h(e,n,t[n]));}),e}(n),n},Rt=function(e={}){return Object.keys(e).forEach(t=>{const n=Kt.prototype;t in n&&n[t]!==e[t]&&console.warn(`Spacetime Warning: .extend() is overriding the existing method '${t}'`),n[t]=e[t];}),Xt},Xt=Object.assign((e,t,n)=>new Kt(e,t,n),{now:Jt,today:(e,t)=>Jt(e,t).startOf("day"),tomorrow:(e,t)=>Jt(e,t).add(1,"day").startOf("day"),yesterday:(e,t)=>Jt(e,t).subtract(1,"day").startOf("day"),fromUnixSeconds:(e,t,n)=>new Kt(Math.round(1e3*e),t,n),extend:Rt,plugin:Rt,timezones:()=>(new Kt).timezones,max:(e,t)=>{const n=new Kt(null,e,t);return n.epoch=864e13,n},min:(e,t)=>{const n=new Kt(null,e,t);return n.epoch=-864e13,n},whereIts:(e,t)=>{let n=new Kt(null),r=new Kt(null);n=n.time(e),r=t?r.time(t):n.add(59,"minutes");const a=60*n.hour()+n.minute(),o=60*r.hour()+r.minute(),s=Object.keys(n.timezones).filter(e=>{if(-1===e.indexOf("/"))return  false;const n=new Kt(null,e);if(n.tz!==e)return  false;const r=60*n.hour()+n.minute();return !t&&o<a?r>=a||r<=o:r>=a&&r<=o});return s.map(lt)},version:"7.19.0",tzdbVersion:"2026f"});

  // spoken times of day, and the clock-time we assume for them
  const knownTimes = {
    daybreak: '7:00am', //ergh
    breakfast: '8:00am',
    'breakfast time': '8:00am',
    'lunch time': '12:00pm',
    'dinner time': '6:00pm',
    'early morning': '7:00am',
    'late night': '11:00pm',
    morning: '9:00am',
    noon: '12:00pm',
    midday: '12:00pm',
    afternoon: '2:00pm',
    lunchtime: '12:00pm',
    evening: '6:00pm',
    dinnertime: '6:00pm',
    night: '8:00pm',
    eod: '10:00pm',
    midnight: '12:00am',
    am: '9:00am', //tomorow am
    pm: '5:00pm',
    'early day': '8:00am',
    'late at night': '11:00pm'
  };

  // 'q1 next year', 'christmas last year' - the year a trailing relative year points at
  const relativeYear = function (doc, context) {
    const m = doc.match('[<rel>(this|next|last|current)] year$');
    if (!m.found) {
      return null
    }
    const rel = m.groups('rel').text('reduced');
    const year = context.today.year();
    if (rel === 'next') {
      return year + 1
    }
    if (rel === 'last') {
      return year - 1
    }
    return year
  };

  const minMap = {
    quarter: 15,
    half: 30,
  };

  // choose ambiguous ampm
  const ampmChooser = function (s) {
    const early = s.time('6:00am');
    if (s.isBefore(early)) {
      return s.ampm('pm')
    }
    return s
  };

  // '25:00', '2:62pm', '13pm' - spacetime would clamp these, so reject them
  const isImpossible = function (str) {
    const m = str.match(/^([0-9]{1,2})(?::([0-9]{2}))?(?::([0-9]{2}))? ?(am|pm)?$/);
    if (!m) {
      return false
    }
    const [hour, min, sec] = m.slice(1, 4).map(n => Number(n || 0));
    if (m[4] && (hour < 1 || hour > 12)) {
      return true
    }
    return hour > 23 || min > 59 || sec > 59
  };

  // '00:30' or '16:05' are already unambiguous
  const is24Hour = str => /^(0[0-9]|1[3-9]|2[0-3]):/.test(str);

  // keep seconds, when given
  const toTime = function (s) {
    if (s.second() === 0) {
      return s.time()
    }
    return s.format('{hour-24-pad}:{minute-pad}:{second-pad}')
  };

  // parse 'twenty past 2'
  const halfPast = function (m, s) {
    let hour = m.match('#Cardinal$');
    const punt = m.not(hour).match('(half|quarter|25|20|15|10|5)');
    // get the mins, and the hour
    hour = hour.text('reduced');
    let mins = punt.text('reduced');
    // support 'quarter'
    if (Object.hasOwn(minMap, mins)) {
      mins = minMap[mins];
    }
    const behind = m.has('to');
    // apply it
    s = s.hour(hour);
    s = s.startOf('hour');
    // assume 'half past 5' is 5pm
    if (hour < 6) {
      s = s.ampm('pm');
    }
    if (behind) {
      s = s.subtract(mins, 'minutes');
    } else {
      s = s.add(mins, 'minutes');
    }
    return s
  };

  const parseTime = function (doc, context) {
    let time = doc.match('(at|by|for|before|this|after)? #Time+');
    // get the main part of the time
    time = time.not('^(at|by|for|before|this|after)');
    // '12 noon' - but not 'june 12 noon'
    if (time.has('^(noon|midnight)$') && doc.has('12 (noon|midnight)') && !doc.has('(#Month|the) 12')) {
      time = doc.match('12 (noon|midnight)');
    }
    time = time.not('sharp');
    time = time.not('on the dot');

    let s = Xt(context.today || null, context.timezone);
    // sentinel-millisecond, so a no-op parse won't equal `now` below
    s = s.millisecond(123);
    const now = s.clone();
    // '7:45 tonight', '8 this evening', '7:45 tomorrow night'
    let m = doc.match('[<time>(#Cardinal|#Time)] (this|tomorrow)? [<desc>(morning|afternoon|evening|night|tonight)]');
    if (m.found && !doc.has('#Month #Cardinal')) {
      const str = m.groups('time').text('reduced');
      if (/^[0-9]{1,2}(:[0-9]{2}){0,2}$/.test(str) && !isImpossible(str)) {
        if (/^[0-9]{1,2}$/.test(str)) {
          s = s.hour(str);
          s = s.startOf('hour');
        } else {
          s = s.time(str);
        }
        if (s.isValid() && !s.isEqual(now)) {
          const desc = m.groups('desc').text('reduced');
          if (desc === 'morning') {
            s = s.ampm('am');
          } else if (!is24Hour(str)) {
            s = s.ampm('pm');
          }
          return { result: toTime(s), m: m.groups('time').concat(m.groups('desc')) }
        }
      }
    }
    // check for known-times (like 'today')
    let timeStr = time.not('in? the').text('reduced');
    timeStr = timeStr.replace(/^@/, '');//@4pm
    timeStr = timeStr.replace(/^12 (noon|midnight)$/, '$1');
    if (Object.hasOwn(knownTimes, timeStr)) {
      return { result: knownTimes[timeStr], m: time }
    }
    // commas are removed from reduced text, so read this clock shape from raw text
    const commaTime = time.text().match(/^([0-9]{1,2}),([0-9]{2}) ?(am|pm)$/i);
    if (commaTime) {
      const hour = Number(commaTime[1]);
      const minute = Number(commaTime[2]);
      if (hour >= 1 && hour <= 12 && minute <= 59) {
        s = s.hour(hour);
        s = s.startOf('hour');
        s = s.minute(minute);
        s = s.ampm(commaTime[3].toLowerCase());
        return { result: s.time(), m: time }
      }
    }
    if (isImpossible(timeStr)) {
      return { result: null, m: time, invalid: true }
    }
    // '5 oclock'
    m = time.match("^#Cardinal (oclock|o'clock) (am|pm)?");
    if (m.found) {
      s = s.hour(m.match('#Cardinal').text('reduced'));
      s = s.startOf('hour');
      if (s.isValid() && !s.isEqual(now)) {
        const ampm = m.match('(am|pm)');
        // 'four o'clock this afternoon'
        const desc = time.match('(morning|afternoon|evening|night)');
        if (ampm.found) {
          s = s.ampm(ampm.text('reduced'));
        } else if (desc.found) {
          s = s.ampm(desc.has('morning') ? 'am' : 'pm');
          m = m.concat(desc);
        } else {
          s = ampmChooser(s);
        }
        return { result: s.time(), m }
      }
    }

    // 'quarter to two'
    m = time.match('(half|quarter|25|20|15|10|5) (past|after|to) #Cardinal');
    if (m.found) {
      s = halfPast(m, s);
      if (s.isValid() && !s.isEqual(now)) {
        // choose ambiguous ampm
        s = ampmChooser(s);
        return { result: s.time(), m }
      }
    }
    // 'twenty past'
    m = time.match('[<min>(half|quarter|25|20|15|10|5)] (past|after)');
    if (m.found) {
      let min = m.groups('min').text('reduced');
      let d = Xt(context.today);
      // support 'quarter', etc.
      if (Object.hasOwn(minMap, min)) {
        min = minMap[min];
      }
      d = d.next('hour').startOf('hour').minute(min);
      if (d.isValid() && !d.isEqual(now)) {
        return { result: d.time(), m }
      }
    }
    // 'ten to'
    m = time.match('[<min>(half|quarter|25|20|15|10|5)] to');
    if (m.found) {
      let min = m.groups('min').text('reduced');
      let d = Xt(context.today);
      // support 'quarter', etc.
      if (Object.hasOwn(minMap, min)) {
        min = minMap[min];
      }
      d = d.next('hour').startOf('hour').minus(min, 'minutes');
      if (d.isValid() && !d.isEqual(now)) {
        return { result: d.time(), m }
      }
    }
    // '4 in the evening'
    m = time.match('[<time>#Time] (in|at) the? [<desc>(morning|afternoon|evening|night|nighttime)]');
    if (m.found) {
      const str = m.groups('time').text('normal');
      if (/^[0-9]{1,2}$/.test(str)) {
        s = s.hour(str); //3 in the morning
        s = s.startOf('hour');
      } else {
        s = s.time(str); // 3:30 in the morning
      }
      if (s.isValid() && !s.isEqual(now)) {
        const desc = m.groups('desc').text('reduced');
        if (desc === 'afternoon' || desc === 'evening' || desc === 'night') {
          s = s.ampm('pm');
        }
        return { result: s.time(), m }
      }
    }

    // 'this morning at 4'
    m = time.match('this? [<desc>(morning|afternoon|evening|night|tonight)] at [<time>(#Cardinal|#Time)]');
    if (m.found) {
      const g = m.groups();
      const str = g.time.text('reduced');
      if (/^[0-9]{1,2}$/.test(str)) {
        s = s.hour(str); //3
        s = s.startOf('hour');
      } else {
        s = s.time(str); // 3:30
      }
      if (s.isValid() && !s.isEqual(now)) {
        const desc = g.desc.text('reduced');
        if (desc === 'morning') {
          s = s.ampm('am');
        }
        if (desc === 'afternoon' || desc === 'evening' || desc === 'night' || desc === 'tonight') {
          s = s.ampm('pm');
        }
        return { result: s.time(), m }
      }
    }

    // 'at 4' -> '4'
    m = time.match('^#Cardinal$');
    if (m.found) {
      const str = m.text('reduced');
      s = s.hour(str);
      s = s.startOf('hour');
      if (s.isValid() && !s.isEqual(now)) {
        // choose ambiguous ampm
        if (/(am|pm)/i.test(str) === false) {
          s = ampmChooser(s);
        }
        return { result: s.time(), m }
      }
    }
    // support seperated number times like '10 30 pm'
    m = time.match('#Time+ (am|pm)?').match('[<hour>#Cardinal] [<minute>#Cardinal] [<ampm>(am|pm)]?');
    if (m.found) {
      const hour = m.groups('hour');
      const minute = m.groups('minute');
      const hourNum = hour.numbers().get()[0];
      const minuteNum = minute.numbers().get()[0];
      if (hourNum < 24 && minuteNum < 60) {
        s = s.hour(hour.text('reduced'));
        s = s.minute(minute.text('reduced'));
        if (m.groups('ampm').found) {
          s = s.ampm(m.groups('ampm').text('reduced'));
        } else {
          s = ampmChooser(s);
        }
        return { result: s.time(), m }
      }
      // fall-through to the generic parser, below
    }

    // parse random a time like '4:54pm'
    const str = time.text('reduced');
    s = s.time(str);
    if (s.isValid() && !s.isEqual(now)) {
      // choose ambiguous ampm
      if (/(am|pm)/i.test(str) === false && !is24Hour(str)) {
        s = ampmChooser(s);
      }
      return { result: toTime(s), m: time }
    }
    // should we fallback to a dayStart default?
    if (context.dayStart) {
      return { result: context.dayStart, m: doc.none() }
    }
    return { result: null, m: doc.none() }
  };

  // interpret 'this halloween' or 'next june'
  const parseRelative = function (doc) {
    // avoid parsing 'day after next'
    if (doc.has('(next|last|this)$')) {
      return { result: null, m: doc.none() }
    }
    // next monday
    let m = doc.match('^this? (next|upcoming|coming)');
    if (m.found) {
      return { result: 'next', m }
    }
    // 'this past monday' is not-always 'last monday'
    m = doc.match('^this? (past)');
    if (m.found) {
      return { result: 'this-past', m }
    }
    // last monday
    m = doc.match('^this? (last|previous)');
    if (m.found) {
      return { result: 'last', m }
    }
    // this monday
    m = doc.match('^(this|current)');
    if (m.found) {
      return { result: 'this', m }
    }
    return { result: null, m: doc.none() }
  };

  // 'start of october', 'middle of june 1st'
  const parseSection = function (doc) {
    // start of 2019
    let m = doc.match('[(start|beginning) of] .', 0);
    if (m.found) {
      return { result: 'start', m }
    }
    // end of 2019
    m = doc.match('[end of] .', 0);
    if (m.found) {
      return { result: 'end', m }
    }
    // middle of 2019
    m = doc.match('[(middle|midpoint|center) of] .', 0);
    if (m.found) {
      return { result: 'middle', m }
    }
    return { result: null, m }
  };

  // some opinionated-but-common-sense timezone abbreviations
  // these timezone abbreviations are wholly made-up by me, Spencer Kelly, with no expertise in geography
  // generated humbly from https://github.com/spencermountain/timezone-soft

  const america = 'America/';
  const asia = 'Asia/';
  const europe = 'Europe/';
  const africa = 'Africa/';
  const aus = 'Australia/';
  const pac = 'Pacific/';

  // the one shared table - used to resolve a tagged #Timezone into an iana name.
  // abbreviations follow their spelled-out siblings (cst ⟺ 'central standard time', etc)
  const informal = {
    //europe
    'british summer time': europe + 'London',
    bst: europe + 'London',
    'british time': europe + 'London',
    'britain time': europe + 'London',
    'irish summer time': europe + 'Dublin',
    'irish time': europe + 'Dublin',
    ireland: europe + 'Dublin',
    'central european time': europe + 'Berlin',
    cet: europe + 'Berlin',
    'central european summer time': europe + 'Berlin',
    cest: europe + 'Berlin',
    'central europe': europe + 'Berlin',
    'eastern european time': europe + 'Riga',
    eet: europe + 'Riga',
    'eastern european summer time': europe + 'Riga',
    eest: europe + 'Riga',
    'eastern europe time': europe + 'Riga',
    'western european time': europe + 'Lisbon',
    wet: europe + 'Lisbon',
    'western european summer time': europe + 'Lisbon',
    'western europe': europe + 'Lisbon',
    'turkey standard time': europe + 'Istanbul',
    trt: europe + 'Istanbul',
    'turkish time': europe + 'Istanbul',

    //africa
    etc: africa + 'Freetown',
    utc: africa + 'Freetown',
    'greenwich standard time': africa + 'Freetown',
    gmt: africa + 'Freetown',
    'east africa time': africa + 'Nairobi',
    eat: africa + 'Nairobi',
    'east african time': africa + 'Nairobi',
    'eastern africa time': africa + 'Nairobi',
    'central africa time': africa + 'Khartoum',
    cat: africa + 'Khartoum',
    'central african time': africa + 'Khartoum',
    'south africa standard time': africa + 'Johannesburg',
    sast: africa + 'Johannesburg',
    'southern africa': africa + 'Johannesburg',
    'south african': africa + 'Johannesburg',
    'west africa standard time': africa + 'Lagos',
    wat: africa + 'Lagos',
    'western africa time': africa + 'Lagos',
    'west african time': africa + 'Lagos',

    // australia
    'australian central standard time': aus + 'Adelaide',
    acst: aus + 'Adelaide',
    'australian central daylight time': aus + 'Adelaide',
    acdt: aus + 'Adelaide',
    'australia central': aus + 'Adelaide',
    'australian eastern standard time': aus + 'Brisbane',
    aest: aus + 'Brisbane',
    'australian eastern daylight time': aus + 'Brisbane',
    aedt: aus + 'Brisbane',
    'australia east': aus + 'Brisbane',
    'australian western standard time': aus + 'Perth',
    awst: aus + 'Perth',
    'australian western daylight time': aus + 'Perth',
    awdt: aus + 'Perth',
    'australia west': aus + 'Perth',
    'australian central western standard time': aus + 'Eucla',
    acwst: aus + 'Eucla',
    'australia central west': aus + 'Eucla',
    'lord howe standard time': aus + 'Lord_Howe',
    lhst: aus + 'Lord_Howe',
    'lord howe daylight time': aus + 'Lord_Howe',
    lhdt: aus + 'Lord_Howe',
    'russian standard time': europe + 'Moscow',
    msk: europe + 'Moscow',
    russian: europe + 'Moscow',

    //america
    'central standard time': america + 'Chicago',
    'central time': america + 'Chicago',
    central: america + 'Chicago',
    cst: america + 'Chicago',
    'central daylight time': america + 'Chicago',
    cdt: america + 'Chicago',
    'mountain standard time': america + 'Denver',
    'mountain time': america + 'Denver',
    mountain: america + 'Denver',
    mst: america + 'Denver',
    'mountain daylight time': america + 'Denver',
    mdt: america + 'Denver',
    'atlantic standard time': america + 'Halifax',
    'atlantic time': america + 'Halifax',
    ast: america + 'Halifax',
    'atlantic daylight time': america + 'Halifax',
    adt: america + 'Halifax',
    'eastern standard time': america + 'New_York',
    eastern: america + 'New_York',
    'eastern time': america + 'New_York',
    est: america + 'New_York',
    'eastern daylight time': america + 'New_York',
    edt: america + 'New_York',
    'pacific time': america + 'Los_Angeles',
    'pacific standard time': america + 'Los_Angeles',
    pacific: america + 'Los_Angeles',
    pst: america + 'Los_Angeles',
    'pacific daylight time': america + 'Los_Angeles',
    pdt: america + 'Los_Angeles',
    'alaskan standard time': america + 'Anchorage',
    'alaskan time': america + 'Anchorage',
    ahst: america + 'Anchorage',
    akst: america + 'Anchorage',
    'alaskan daylight time': america + 'Anchorage',
    ahdt: america + 'Anchorage',
    akdt: america + 'Anchorage',
    'hawaiian standard time': pac + 'Honolulu',
    'hawaiian time': pac + 'Honolulu',
    hst: pac + 'Honolulu',
    'aleutian time': pac + 'Honolulu',
    'hawaii time': pac + 'Honolulu',
    'newfoundland standard time': america + 'St_Johns',
    'newfoundland time': america + 'St_Johns',
    nst: america + 'St_Johns',
    'newfoundland daylight time': america + 'St_Johns',
    ndt: america + 'St_Johns',
    'brazil time': america + 'Sao_Paulo',
    brt: america + 'Sao_Paulo',
    brasília: america + 'Sao_Paulo',
    brasilia: america + 'Sao_Paulo',
    'brazilian time': america + 'Sao_Paulo',
    'argentina time': america + 'Buenos_Aires',
    art: america + 'Buenos_Aires',
    'argentinian time': america + 'Buenos_Aires',
    'amazon time': america + 'Manaus',
    amt: america + 'Manaus',
    'amazonian time': america + 'Manaus',
    'easter island standard time': 'Chile/Easterisland',
    'easter island summer time': 'Chile/Easterisland',
    easst: 'Chile/Easterisland',
    'venezuelan standard time': america + 'Caracas',
    'venezuelan time': america + 'Caracas',
    vet: america + 'Caracas',
    'venezuela time': america + 'Caracas',
    'paraguay time': america + 'Asuncion',
    pyt: america + 'Asuncion',
    'paraguay summer time': america + 'Asuncion',
    pyst: america + 'Asuncion',
    'cuba standard time': america + 'Havana',
    'cuba time': america + 'Havana',
    'cuba daylight time': america + 'Havana',
    'cuban time': america + 'Havana',
    'bolivia time': america + 'La_Paz',
    bot: america + 'La_Paz',
    'bolivian time': america + 'La_Paz',
    'colombia time': america + 'Bogota',
    cot: america + 'Bogota',
    'colombian time': america + 'Bogota',
    'acre time': america + 'Eirunepe',
    'peru time': america + 'Lima',
    pet: america + 'Lima',
    'chile standard time': america + 'Punta_Arenas',
    'chile time': america + 'Punta_Arenas',
    clst: america + 'Punta_Arenas',
    'chile summer time': america + 'Punta_Arenas',
    cldt: america + 'Punta_Arenas',
    'uruguay time': america + 'Montevideo',
    uyt: america + 'Montevideo',

    //asia
    'india standard time': asia + 'Kolkata',
    'indian time': asia + 'Kolkata',
    ist: asia + 'Kolkata',
    'arabic standard time': asia + 'Baghdad',
    'arabic time': asia + 'Baghdad',
    'arab time': asia + 'Baghdad',
    'iran standard time': asia + 'Tehran',
    'iran time': asia + 'Tehran',
    irst: asia + 'Tehran',
    'iran daylight time': asia + 'Tehran',
    irdt: asia + 'Tehran',
    iranian: asia + 'Tehran',
    'pakistan standard time': asia + 'Karachi',
    'pakistan time': asia + 'Karachi',
    pkt: asia + 'Karachi',
    'indochina time': asia + 'Bangkok',
    ict: asia + 'Bangkok',
    'south east asia': asia + 'Bangkok',
    'china standard time': asia + 'Shanghai',
    'chinese time': asia + 'Shanghai',
    'japan standard time': asia + 'Tokyo',
    'japan time': asia + 'Tokyo',
    jst: asia + 'Tokyo',
    'alma-ata time': asia + 'Almaty',
    almt: asia + 'Almaty',
    'oral time': asia + 'Oral',
    'orat time': asia + 'Oral',
    'yakutsk time': asia + 'Yakutsk',
    yakt: asia + 'Yakutsk',
    'irkutsk time': asia + 'Irkutsk',
    irkt: asia + 'Irkutsk',
    'gulf standard time': asia + 'Dubai',
    'gulf time': asia + 'Dubai',
    gst: asia + 'Dubai',
    uae: asia + 'Dubai',
    'hong kong time': asia + 'Hong_Kong',
    hkt: asia + 'Hong_Kong',
    'western indonesian time': asia + 'Jakarta',
    wib: asia + 'Jakarta',
    'indonesia time': asia + 'Jakarta',
    'central indonesian time': asia + 'Makassar',
    wita: asia + 'Makassar',
    'israel daylight time': asia + 'Jerusalem',
    idt: asia + 'Jerusalem',
    'israel standard time': asia + 'Jerusalem',
    'israel time': asia + 'Jerusalem',
    israeli: asia + 'Jerusalem',
    'krasnoyarsk time': asia + 'Krasnoyarsk',
    krat: asia + 'Krasnoyarsk',
    'malaysia time': asia + 'Kuala_Lumpur',
    myt: asia + 'Kuala_Lumpur',
    'singapore time': asia + 'Singapore',
    sgt: asia + 'Singapore',
    'korea standard time': asia + 'Seoul',
    'korea time': asia + 'Seoul',
    kst: asia + 'Seoul',
    'korean time': asia + 'Seoul',
    'uzbekistan time': asia + 'Samarkand',
    uzt: asia + 'Samarkand',
    'vladivostok time': asia + 'Vladivostok',
    vlat: asia + 'Vladivostok',

    //indian
    'maldives time': 'Indian/Maldives',
    mvt: 'Indian/Maldives',
    'mauritius time': 'Indian/Mauritius',
    mut: 'Indian/Mauritius',

    // pacific
    'new zealand standard time': pac + 'Auckland',
    'new zealand time': pac + 'Auckland',
    nzst: pac + 'Auckland',
    'new zealand daylight time': pac + 'Auckland',
    nzdt: pac + 'Auckland',
    'marshall islands time': pac + 'Kwajalein',
    mht: pac + 'Kwajalein',
    'samoa standard time': pac + 'Midway',
    sst: pac + 'Midway',
    'samoan time': pac + 'Midway',
    'somoan time': pac + 'Midway',
    'chamorro standard time': pac + 'Guam',
    chst: pac + 'Guam',
    'papua new guinea time': pac + 'Bougainville',
    pgt: pac + 'Bougainville',
  };

  //add the official iana zonefile names, like 'canada/eastern'
  const iana = Xt().timezones;
  const formal = Object.keys(iana).reduce((h, k) => {
    h[k] = k;
    return h
  }, {});

  var timezones = { ...informal, ...formal };

  const isOffset = /^[-+]?[0-9]{1,2}h(rs)?$/i;
  const isNumber = /^[-+]?[0-9]{1,2}$/;
  const utcOffset = /^utc([-+]?[0-9]{1,2})$/i;
  const gmtOffset = /^gmt([-+]?[0-9]{1,2})$/i;

  const toIana = function (num) {
    num = Number(num);
    // the Etc/GMT zones cover utc-12 to utc+14
    if (num >= -12 && num <= 14) {
      num = num * -1; //the Etc/GMT names are opposite!
      num = (num > 0 ? '+' : '') + num; //add plus sign
      return 'Etc/GMT' + num
    }
    return null
  };

  const parseOffset = function (tz) {
    tz = tz.replace(/\s+/g, '');
    // '+5hrs'
    let m = tz.match(isOffset);
    if (m !== null) {
      return toIana(parseInt(m[0], 10))
    }
    // 'utc+5'
    m = tz.match(utcOffset);
    if (m !== null) {
      return toIana(m[1])
    }
    // 'gmt+9' - people mean utc+9 by this
    m = tz.match(gmtOffset);
    if (m !== null) {
      return toIana(m[1])
    }
    // '+5'
    m = tz.match(isNumber);
    if (m !== null) {
      return toIana(m[0])
    }
    return null
  };

  const parseTimezone = function (doc) {
    let m = doc.match('#Timezone+');
    if (!m.found) {
      return { result: null, m: doc.none() }
    }
    //remove prepositions
    m = m.not('(in|for|by|near|at)');
    // '3pm central time' can be over-tagged as one timezone
    m = m.not('#Time');
    if (!m.found) {
      return { result: null, m: doc.none() }
    }
    const str = m.text('reduced');

    // check our list of informal tz names
    if (Object.hasOwn(timezones, str)) {
      return { result: timezones[str], m }
    }
    // try the raw text first - 'utc-5' loses its minus-sign in reduced text
    const tz = parseOffset(m.text() || str) || parseOffset(str);
    if (tz) {
      return { result: tz, m }
    }

    // we couldn't resolve it - drop the timezone text, instead of failing the whole date
    return { result: null, m }
  };

  // pull-out 'thurs' from 'thurs next week'
  const parseWeekday = function (doc) {
    const day = doc.match('#WeekDay');
    if (day.found && !doc.has('^#WeekDay$')) {
      // handle relative-day logic elsewhere.
      if (doc.has('(this|next|last) (next|upcoming|coming|past)? #WeekDay')) {
        return { result: null, m: doc.none() }
      }
      return { result: day.text('reduced'), m: day }
    }
    return { result: null, m: doc.none() }
  };

  const cleanup = function (doc) {
    // strip a leading 'the', but keep 'the 17th'
    if (doc.has('^the !#Value')) {
      doc = doc.not('^the');
    }
    //
    doc = doc.not('#Preposition$');
    // a trailing 'now' is not a moment - 'a year from now'
    doc = doc.not('(#Conjunction|now)$');
    doc = doc.not('sharp');
    doc = doc.not('on the dot');
    // 'all day tomorrow' is just tomorrow
    doc = doc.not('all day');
    doc = doc.not('^(on|of|due)');
    // keep a bare 'next' or 'last' - the leftover of 'day after next'
    if (!doc.has('^(next|last)$') && !doc.has('^after (next|last)$')) {
      doc = doc.not('(next|last|this)$');
    }
    return doc
  };


  const tokenize = function (doc, context) {
    // parse 'two weeks after'
    let res = parseShift(doc);
    const shift = res.result;
    doc = doc.not(res.m);

    // parse 'nth week of june'
    res = getCounter(doc);
    const counter = res.result;
    doc = doc.not(res.m);

    // parse 'eastern time'
    res = parseTimezone(doc);
    const tz = res.result;
    doc = doc.not(res.m);

    // parse '2pm'
    res = parseTime(doc, context);
    const time = res.result;
    const invalid = res.invalid === true; // 'at 25:00'
    doc = doc.not(res.m);

    // parse 'tuesday'
    res = parseWeekday(doc);
    const weekDay = res.result;
    doc = doc.not(res.m);

    // parse 'start of x'
    res = parseSection(doc);
    const section = res.result;
    doc = doc.not(res.m);

    // parse 'next x'
    res = parseRelative(doc);
    const rel = res.result;
    doc = doc.not(res.m);

    // cleanup remaining doc object
    doc = cleanup(doc);
    return {
      shift,
      counter,
      tz,
      time,
      invalid,
      weekDay,
      section,
      rel,
      doc
    }
  };

  class Unit {
    constructor(input, unit, context, setTime) {
      this.unit = unit || 'day';
      this.setTime = setTime || false;
      context ||= {};
      let today = {};
      if (context.today) {
        today = {
          date: context.today.date(),
          month: context.today.month(),
          year: context.today.year(),
        };
      }
      if (input && input.month === 'sept') {
        input.month = 'sep';
      }
      // set it to the beginning of the given unit
      const d = Xt(input, context.timezone, { today: today, dmy: context.dmy });
      Object.defineProperty(this, 'd', {
        enumerable: false,
        writable: true,
        value: d,
      });
      Object.defineProperty(this, 'context', {
        enumerable: false,
        writable: true,
        value: context,
      });
    }
    // make a new one - keep the subclass, and exact state, without re-running the constructor
    clone() {
      const copy = Object.create(Object.getPrototypeOf(this));
      Object.assign(copy, this);
      Object.defineProperty(copy, 'd', { enumerable: false, writable: true, value: this.d });
      Object.defineProperty(copy, 'context', { enumerable: false, writable: true, value: this.context });
      return copy
    }
    log() {
      console.log('--');//eslint-disable-line
      this.d.log();
      console.log('\n');//eslint-disable-line
      return this
    }
    applyShift(obj = {}) {
      Object.keys(obj).forEach((unit) => {
        this.d = this.d.add(obj[unit], unit);
        if (unit === 'hour' || unit === 'minute' || unit === 'second') {
          this.setTime = true;
        }
      });
      return this
    }
    applyTime(str) {
      if (str) {
        // 'noon', 'midnight'
        if (Object.hasOwn(knownTimes, str)) {
          str = knownTimes[str];
        }
        const justHour = /^[0-9]{1,2}$/;
        if (justHour.test(str)) {
          this.d = this.d.hour(str);
        } else {
          this.d = this.d.time(str);
        }
        // wiggle the best am/pm
        const amPM = /[ap]m/.test(str);
        if (!amPM) {
          const tooEarly = this.d.time('6:00am');
          if (this.d.isBefore(tooEarly)) {
            this.d = this.d.ampm('pm');
          }
          const tooLate = this.d.time('10:00pm');
          if (this.d.isAfter(tooLate)) {
            this.d = this.d.ampm('am');
          }
        }
      } else {
        this.d = this.d.startOf('day'); //zero-out time
      }
      this.setTime = true;
      return this
    }
    applyWeekDay(day) {
      if (day) {
        const epoch = this.d.epoch;
        this.d = this.d.day(day);
        if (this.d.epoch < epoch) {
          this.d = this.d.add(1, 'week');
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
      this.d = this.d.startOf(this.unit);
      // do we have a custom day-start?
      if (this.context.dayStart) {
        this.d = this.d.time(this.context.dayStart);
      }
      return this
    }
    end() {
      // do we have a custom day-end?
      this.d = this.d.endOf(this.unit);
      if (this.context.dayEnd) {
        this.d = this.d.startOf('day');
        const dayEnd = this.d.time(this.context.dayEnd);
        if (dayEnd.isAfter(this.d)) {
          this.d = dayEnd;
          return this
        }
      }
      return this
    }
    middle() {
      const diff = this.d.diff(this.d.endOf(this.unit));
      const minutes = Math.round(diff.minutes / 2);
      this.d = this.d.add(minutes, 'minutes');
      return this
    }
    // move it to 3/4s through
    beforeEnd() {
      const diff = this.d.startOf(this.unit).diff(this.d.endOf(this.unit));
      const mins = Math.round(diff.minutes / 4);
      this.d = this.d.endOf(this.unit);
      this.d = this.d.minus(mins, 'minutes');
      if (this.context.dayStart) {
        this.d = this.d.time(this.context.dayStart);
      }
      return this
    }
    // the millescond before
    before() {
      this.d = this.d.minus(1, this.unit);
      this.d = this.d.endOf(this.unit);
      if (this.context.dayEnd) {
        this.d = this.d.time(this.context.dayEnd);
      }
      return this
    }
    // 'after 2019'
    after() {
      this.d = this.d.add(1, this.unit);
      this.d = this.d.startOf(this.unit);
      return this
    }
    // tricky: 'next june' 'next tuesday'
    next() {
      this.d = this.d.add(1, this.unit);
      this.d = this.d.startOf(this.unit);
      return this
    }
    // tricky: 'last june' 'last tuesday'
    last() {
      this.d = this.d.minus(1, this.unit);
      this.d = this.d.startOf(this.unit);
      return this
    }
  }

  class Day extends Unit {
    constructor(input, unit, context) {
      super(input, unit, context);
      this.unit = 'day';
      if (this.d.isValid()) {
        this.d = this.d.startOf('day');
      }
    }
    middle() {
      this.d = this.d.time('10am');
      return this
    }
    beforeEnd() {
      this.d = this.d.time('2pm');
      return this
    }
  }

  // like 'feb 2'
  class CalendarDate extends Day {
    constructor(input, unit, context) {
      super(input, unit, context);
      this.unit = 'day';
      // 'february 30th' - spacetime clamps it to the 28th, so reject it instead
      const want = parseInt(String(input?.date), 10);
      if (!Number.isNaN(want) && this.d.isValid() && want !== this.d.date()) {
        this.d = Xt('invalid', this.context.timezone);
      }
      if (this.d.isValid()) {
        this.d = this.d.startOf('day');
      }
    }
    next() {
      this.d = this.d.add(1, 'year');
      return this
    }
    last() {
      this.d = this.d.minus(1, 'year');
      return this
    }
  }

  class WeekDay extends Day {
    constructor(input, unit, context) {
      super(input, unit, context);
      this.unit = 'day';
      this.isWeekDay = true; //cool.
      // is the input just a weekday?
      if (typeof input === 'string') {
        this.d = Xt(context.today, context.timezone);
        this.d = this.d.day(input);
        // assume a wednesday in the future
        if (this.d.isBefore(context.today)) {
          this.d = this.d.add(7, 'days');
        }
      } else {
        this.d = input;
      }
      this.weekDay = this.d.dayName();
      if (this.d.isValid()) {
        this.d = this.d.startOf('day');
      }
    }
    // clone() {
    //   return new WeekDay(this.d, this.unit, this.context)
    // }
    next() {
      this.d = this.d.add(7, 'days');
      this.d = this.d.day(this.weekDay);
      return this
    }
    last() {
      this.d = this.d.minus(7, 'days');
      this.d = this.d.day(this.weekDay);
      return this
    }
    // the millescond before
    before() {
      this.d = this.d.minus(1, 'day');
      this.d = this.d.endOf('day');
      if (this.context.dayEnd) {
        this.d = this.d.time(this.context.dayEnd);
      }
      return this
    }
    applyRel(rel) {
      if (rel === 'next') {
        const tooFar = this.context.today.endOf('week').add(1, 'week');
        this.next();
        //  did we go too-far?
        if (this.d.isAfter(tooFar)) {
          this.last(); // go back
        }
        return this
      }
      // the closest-one backwards
      if (rel === 'this-past') {
        return this.last()
      }
      if (rel === 'last') {
        const start = this.context.today.startOf('week');
        this.last();
        // are we still in 'this week' though?
        if (this.d.isBefore(start) === false) {
          this.last(); // do it again
        }
        return this
      }
      return this
    }
  }

  // like 'haloween'
  class Holiday extends CalendarDate {
    constructor(input, unit, context) {
      super(input, unit, context);
      this.unit = 'day';
      if (this.d.isValid()) {
        this.d = this.d.startOf('day');
      }
    }
  }

  class Hour extends Unit {
    constructor(input, unit, context) {
      super(input, unit, context, true);
      this.unit = 'hour';
      if (this.d.isValid()) {
        this.d = this.d.startOf('hour');
      }
    }
  }
  class Minute extends Unit {
    constructor(input, unit, context) {
      super(input, unit, context, true);
      this.unit = 'minute';
      if (this.d.isValid()) {
        this.d = this.d.startOf('minute');
      }
    }
  }
  class Moment extends Unit {
    constructor(input, unit, context) {
      super(input, unit, context, true);
      this.unit = 'millisecond';
    }
  }

  // a specific month, like 'March'
  class AnyMonth extends Unit {
    constructor(input, unit, context) {
      super(input, unit, context);
      this.unit = 'month';
      // set to beginning
      if (this.d.isValid()) {
        this.d = this.d.startOf(this.unit);
      }
    }
  }

  // a specific month, like 'March'
  class Month extends Unit {
    constructor(input, unit, context) {
      super(input, unit, context);
      this.unit = 'month';
      // set to beginning
      if (this.d.isValid()) {
        this.d = this.d.startOf(this.unit);
      }
    }
    next() {
      this.d = this.d.add(1, 'year');
      this.d = this.d.startOf('month');
      return this
    }
    last() {
      this.d = this.d.minus(1, 'year');
      this.d = this.d.startOf('month');
      return this
    }
    middle() {
      const half = Math.floor(this.d.daysInMonth() / 2);
      this.d = this.d.add(half, 'days');
      this.d = this.d.startOf('day');
      return this
    }
  }

  class AnyQuarter extends Unit {
    constructor(input, unit, context) {
      super(input, unit, context);
      this.unit = 'quarter';
      // set to beginning
      if (this.d.isValid()) {
        this.d = this.d.startOf(this.unit);
      }
    }
  }

  class Quarter extends Unit {
    constructor(input, unit, context) {
      super(input, unit, context);
      this.unit = 'quarter';
      // set to beginning
      if (this.d.isValid()) {
        this.d = this.d.startOf(this.unit);
      }
    }
    next() {
      this.d = this.d.add(1, 'year');
      this.d = this.d.startOf(this.unit);
      return this
    }
    last() {
      this.d = this.d.minus(1, 'year');
      this.d = this.d.startOf(this.unit);
      return this
    }
  }
  class Season extends Unit {
    constructor(input, unit, context) {
      super(input, unit, context);
      this.unit = 'season';
      // set to beginning
      if (this.d.isValid()) {
        this.d = this.d.startOf(this.unit);
      }
    }
    // spacetime's endOf('season') stops a month early - a season is three months
    end() {
      const last = new Month(this.d.startOf(this.unit).add(2, 'months'), null, this.context);
      this.d = last.end().d; // respects a custom dayEnd
      return this
    }
    next() {
      this.d = this.d.add(1, 'year');
      this.d = this.d.startOf(this.unit);
      return this
    }
    last() {
      // this year's season, if it is already over, is the last one
      if (!this.d.endOf(this.unit).isBefore(this.context.today)) {
        this.d = this.d.minus(1, 'year');
      }
      this.d = this.d.startOf(this.unit);
      return this
    }
  }
  class Year extends Unit {
    constructor(input, unit, context) {
      super(input, unit, context);
      this.unit = 'year';
      if (this.d.isValid()) {
        this.d = this.d.startOf('year');
      }
    }
  }

  class Week extends Unit {
    constructor(input, unit, context) {
      super(input, unit, context);
      this.unit = 'week';
      if (this.d.isValid()) {
        this.d = this.d.startOf('week');
      }
    }
    middle() {
      this.d = this.d.add(2, 'days'); //wednesday
      return this
    }
    // 'middle of next week' runs wednesday through thursday
    beforeEnd() {
      this.d = this.d.day('thursday').endOf('day');
      return this
    }
  }

  //may need some work
  class WeekEnd extends Unit {
    constructor(input, unit, context) {
      super(input, unit, context);
      this.unit = 'week';
      if (this.d.isValid()) {
        this.d = this.d.day('saturday');
        this.d = this.d.startOf('day');
      }
    }
    start() {
      this.d = this.d.day('saturday').startOf('day');
      return this
    }
    end() {
      this.d = this.d.day('saturday').add(1, 'day').endOf('day');
      if (this.context.dayEnd) {
        this.d = this.d.time(this.context.dayEnd);
      }
      return this
    }
    next() {
      this.d = this.d.add(1, this.unit);
      this.d = this.d.startOf('day');
      return this
    }
    last() {
      this.d = this.d.minus(1, this.unit);
      this.d = this.d.startOf('day');
      return this
    }
  }

  // for 'week after next' - the base unit that 'next' refers to
  const afterNext = {
    day: Day,
    week: Week,
    weekend: WeekEnd,
    month: AnyMonth,
    year: Year,
  };

  const knownWord = {
    today: (context) => {
      return new Day(context.today, null, context)
    },
    yesterday: (context) => {
      return new Day(context.today.minus(1, 'day'), null, context)
    },
    tomorrow: (context) => {
      return new Day(context.today.plus(1, 'day'), null, context)
    },
    eom: (context) => {
      let d = context.today.endOf('month');
      d = d.startOf('day');
      return new Day(d, null, context)
    },
    // eod: (context) => {
    //   let d = context.today.endOf('day')
    //   d = d.startOf('hour').minus(4, 'hours') //rough
    //   return new Hour(d, null, context)
    // },
    eoy: (context) => {
      let d = context.today.endOf('year');
      d = d.startOf('day');
      return new Day(d, null, context)
    },
    now: (context) => {
      return new Moment(context.today, null, context) // should we set the current hour?
    },
  };
  knownWord.tommorrow = knownWord.tomorrow;
  knownWord.tmrw = knownWord.tomorrow;
  knownWord.anytime = knownWord.today;
  knownWord.sometime = knownWord.today;

  const today = function (doc, context, parts) {
    let unit = null;
    // is it empty?
    if (doc.found === false) {
      // do we have just a time?
      if (parts.time !== null) {
        unit = new Moment(context.today, null, context); // choose today
      }
      //do we just have a shift?
      if (parts.shift && Object.keys(parts.shift).length > 0) {
        if (parts.shift.hour || parts.shift.minute || parts.shift.second) {
          unit = new Moment(context.today, null, context); // choose now
        } else {
          unit = new Day(context.today, null, context); // choose today
        }
      }
    }
    // today, yesterday, tomorrow
    const str = doc.text('reduced');
    if (Object.hasOwn(knownWord, str) === true) {
      return knownWord[str](context)
    }
    // 'the saturday after next'
    if (str === 'after next' && parts.weekDay) {
      const wd = new WeekDay(parts.weekDay, null, context);
      parts.weekDay = null;
      return wd.next()
    }
    // day after next / week before last
    if ((str === 'next' || str === 'last') && parts.shift && Object.keys(parts.shift).length > 0) {
      const keys = Object.keys(parts.shift);
      // 'week after next' → start from next week, the shift then adds one more
      if (keys.length === 1 && Math.abs(parts.shift[keys[0]]) === 1 && Object.hasOwn(afterNext, keys[0])) {
        const Model = afterNext[keys[0]];
        const base = new Model(context.today, null, context);
        const period = str === 'next' ? base.next() : base.last();
        // apply the shift here, so the unit keeps its full week/month span
        period.applyShift(parts.shift);
        parts.shift = null;
        return period
      }
      return str === 'next' ? knownWord.tomorrow(context) : knownWord.yesterday(context)
    }
    return unit
  };

  var version$1 = '0.4.0';

  //yep,
  const jan$1 = 'january';
  const feb$1 = 'february';
  const mar$1 = 'march';
  const apr = 'april';
  const may$1 = 'may';
  const jun$1 = 'june';
  const jul = 'july';
  const aug = 'august';
  const sep$1 = 'september';
  const oct$1 = 'october';
  const nov$1 = 'november';
  const dec = 'december';

  var fixed = {
    'new years eve': [dec, 31],
    'new years': [jan$1, 1],
    'new years day': [jan$1, 1],
    'inauguration day': [jan$1, 20],
    'australia day': [jan$1, 26],
    'national freedom day': [feb$1, 1],
    'groundhog day': [feb$1, 2],
    'rosa parks day': [feb$1, 4],
    'valentines day': [feb$1, 14],
    'saint valentines day': [feb$1, 14],
    'st valentines day ': [feb$1, 14],
    'saint patricks day': [mar$1, 17],
    'st patricks day': [mar$1, 17],
    'april fools': [apr, 1],
    'april fools day': [apr, 1],
    'emancipation day': [apr, 16],
    'tax day': [apr, 15], //US
    'labour day': [may$1, 1],
    'cinco de mayo': [may$1, 5],
    'national nurses day': [may$1, 6],
    'harvey milk day': [may$1, 22],
    juneteenth: [jun$1, 19],
    'canada day': [jul, 1],
    'independence day': [jul, 4],
    'independents day': [jul, 4],
    'bastille day': [jul, 14],
    'purple heart day': [aug, 7],
    'womens equality day': [aug, 26],
    '16 de septiembre': [sep$1, 16],
    'dieciseis de septiembre': [sep$1, 16],
    'grito de dolores': [sep$1, 16],
    halloween: [oct$1, 31],
    'all hallows eve': [oct$1, 31],
    'day of the dead': [oct$1, 31], // Ranged holiday [nov, 2],
    'dia de muertos': [oct$1, 31], // Ranged holiday [nov, 2],
    'veterans day': [nov$1, 11],
    'st andrews day': [nov$1, 30],
    'saint andrews day': [nov$1, 30],
    'all saints day': [nov$1, 1],
    'all sts day': [nov$1, 1],
    'armistice day': [nov$1, 11],
    'remembrance day': [nov$1, 11],
    'christmas eve': [dec, 24],
    christmas: [dec, 25],
    xmas: [dec, 25],
    'boxing day': [dec, 26],
    'st stephens day': [dec, 26],
    'saint stephens day': [dec, 26],

    // Fixed religious and cultural holidays
    // Catholic + Christian
    epiphany: [jan$1, 6],
    'orthodox christmas day': [jan$1, 7],
    'orthodox new year': [jan$1, 14],
    'assumption of mary': [aug, 15],
    'all souls day': [nov$1, 2],
    'feast of the immaculate conception': [dec, 8],
    'feast of our lady of guadalupe': [dec, 12],

    // Kwanzaa
    kwanzaa: [dec, 26], // Ranged holiday [jan, 1],

    // Pagan / metal 🤘
    imbolc: [feb$1, 2],
    beltaine: [may$1, 1],
    lughnassadh: [aug, 1],
    samhain: [oct$1, 31]
  };

  // holidays that are the same date every year
  const fixedDates = function (str, normal, year, tz) {
    if (fixed.hasOwnProperty(str) || fixed.hasOwnProperty(normal)) {
      const arr = fixed[str] || fixed[normal] || [];
      let s = Xt.now(tz);
      s = s.year(year);
      s = s.startOf('year');
      s = s.month(arr[0]);
      s = s.date(arr[1]);
      if (s.isValid()) {
        return s
      }
    }
    return null
  };

  //these are holidays on the 'nth weekday of month'
  const jan = 'january';
  const feb = 'february';
  const mar = 'march';
  // const apr = 'april'
  const may = 'may';
  const jun = 'june';
  // const jul = 'july'
  // const aug = 'august'
  const sep = 'september';
  const oct = 'october';
  const nov = 'november';
  // const dec = 'december'

  const mon = 'monday';
  // const tues = 'tuesday'
  // const wed = 'wednesday'
  const thurs = 'thursday';
  // const sat = 'saturday'
  const sun = 'sunday';

  const holidays$1 = {
    'martin luther king day': [3, mon, jan], //[third monday in january],
    'presidents day': [3, mon, feb], //[third monday in february],

    'commonwealth day': [2, mon, mar], //[second monday in march],
    'mothers day': [2, sun, may], //[second Sunday in May],
    'fathers day': [3, sun, jun], //[third Sunday in June],
    'labor day': [1, mon, sep], //[first monday in september],
    'columbus day': [2, mon, oct], //[second monday in october],
    'canadian thanksgiving': [2, mon, oct], //[second monday in october],
    thanksgiving: [4, thurs, nov], // [fourth Thursday in November],
    'black friday': { after: 'thanksgiving', days: 1 },
    'cyber monday': { after: 'thanksgiving', days: 4 },
    'memorial day': [-1, mon, may], // last Monday in May
    'victoria day': { weekday: mon, before: [may, 25] },

    // 'us election': [nov], // [Tuesday following the first Monday in November],
    // 'advent': [] // fourth Sunday before Christmas
  };

  // add aliases
  holidays$1['turday day'] = holidays$1.thanksgiving;
  holidays$1['indigenous peoples day'] = holidays$1['columbus day'];
  holidays$1['mlk day'] = holidays$1['martin luther king day'];

  const calendarDates = (str, normal, year, tz, lookup) => {
    const rule = holidays$1[str] ?? holidays$1[normal];
    if (!rule) {
      return null
    }
    if (rule.after) {
      const base = lookup(rule.after, year, tz);
      return base ? base.add(rule.days, 'day') : null
    }
    const start = Xt.now(tz).year(year).startOf('year');
    if (rule.before) {
      const anchor = start.month(rule.before[0]).date(rule.before[1]);
      let result = anchor.day(rule.weekday);
      if (result.epoch >= anchor.epoch) {
        result = result.subtract(1, 'week');
      }
      return result
    }
    const [nth, weekday, month] = rule;
    let anchor = start.month(month).startOf('month');
    if (nth < 0) {
      anchor = anchor.endOf('month').startOf('day');
      let result = anchor.day(weekday);
      if (result.epoch > anchor.epoch) {
        result = result.subtract(1, 'week');
      }
      return result.add(nth + 1, 'week')
    }
    let result = anchor.day(weekday);
    if (result.epoch < anchor.epoch) {
      result = result.add(1, 'week');
    }
    return result.add(nth - 1, 'week')
  };

  // https://www.timeanddate.com/calendar/determining-easter-date.html

  const dates$2 = {
    easter: 0,
    'ash wednesday': -46, // (46 days before easter)
    'palm sunday': -7, // (1 week before easter)
    'maundy thursday': -3, // (3 days before easter)
    'good friday': -2, // (2 days before easter)
    'holy saturday': -1, // (1 days before easter)
    'easter saturday': -1, // (1 day before easter)
    'easter monday': 1, // (1 day after easter)
    'ascension day': 39, // (39 days after easter)
    'whit sunday': 49, // / pentecost (49 days after easter)
    'whit monday': 50, // (50 days after easter)
    'trinity sunday': 56, // (56 days after easter)
    'corpus christi': 60, // (60 days after easter)

    'mardi gras': -47 //(47 days before easter)
  };
  dates$2['easter sunday'] = dates$2.easter;
  dates$2.pentecost = dates$2['whit sunday'];
  dates$2.whitsun = dates$2['whit sunday'];

  // by John Dyer
  // based on the algorithm by Oudin (1940) from http://www.tondering.dk/claus/cal/easter.php
  const calcEaster = function (year) {
    const f = Math.floor;
    // Golden Number - 1
    const G = year % 19;
    const C = f(year / 100);
    // related to Epact
    const H = (C - f(C / 4) - f((8 * C + 13) / 25) + 19 * G + 15) % 30;
    // number of days from 21 March to the Paschal full moon
    const I = H - f(H / 28) * (1 - f(29 / (H + 1)) * f((21 - G) / 11));
    // weekday for the Paschal full moon
    const J = (year + f(year / 4) + I + 2 - C + f(C / 4)) % 7;
    // number of days from 21 March to the Sunday on or before the Paschal full moon
    const L = I - J;
    const month = 3 + f((L + 40) / 44);
    const date = L + 28 - 31 * f(month / 4);
    const monthName = month === 4 ? 'April' : 'March';
    return monthName + ' ' + date
  };

  //calculate any holidays based on easter
  const easterDates = function (str, normal, year, tz) {
    if (dates$2.hasOwnProperty(str) || dates$2.hasOwnProperty(normal)) {
      const days = dates$2[str] ?? dates$2[normal];

      const date = calcEaster(year);
      if (!date) {
        return null //no easter for this year
      }
      let e = Xt(date, tz);
      e = e.year(year);

      const s = e.add(days, 'day');
      if (s.isValid()) {
        return s
      }
    }
    return null
  };

  // USNO UT event times, 2000–2100; minutes from March/June/September/December 1.
  // Source: https://aa.usno.navy.mil/api/seasons; regenerate with scripts/update-seasons.js.
  const seasons$1 = [
    [27815, 28908, 31288, 29617],
    [28171, 29258, 31624, 29962],
    [28516, 29604, 31975, 30314],
    [28860, 29950, 32327, 30664],
    [27769, 28857, 31230, 29562],
    [28113, 29206, 31583, 29915],
    [28466, 29546, 31923, 30262],
    [28807, 29886, 32271, 30608],
    [27708, 28799, 31184, 29524],
    [28064, 29145, 31519, 29867],
    [28412, 29488, 31869, 30218],
    [28761, 29836, 32225, 30570],
    [27674, 28749, 31129, 29472],
    [28022, 29104, 31484, 29831],
    [28377, 29451, 31829, 30183],
    [28725, 29798, 32180, 30528],
    [27630, 28714, 31101, 29444],
    [27989, 29064, 31442, 29788],
    [28335, 29407, 31794, 30143],
    [28678, 29754, 32150, 30499],
    [27590, 28664, 31051, 29402],
    [27937, 29012, 31401, 29759],
    [28293, 29354, 31744, 30108],
    [28644, 29698, 32090, 30447],
    [27546, 28611, 31004, 29360],
    [27901, 28962, 31339, 29703],
    [28246, 29304, 31685, 30050],
    [28585, 29651, 32042, 30402],
    [27497, 28562, 30945, 29299],
    [27842, 28908, 31298, 29654],
    [28192, 29251, 31647, 30009],
    [28541, 29597, 31995, 30355],
    [27442, 28509, 30911, 29276],
    [27802, 28861, 31251, 29626],
    [28157, 29204, 31599, 29974],
    [28502, 29553, 31959, 30331],
    [27423, 28472, 30863, 29233],
    [27770, 28822, 31213, 29587],
    [28120, 29169, 31562, 29942],
    [28472, 29517, 31909, 30280],
    [27371, 28426, 30825, 29193],
    [27727, 28776, 31166, 29538],
    [28073, 29116, 31511, 29884],
    [28407, 29458, 31867, 30241],
    [27320, 28371, 30768, 29143],
    [27667, 28714, 31113, 29495],
    [28018, 29054, 31461, 29848],
    [28372, 29403, 31808, 30187],
    [27274, 28314, 30720, 29102],
    [27628, 28667, 31062, 29452],
    [27979, 29013, 31408, 29798],
    [28319, 29358, 31767, 30154],
    [27236, 28276, 30675, 29057],
    [27587, 28624, 31026, 29410],
    [27934, 28967, 31379, 29770],
    [28288, 29320, 31729, 30115],
    [27191, 28228, 30639, 29032],
    [27548, 28579, 30983, 29383],
    [27905, 28924, 31328, 29725],
    [28244, 29267, 31683, 30078],
    [27158, 28186, 30588, 28981],
    [27506, 28532, 30931, 29329],
    [27847, 28871, 31280, 29683],
    [28199, 29222, 31628, 30021],
    [27099, 28126, 30537, 28929],
    [27448, 28473, 30883, 29281],
    [27800, 28817, 31227, 29626],
    [28134, 29156, 31580, 29983],
    [27049, 28074, 30487, 28893],
    [27405, 28421, 30832, 29242],
    [27755, 28763, 31185, 29600],
    [28115, 29121, 31538, 29944],
    [27021, 28034, 30448, 28856],
    [27374, 28387, 30796, 29211],
    [27729, 28739, 31144, 29556],
    [28067, 29081, 31499, 29907],
    [26979, 27997, 30411, 28814],
    [27331, 28344, 30756, 29161],
    [27671, 28678, 31105, 29518],
    [28021, 29030, 31454, 29864],
    [26925, 27935, 30357, 28773],
    [27275, 28277, 30698, 29123],
    [27631, 28624, 31044, 29465],
    [27971, 28964, 31392, 29814],
    [26880, 27881, 30300, 28722],
    [27234, 28233, 30644, 29069],
    [27576, 28570, 30993, 29423],
    [27929, 28927, 31349, 29769],
    [26838, 27837, 30259, 28677],
    [27187, 28184, 30608, 29033],
    [27543, 28537, 30960, 29384],
    [27883, 28880, 31312, 29739],
    [26795, 27796, 30223, 28653],
    [27156, 28148, 30570, 29002],
    [27503, 28483, 30918, 29354],
    [27856, 28840, 31272, 29702],
    [26764, 27752, 30176, 28607],
    [27109, 28094, 30517, 28959],
    [27462, 28444, 30865, 29302],
    [27799, 28783, 31212, 29645],
    [28145, 29133, 31562, 29992]
  ];

  const names = ['spring', 'summer', 'fall', 'winter'];
  const seasons$2 = (year) => {
    if (!Number.isInteger(year) || year < 2000 || year > 2100) {
      return null
    }
    const events = {};
    for (let index = 0; index < names.length; index += 1) {
      events[names[index]] = Date.UTC(year, index * 3 + 2, 1) + seasons$1[year - 2000][index] * 60000;
    }
    return events
  };

  // these are properly calculated in ./lib/seasons
  const dates$1 = {
    'spring equinox': 'spring',
    'summer solstice': 'summer',
    'fall equinox': 'fall',
    'winter solstice': 'winter'
  };

  // aliases
  dates$1['march equinox'] = dates$1['spring equinox'];
  dates$1['vernal equinox'] = dates$1['spring equinox'];
  dates$1['ostara'] = dates$1['spring equinox'];

  dates$1['summer solistice'] = dates$1['summer solstice'];
  dates$1['june solstice'] = dates$1['summer solstice'];
  dates$1['litha'] = dates$1['summer solstice'];

  dates$1['autumn equinox'] = dates$1['fall equinox'];
  dates$1['autumnal equinox'] = dates$1['fall equinox'];
  dates$1['september equinox'] = dates$1['fall equinox'];
  dates$1['sept equinox'] = dates$1['fall equinox'];
  dates$1['mabon'] = dates$1['fall equinox'];

  dates$1['december solstice'] = dates$1['winter solstice'];
  dates$1['dec solstice'] = dates$1['winter solstice'];
  dates$1['yule'] = dates$1['winter solstice'];

  const astroDates = (str, normal, year, tz) => {
    const name = Object.hasOwn(dates$1, str) ? str : normal;
    if (!Object.hasOwn(dates$1, name)) {
      return null
    }
    const events = seasons$2(year);
    if (!events) {
      return null
    }
    // Convert the event instant before selecting its local calendar date.
    return Xt(events[dates$1[name]], tz).startOf('day')
  };

  // Islamic month (1-based) and day, using the tabular civil calendar.
  const dates$3 = {
    'isra and miraj': [7, 27],
    'lailat al-qadr': [9, 27],
    'eid al-fitr': [10, 1],
    'id al-Fitr': [10, 1],
    'eid ul-Fitr': [10, 1],
    ramadan: [9, 1],
    'eid al-adha': [12, 10],
    muharram: [1, 1],
    'prophets birthday': [3, 12]
  };

  // Tabular Islamic civil calendar: Friday epoch, 30-year leap-year cycle.
  // Dates are daytime civil dates, not the preceding sunset or local sightings.
  const epoch = 1948439.5;
  const unixEpoch = 2440587.5;
  const dayMs = 86400000;

  const toJulianDay = (year, month, day) => {
    return epoch - 1 + day + Math.ceil(29.5 * (month - 1)) +
      (year - 1) * 354 + Math.floor((3 + 11 * year) / 30)
  };

  const occurrences = (year, month, day) => {
    if (!Number.isInteger(year) || year < 622 || year > 9999) {
      return []
    }
    const january = Date.UTC(year, 0, 1) / dayMs + unixEpoch;
    const islamicYear = Math.floor((30 * (january - epoch) + 10646) / 10631);
    const dates = [];
    for (let candidate = Math.max(1, islamicYear); candidate <= islamicYear + 2; candidate += 1) {
      const date = new Date((toJulianDay(candidate, month, day) - unixEpoch) * dayMs);
      if (date.getUTCFullYear() === year) {
        dates.push([year, date.getUTCMonth(), date.getUTCDate()]);
      }
    }
    return dates
  };

  const lunarOccurrences = (name, year, tz) => {
    if (!Object.hasOwn(dates$3, name)) {
      return []
    }
    const [month, day] = dates$3[name];
    return occurrences(year, month, day).map((date) => Xt(date, tz).startOf('day'))
  };

  // The singular lookup returns the first occurrence in the Gregorian year.
  const lunarDates = (str, normal, year, tz) => {
    const name = Object.hasOwn(dates$3, str) ? str : normal;
    return lunarOccurrences(name, year, tz)[0] ?? null
  };

  // Explicit aliases keep unrelated holidays on the same date distinct.
  const aliases = {
    'new years': 'new years day',
    'saint valentines day': 'valentines day',
    'st valentines day': 'valentines day',
    'st patricks day': 'saint patricks day',
    'april fools': 'april fools day',
    'independents day': 'independence day',
    '16 de septiembre': 'grito de dolores',
    'dieciseis de septiembre': 'grito de dolores',
    'all hallows eve': 'halloween',
    'dia de muertos': 'day of the dead',
    'st andrews day': 'saint andrews day',
    'all sts day': 'all saints day',
    'rememberance day': 'remembrance day',
    xmas: 'christmas',
    'st stephens day': 'saint stephens day',
    'turday day': 'thanksgiving',
    'turkey day': 'thanksgiving',
    'mlk day': 'martin luther king day',
    'easter sunday': 'easter',
    'easter saturday': 'holy saturday',
    pentecost: 'whit sunday',
    whitsun: 'whit sunday',
    'march equinox': 'spring equinox',
    'vernal equinox': 'spring equinox',
    ostara: 'spring equinox',
    'summer solistice': 'summer solstice',
    'june solstice': 'summer solstice',
    litha: 'summer solstice',
    'autumn equinox': 'fall equinox',
    'autumnal equinox': 'fall equinox',
    'september equinox': 'fall equinox',
    'sept equinox': 'fall equinox',
    mabon: 'fall equinox',
    'december solstice': 'winter solstice',
    'dec solstice': 'winter solstice',
    yule: 'winter solstice',
    'id al-fitr': 'eid al-fitr',
    'eid ul-fitr': 'eid al-fitr'
  };

  const normalize$2 = (name) => String(name ?? '').trim().toLowerCase().replace(/['’]/g, '').replace(/\s+/g, ' ').replace(/^the /, '');
  const catalog = {};
  Object.keys({ ...fixed, ...holidays$1, ...dates$2, ...dates$1, ...dates$3 }).forEach((key) => {
    const normalized = normalize$2(key);
    const name = aliases[normalized] ?? normalized;
    if (!Object.hasOwn(catalog, name)) {
      catalog[name] = { name, aliases: [] };
    }
  });
  Object.entries(aliases).forEach(([alias, name]) => {
    if (Object.hasOwn(catalog, name)) {
      catalog[name].aliases.push(alias);
    }
  });

  const resolveName = (input) => {
    const name = normalize$2(input);
    const candidates = [name, name.replace(/ day$/, '')];
    for (let i = 0; i < candidates.length; i += 1) {
      const candidate = aliases[candidates[i]] ?? candidates[i];
      if (Object.hasOwn(catalog, candidate)) {
        return candidate
      }
    }
    return null
  };

  const resolvers = [fixedDates, calendarDates, easterDates, astroDates, lunarDates];
  const lookup = (input, year, tz) => {
    const name = resolveName(input);
    if (!name) {
      return null
    }
    year = year ?? Xt.now(tz).year();
    for (let i = 0; i < resolvers.length; i += 1) {
      const date = resolvers[i](name, name, year, tz, lookup);
      if (date !== null) {
        return date
      }
    }
    return null
  };

  const list = (options = {}) => {
    return Object.keys(catalog).sort().map((name) => {
      const entry = { name, aliases: [...catalog[name].aliases].sort() };
      if (options.year !== undefined) {
        entry.date = lookup(name, options.year, options.timezone);
      }
      return entry
    })
  };

  const next = (name, options = {}) => {
    name = resolveName(name);
    if (!name) {
      return null
    }
    const from = options.from ?? Date.now();
    const timezone = options.timezone ?? from?.tz;
    const input = from?.epoch ?? from;
    const reference = Xt(input, timezone).startOf('day');
    if (!reference.isValid()) {
      return null
    }
    // Holidays are calendar dates: today counts even after midnight.
    for (let year = reference.year(); year <= reference.year() + 1; year += 1) {
      let candidates = lunarOccurrences(name, year, reference.tz);
      if (candidates.length === 0) {
        candidates = [lookup(name, year, reference.tz)];
      }
      for (const result of candidates) {
        if (result && result.epoch >= reference.epoch) {
          return result
        }
      }
    }
    return null
  };

  lookup.version = version$1;
  lookup.list = list;
  lookup.next = next;

  const parseHoliday = function (doc, context) {
    let unit = null;
    const m = doc.match('[<holiday>#Holiday+] [<year>#Year?]');
    if (!m.found) {
      return null
    }
    let year = context.today.year();
    let hasYear = m.groups('year').found;
    if (hasYear) {
      year = Number(m.groups('year').text('reduced')) || year;
    } else if (relativeYear(doc, context)) {
      year = relativeYear(doc, context);
      hasYear = true;
    }
    // "new year's eve" is listed as 'new years eve'
    const str = m.groups('holiday').text('reduced').replace(/'s\b/g, 's');
    let s = lookup(str, year, context.timezone);
    if (s !== null) {
      // no explicit year given - assume the holiday is in the future
      if (!hasYear && s.isBefore(context.today.startOf('day'))) {
        s = lookup(str, year + 1, context.timezone);
      }
      unit = new Holiday(s, null, context);
    }
    return unit
  };

  const mapping$1 = {
    day: Day,
    hour: Hour,
    evening: Hour,
    second: Moment,
    millisecond: Moment,
    instant: Moment,
    minute: Minute,
    week: Week,
    weekend: WeekEnd,
    month: AnyMonth,
    quarter: AnyQuarter,
    year: Year,
    season: Season,
    // set aliases
    yr: Year,
    qtr: AnyQuarter,
    wk: Week,
    sec: Moment,
    hr: Hour,
  };

  const matchStr = `^(${Object.keys(mapping$1).join('|')})$`;

  // when a unit of time is spoken of as 'this month' - instead of 'february'
  const nextLast = function (doc, context) {
    //this month, last quarter, next year
    let m = doc.match(matchStr);
    if (m.found === true) {
      const str = m.text('reduced');
      if (Object.hasOwn(mapping$1, str)) {
        const Model = mapping$1[str];
        const unit = new Model(null, str, context);
        return unit
      }
    }
    //'next friday, last thursday'
    m = doc.match('^#WeekDay$');
    if (m.found === true) {
      const str = m.text('reduced');
      const unit = new WeekDay(str, null, context);
      return unit
    }

    // tuesday next week
    // m = doc.match('^#WeekDay (this|next)')
    // if (m.found === true) {
    //   let str = m.text('reduced')
    //   let unit = new WeekDay(str, null, context)
    //   return unit
    // }
    return null
  };

  const fmtToday = function (context) {
    return {
      date: context.today.date(),
      month: context.today.month(),
      year: context.today.year(),
    }
  };

  // "'69" becomes 1969
  const fixYear$1 = function (str) {
    const num = Number(str);
    if (num && num < 100) {
      return num > 31 ? 1900 + num : 2000 + num
    }
    return num || null
  };

  const parseYearly = function (doc, context) {
    // support 'summer 2002', 'summer of 69'
    let m = doc.match('[<season>(spring|summer|winter|fall|autumn)] of? [<year>(#Year|#Cardinal)?]');
    if (m.found) {
      const str = m.groups('season').text('reduced');
      let s = Xt(str, context.timezone, { today: fmtToday(context) });
      const yr = m.groups('year');
      if (yr.found) {
        const num = fixYear$1(yr.text('reduced'));
        if (num) {
          s = s.year(num);
        }
      } else if (relativeYear(doc, context)) {
        s = s.year(relativeYear(doc, context));
      }
      const unit = new Season(s, null, context);
      if (unit.d.isValid() === true) {
        return unit
      }
    }

    // support 'q4 2020'
    m = doc.match('[<q>#FinancialQuarter] [<year>#Year?]');
    if (m.found) {
      const str = m.groups('q').text('reduced');
      let s = Xt(str, context.timezone, { today: fmtToday(context) });
      if (m.groups('year').found) {
        const year = Number(m.groups('year').text()) || context.today.year();
        s = s.year(year);
      } else if (relativeYear(doc, context)) {
        s = s.year(relativeYear(doc, context));
      }
      const unit = new Quarter(s, null, context);
      if (unit.d.isValid() === true) {
        return unit
      }
    }
    // support '4th quarter 2020'
    m = doc.match('[<q>#Value] quarter (of|in)? [<year>#Year?]');
    if (m.found) {
      const q = m.groups('q').text('reduced');
      let s = Xt(`q${q}`, context.timezone, { today: fmtToday(context) });
      if (m.groups('year').found) {
        const year = Number(m.groups('year').text()) || context.today.year();
        s = s.year(year);
      } else if (relativeYear(doc, context)) {
        s = s.year(relativeYear(doc, context));
      }
      const unit = new Quarter(s, null, context);
      if (unit.d.isValid() === true) {
        return unit
      }
    }
    // support '2020'
    m = doc.match('^#Year$');
    if (m.found) {
      const str = doc.text('reduced');
      let s = Xt(null, context.timezone, { today: fmtToday(context) });
      s = s.year(str);
      const unit = new Year(s, null, context);
      if (unit.d.isValid() === true) {
        return unit
      }
    }

    return null
  };

  // "'98" becomes 1998
  const fixYear = function (str) {
    const num = Number(str);
    if (num && num < 100) {
      return num > 31 ? 1900 + num : 2000 + num
    }
    return str
  };

  // parse things like 'june 5th 2019'
  // most of this is done in spacetime
  const parseExplicit = function (doc, context) {
    const impliedYear = context.today.year();
    // 'fifth of june 1992'
    // 'june the fifth 1992'
    let m = doc.match('[<date>#Value] of? [<month>#Month] [<year>#Year]');
    if (!m.found) {
      m = doc.match('[<month>#Month] the? [<date>#Value] [<year>#Year]');
    }
    if (m.found) {
      const obj = {
        month: m.groups('month').text('reduced'),
        date: m.groups('date').text('reduced'),
        year: fixYear(m.groups('year').text()) || impliedYear,
      };
      const unit = new CalendarDate(obj, null, context);
      if (unit.d.isValid() === true) {
        return unit
      }
      return null // 'february 30th 2026' is not a date
    }

    // 'march 1992'
    m = doc.match('[<month>#Month] of? [<year>#Year]');
    if (m.found) {
      const obj = {
        month: m.groups('month').text('reduced'),
        year: fixYear(m.groups('year').text('reduced')) || impliedYear,
      };
      const unit = new Month(obj, null, context);
      if (unit.d.isValid() === true) {
        return unit
      }
    }

    // 'march 5th next year'
    m = doc.match('[<month>#Month] [<date>#Value+]? of? the? [<rel>(this|next|last|current)] year');
    if (m.found) {
      const rel = m.groups('rel').text('reduced');
      let year = impliedYear;
      if (rel === 'next') {
        year += 1;
      } else if (rel === 'last') {
        year -= 1;
      }
      const obj = {
        month: m.groups('month').text('reduced'),
        date: m.groups('date').numbers(0).get()[0],
        year,
      };
      if (obj.date === undefined) {
        obj.date = 1;
        const unit = new Month(obj, null, context);
        if (unit.d.isValid() === true) {
          return unit
        }
      }
      const unit = new CalendarDate(obj, null, context);
      if (unit.d.isValid() === true) {
        return unit
      }
    }

    // '5th of next month'
    m = doc.match('^the? [<date>#Value+]? of? [<rel>(this|next|last|current)] month');
    if (m.found) {
      let month = context.today.month();
      let year = context.today.year();
      const rel = m.groups('rel').text('reduced');
      if (rel === 'next') {
        month += 1;
        if (month > 11) {
          month = 0;
          year += 1;
        }
      } else if (rel === 'last') {
        month -= 1;
        if (month < 0) {
          month = 11;
          year -= 1;
        }
      }
      const obj = {
        month,
        year,
        date: m.groups('date').numbers(0).get()[0],
      };
      const unit = new CalendarDate(obj, null, context);
      if (unit.d.isValid() === true) {
        return unit
      }
    }

    //no-years
    // 'fifth of june'
    m = doc.match('[<date>#Value] of? [<month>#Month]');
    // 'june the fifth'
    if (!m.found) {
      m = doc.match('[<month>#Month] the? [<date>#Value]');
    }
    if (m.found) {
      const obj = {
        month: m.groups('month').text('reduced'),
        date: m.groups('date').text('reduced'),
        year: context.today.year(),
      };
      let unit = new CalendarDate(obj, null, context);
      // assume 'feb' in the future
      if (unit.d.month() < context.today.month()) {
        obj.year += 1;
        unit = new CalendarDate(obj, null, context);
      }
      // 'february 29' - the next leap year, within reason
      for (let i = 0; i < 4 && unit.d.isValid() === false; i += 1) {
        obj.year += 1;
        unit = new CalendarDate(obj, null, context);
      }
      if (unit.d.isValid() === true) {
        return unit
      }
      return null // 'february 30th' is not a date
    }

    // support 'december'
    if (doc.has('#Month')) {
      const obj = {
        month: doc.match('#Month').text('reduced'),
        date: 1, //assume 1st
        year: context.today.year(),
      };
      let unit = new Month(obj, null, context);
      // assume 'february' is always in the future
      if (unit.d.month() < context.today.month()) {
        obj.year += 1;
        unit = new Month(obj, null, context);
      }
      if (unit.d.isValid() === true) {
        return unit
      }
    }

    // support 'thursday 21st'
    m = doc.match('#WeekDay [<date>#Value]');
    if (m.found) {
      const obj = {
        month: context.today.month(),
        date: m.groups('date').text('reduced'),
        year: context.today.year(),
      };
      const unit = new CalendarDate(obj, null, context);
      if (unit.d.isValid() === true) {
        return unit
      }
      return null
    }
    // support date-only 'the 21st'
    m = doc.match('the [<date>#Value]');
    if (m.found) {
      const obj = {
        month: context.today.month(),
        date: m.groups('date').text('reduced'),
        year: context.today.year(),
      };
      const unit = new CalendarDate(obj, null, context);
      if (unit.d.isValid() === true) {
        // assume it's forward
        if (unit.d.isBefore(context.today)) {
          unit.d = unit.d.add(1, 'month');
        }
        return unit
      }
      return null
    }
    // parse ISO as a Moment
    m = doc.match('/[0-9]{4}-[0-9]{2}-[0-9]{2}t[0-9]{2}:/');
    if (m.found) {
      const str = doc.text('reduced');
      const unit = new Moment(str, null, context);
      if (unit.d.isValid() === true) {
        // spacetime moves it to our timezone - keep the offset it was written in
        const off = str.match(/(z|[+-][0-9]{2}:[0-9]{2})$/);
        if (off) {
          unit.d = unit.d.goto(off[1] === 'z' ? 'UTC' : off[1]);
        }
        return unit
      }
    }
    const str = doc.text('reduced');
    if (!str) {
      return new Moment(context.today, null, context)
    }
    // '2026-13-10', '2026-02-30' - spacetime would swap or clamp these
    const iso = str.match(/^([0-9]{4})-([0-9]{1,2})-([0-9]{1,2})$/);
    if (iso) {
      const [year, month, date] = iso.slice(1).map(Number);
      const days = Xt({ year, month: month - 1, date: 1 }, context.timezone).daysInMonth();
      if (month < 1 || month > 12 || date < 1 || date > days) {
        return null
      }
    }
    // punt it to spacetime, for the heavy-lifting
    const unit = new Day(str, null, context);
    // console.log(str, unit, context.today.year())
    // did we find a date?
    if (unit.d.isValid() === false) {
      return null
    }
    return unit
  };

  const parse$3 = function (doc, context, parts) {
    let unit = null;
    //'in two days'
    unit ||= today(doc, context, parts);
    // 'this haloween'
    unit ||= parseHoliday(doc, context);
    // 'this month'
    unit ||= nextLast(doc, context);
    // 'q2 2002'
    unit ||= parseYearly(doc, context);
    // 'this june 2nd'
    unit ||= parseExplicit(doc, context);

    return unit
  };

  const units$1 = {
    day: Day,
    week: Week,
    weekend: WeekEnd,
    month: Month,
    quarter: Quarter,
    season: Season,
    hour: Hour,
    minute: Minute,
  };

  // the first saturday on-or-after this date
  const firstSaturday = function (d) {
    const start = d;
    let sat = d.day('saturday');
    if (sat.isBefore(start)) {
      sat = sat.add(1, 'week');
    }
    return sat
  };

  // '2nd monday of june'
  const nthWeekDay = function (unit, counter) {
    const startD = unit.d.startOf(unit.unit);
    let d = null;
    if (counter.dir === 'last') {
      const endD = unit.d.endOf(unit.unit);
      d = endD.day(counter.day);
      if (d.isAfter(endD)) {
        d = d.minus(1, 'week');
      }
    } else {
      // the first such weekday, in the period
      d = startD.day(counter.day);
      if (d.isBefore(startD)) {
        d = d.add(1, 'week');
      }
      d = d.add(counter.num || 0, 'weeks');
    }
    d = d.startOf('day');
    // 'the fifth monday of february' may not exist
    if (d.isAfter(unit.d.endOf(unit.unit))) {
      return null
    }
    const u = new WeekDay(d, null, unit.context);
    if (u.d.isValid() === true) {
      return u
    }
    return unit //fallback
  };

  const applyCounter = function (unit, counter = {}) {
    if (counter.unit === 'weekday' && counter.day) {
      return nthWeekDay(unit, counter)
    }
    const Unit = units$1[counter.unit];
    if (!Unit) {
      return unit
    }
    let d = unit.d;
    // support 'first' or 0th
    if (counter.dir === 'first' || counter.num === 0) {
      d = unit.start().d;
      if (counter.unit === 'weekend') {
        d = firstSaturday(d);
      } else {
        d = d.startOf(counter.unit);
      }
    } else if (counter.dir === 'last') {
      d = d.endOf(unit.unit);
      if (counter.unit === 'weekend') {
        d = d.day('saturday', false);
      } else {
        d = d.startOf(counter.unit);
      }
    } else if (counter.num) {
      if (counter.unit === 'weekend') {
        // nth weekend - count saturdays
        d = firstSaturday(d.startOf(unit.unit)).add(counter.num, 'weeks');
      } else {
        // support 'nth week', eg.
        d = d.add(counter.num, counter.unit);
      }
    }
    const u = new Unit(d, null, unit.context);
    if (u.d.isValid() === true) {
      return u
    }
    return unit //fallback
  };

  // apply all parsed {parts} to our unit date
  const transform = function (unit, context, parts) {

    if (!unit && parts.weekDay) {
      unit = new WeekDay(parts.weekDay, null, context);
      parts.weekDay = null;
    }

    // just don't bother
    if (!unit) {
      return null
    }
    // 2 days after..
    if (parts.shift) {
      const shift = parts.shift;
      unit.applyShift(shift);
      // allow shift to change our unit size
      if (shift.hour || shift.minute || shift.second) {
        unit = new Moment(unit.d, null, unit.context);
      } else if (shift.week || shift.day || shift.month) {
        unit = new Day(unit.d, null, unit.context);
      }
    }
    // wednesday next week
    if (parts.weekDay && unit.unit !== 'day') {
      unit.applyWeekDay(parts.weekDay);
      unit = new WeekDay(unit.d, null, unit.context);
    }
    // this/next/last
    if (parts.rel) {
      unit.applyRel(parts.rel);
    }
    // end of
    if (parts.section) {
      unit.applySection(parts.section);
    }
    // at 5:40pm
    if (parts.time) {
      unit.applyTime(parts.time);
      // unit = new Minute(unit.d, null, unit.context)
    }
    // apply counter
    if (parts.counter && parts.counter.unit) {
      unit = applyCounter(unit, parts.counter); // null when the period has no such day
    }
    return unit
  };

  // shared by the DEBUG_DATE traces and .dates().debug()
  const env = globalThis.process?.env ?? globalThis.env ?? {};
  const off = Object.hasOwn(env, 'NO_COLOR');
  const color = code => str => (off ? str : '\x1b[' + code + 'm' + str + '\x1b[0m');
  const green = color(32);
  const cyan = color(36);
  const magenta = color(35);
  const dim = color(2);
  const isDebug = () => Boolean(env.DEBUG_DATE);

  // import spacetime from 'spacetime'

  const log$1 = parts => {
    if (isDebug()) {
      // console.log(parts)// eslint-disable-line
      console.log(`\n==== '${parts.doc.text()}' =====`); // eslint-disable-line
      Object.keys(parts).forEach(k => {
        if (k !== 'doc' && parts[k]) {
          console.log(k, parts[k]); // eslint-disable-line
        }
      });
      parts.doc.debug(); // allow
    }
  };

  const parseDate = function (doc, context) {
    //parse-out any sections
    const parts = tokenize(doc, context);
    doc = parts.doc;
    // logger
    log$1(parts);
    // 'tomorrow at 25:00' is not a date
    if (parts.invalid) {
      return null
    }

    //apply our given timezone
    if (parts.tz) {
      context = { ...context, timezone: parts.tz };
      // move 'today' to the same wall-clock date + time in the new zone
      const iso = context.today.format('iso-short');
      const time = context.today.format('time-24');
      context.today = context.today.goto(context.timezone).set(iso).time(time);
    }
    // decide on a root date object
    let unit = parse$3(doc, context, parts);
    // ISO offsets identify the instant; an explicit named zone retains DST rules.
    if (unit && parts.tz) {
      unit.d = unit.d.goto(parts.tz);
    }
    // apply all our parts
    unit = transform(unit, context, parts);
    return unit
  };

  const dayNames = {
    mon: 'monday',
    tue: 'tuesday',
    tues: 'tuesday',
    wed: 'wednesday',
    thu: 'thursday',
    fri: 'friday',
    sat: 'saturday',
    sun: 'sunday',
    monday: 'monday',
    tuesday: 'tuesday',
    wednesday: 'wednesday',
    thursday: 'thursday',
    friday: 'friday',
    saturday: 'saturday',
    sunday: 'sunday',
  };
  // 'any tuesday' vs 'every tuesday'
  const parseLogic = function (m) {
    if (m.match('(every|each)').found) {
      return 'AND'
    }
    if (m.match('(any|a)').found) {
      return 'OR'
    }
    return null
  };

  // parse repeating dates, like 'every week'
  const parseIntervals = function (doc, context) {
    // 'every week'
    let m = doc.match('[<logic>(every|any|each)] [<skip>other?] [<unit>#Duration] (starting|beginning|commencing)?');
    if (m.found) {
      const repeat = { interval: {} };
      const unit = m.groups('unit').text('reduced');
      repeat.interval[unit] = 1;
      repeat.choose = parseLogic(m);
      // 'every other week'
      if (m.groups('skip').found) {
        repeat.interval[unit] = 2;
      }
      doc = doc.remove(m);
      return { repeat: repeat }
    }

    // 'every two weeks'
    m = doc.match('[<logic>(every|any|each)] [<num>#Value] [<unit>#Duration] (starting|beginning|commencing)?');
    if (m.found) {
      const repeat = { interval: {} };
      const units = m.groups('unit');
      units.nouns().toSingular();
      const unit = units.text('reduced');
      repeat.interval[unit] = m.groups('num').numbers().get()[0];
      repeat.choose = parseLogic(m);
      doc = doc.remove(m);
      return { repeat: repeat }
    }

    // 'every friday', 'every monday and wednesday'
    m = doc.match('[<logic>(every|any|each|a)] [<skip>other?] [<day>(#WeekDay|and|or|&)+] (starting|beginning|commencing)?');
    if (m.found) {
      const repeat = { interval: { day: 1 }, filter: { weekDays: {} } };
      const days = m.groups('day').match('#WeekDay').map(d => dayNames[d.text('reduced')]).filter(Boolean);
      if (days.length) {
        days.forEach(str => {
          repeat.filter.weekDays[str] = true;
        });
        repeat.choose = parseLogic(m);
        doc = doc.remove(m);
        return { repeat: repeat }
      }
    }

    // 'every weekday'
    m = doc.match(
      '[<logic>(every|any|each|a)] [<day>(weekday|week day|weekend|weekend day)] (starting|beginning|commencing)?'
    );
    if (m.found) {
      const repeat = { interval: { day: 1 }, filter: { weekDays: {} } };
      const day = m.groups('day');
      if (day.has('(weekday|week day)')) {
        repeat.filter.weekDays = {
          monday: true,
          tuesday: true,
          wednesday: true,
          thursday: true,
          friday: true,
        };
      } else if (day.has('(weekend|weekend day)')) {
        repeat.filter.weekDays = {
          saturday: true,
          sunday: true,
        };
      }
      repeat.choose = parseLogic(m);
      doc = doc.remove(m);
      return { repeat: repeat }
    }

    // 'weekends in july'
    m = doc.match('(weekends|weekdays)');
    if (m.found) {
      const repeat = { interval: { day: 1 }, filter: { weekDays: {} }, choose: 'AND' };
      if (m.has('weekends')) {
        repeat.filter.weekDays = { saturday: true, sunday: true };
      } else {
        repeat.filter.weekDays = {
          monday: true,
          tuesday: true,
          wednesday: true,
          thursday: true,
          friday: true,
        };
      }
      doc = doc.remove(m);
      return { repeat: repeat }
    }

    // mondays, 'tuesdays and thursdays'
    m = doc.match(
      '[<day>(mondays|tuesdays|wednesdays|thursdays|fridays|saturdays|sundays|and|or|&)+] (at|near|after)? [<time>#Time+?]'
    );
    if (m.found) {
      const repeat = { interval: { day: 1 }, filter: { weekDays: {} } };
      const days = m.groups('day').match('#Plural').map(d => dayNames[d.text('reduced').replace(/s$/, '')]).filter(Boolean);
      if (days.length) {
        days.forEach(str => {
          repeat.filter.weekDays[str] = true;
        });
        repeat.choose = 'OR';
        const time = m.groups('time');
        if (time.found) {
          repeat.time = parseTime(time, context).result;
        }
        doc = doc.remove(m);
        return { repeat: repeat }
      }
    }
    return null
  };

  const moveToPM = function (obj) {
    const start = obj.start;
    const end = obj.end;
    if (start.d.isAfter(end.d)) {
      if (end.d.hour() < 10) {
        end.d = end.d.ampm('pm');
      }
    }
    return obj
  };

  // '10pm to 2am' crosses midnight
  const rollMidnight = function (obj) {
    if (obj.start.d.isAfter(obj.end.d)) {
      obj.end.d = obj.end.d.add(1, 'day');
    }
    return obj
  };

  var doTwoTimes = [
    {
      // '3pm to 4pm january 5th'
      match: '[<from>#Time+] (to|until|upto|through|thru|and) [<to>#Time+ #Date+]',
      desc: '3pm to 4pm january 5th',
      parse: (m, context) => {
        const from = m.groups('from');
        const to = m.groups('to');
        const end = parseDate(to, context);
        if (end) {
          const start = end.clone();
          start.applyTime(from.text('implicit'));
          let obj = {
            start: start,
            end: end,
            unit: 'time',
          };
          if (/(am|pm)/.test(to.text()) === false) {
            obj = moveToPM(obj);
          }
          obj = rollMidnight(obj);
          return obj
        }
        return null
      },
    },

    {
      // 'january from 3pm to 4pm'
      match: '[<main>#Date+] from [<a>#Time] (to|until|upto|through|thru|and) [<b>#Time+]',
      desc: 'january from 3pm to 4pm',
      parse: (m, context) => {
        let main = m.groups('main');
        const a = m.groups('a');
        const b = m.groups('b');
        main = parseDate(main, context);
        if (main) {
          main.applyTime(a.text('implicit'));
          const end = main.clone();
          end.applyTime(b.text('implicit'));
          let obj = {
            start: main,
            end: end,
            unit: 'time',
          };
          if (/(am|pm)/.test(b.text()) === false) {
            obj = moveToPM(obj);
          }
          obj = rollMidnight(obj);
          return obj
        }
        return null
      },
    },
    {
      // 'january 5th 3pm to 4pm'
      match: '[<from>#Date+] (to|until|upto|through|thru|and) [<to>#Time+]',
      desc: 'january 5th 3pm to 4pm',
      parse: (m, context) => {
        let from = m.groups('from');
        const to = m.groups('to');
        // not 'quarter to five' - that's a time, not a range
        if (from.has('^(at|by|before|around)? (quarter|half|five|ten|fifteen|twenty|5|10|15|20|25)$')) {
          return null
        }
        from = parseDate(from, context);
        if (from) {
          const end = from.clone();
          end.applyTime(to.text('implicit'));
          let obj = {
            start: from,
            end: end,
            unit: 'time',
          };
          if (/(am|pm)/.test(to.text()) === false) {
            obj = moveToPM(obj);
          }
          obj = rollMidnight(obj);
          return obj
        }
        return null
      },
    },
  ];

  // these are dates that produce two seperate dates,
  // and not a start-end range.
  var doCombos = [
    {
      // 'jan, or march 1999'
      match: '^(during|in)? #Month+ (or|and) #Month [<year>#Year]?',
      desc: 'march or june',
      parse: (m, context) => {
        const before = m.match('^(during|in)? [#Month]', 0);
        m = m.not('(or|and)');
        const start = parseDate(before, context);
        if (start) {
          const result = [
            {
              start: start,
              end: start.clone().end(),
              unit: start.unit,
            },
          ];
          // add more run-on numbers?
          const more = m.not(before);
          if (more.found) {
            more.match('#Month').forEach((month) => {
              const s = parseDate(month, context);
              // s.d = s.d.month(month.text('reduced'))
              result.push({
                start: s,
                end: s.clone().end(),
                unit: s.unit,
              });
            });
          }
          // apply the year
          let year = m.match('#Year$');
          if (year.found) {
            year = year.text('reduced');
            result.forEach((o) => {
              o.start.d = o.start.d.year(year);
              o.end.d = o.end.d.year(year);
            });
          }
          return result
        }
        return null
      },
    },
    {
      // 'jan 5 or 8'  - (one month, shared dates)
      match: '^#Month #Value+ (or|and)? #Value #Year?$',
      desc: 'jan 5 or 8',
      parse: (m, context) => {
        const year = m.match('#Year$').text('reduced');
        m = m.not('(or|and|#Year)');
        const before = m.match('^#Month #Value');
        const first = before.clone();
        if (year) {
          first.append(year);
        }
        const start = parseDate(first, context);
        if (start) {
          const result = [
            {
              start: start,
              end: start.clone().end(),
              unit: start.unit,
            },
          ];
          // add more run-on numbers?
          const more = m.not(before);
          if (more.found) {
            const month = m.match('#Month').text('reduced');
            more.match('#Value').forEach((v) => {
              const thisD = v.clone().prepend(month);
              if (year) {
                thisD.append(year);
              }
              const startDate = parseDate(thisD, context);
              if (startDate) {
                result.push({
                  start: startDate,
                  end: startDate.clone().end(),
                  unit: startDate.unit,
                });
              }
            });
          }
          return result
        }
        return null
      },
    },
    {
      // 'jan 5, 8'  - (similar to above)
      match: '^#Month+ #Value #Value+$',
      desc: 'jan 5 8',
      parse: (m, context) => {
        const month = m.match('#Month');
        const year = m.match('#Year');
        m = m.not('#Year');
        const results = [];
        m.match('#Value').forEach((val) => {
          val = val.clone();
          const d = val.prepend(month.text());
          if (year.found) {
            d.append(year);
          }
          const start = parseDate(d, context);
          if (start) {
            results.push({
              start: start,
              end: start.clone().end(),
              unit: start.unit,
            });
          }
        });
        return results
      },
    },
    {
      // '5 or 8 of jan'  - (one month, shared dates)
      match: '^#Value+ (or|and)? #Value of #Month #Year?$',
      desc: '5 or 8 of Jan',
      parse: (m, context) => {
        const month = m.match('#Month');
        const year = m.match('#Year');
        m = m.not('#Year');
        const results = [];
        m.match('#Value').forEach((val) => {
          const d = val.append(month);
          if (year.found) {
            d.append(year);
          }
          const start = parseDate(d, context);
          if (start) {
            results.push({
              start: start,
              end: start.clone().end(),
              unit: start.unit,
            });
          }
        });
        return results
      },
    },

    {
      // 'june or july 2019' - but not 'one year and two months ago'
      match: '^!(between|from|during)? [<from>(#Date && !#DateShift)+] (and|or) [<to>#Date+]$',
      desc: 'A or B',
      parse: (m, context) => {
        const fromDoc = m.groups('from');
        const toDoc = m.groups('to');
        const from = parseDate(fromDoc, context);
        const to = parseDate(toDoc, context);
        if (from && to) {
          return [
            {
              start: from,
              end: from.clone().end(),
            },
            {
              start: to,
              end: to.clone().end(),
            },
          ]
        }
        return null
      },
    },
  ];

  // somewhat-intellegent response to end-before-start situations
  const reverseMaybe = function (obj) {
    const start = obj.start;
    const end = obj.end;
    if (start.d.isAfter(end.d)) {
      // wednesday to sunday -> move end up a week
      if (start.isWeekDay && end.isWeekDay) {
        obj.end.next();
        return obj
      }
      // else, reverse them
      const tmp = start;
      obj.start = end;
      obj.end = tmp;
    }
    return obj
  };

  const clockUnits$1 = /^(hour|minute|second|hr|min|sec)s?$/;

  // 'the next 3 days' - a window of whole units, starting tomorrow or ending yesterday
  // 'within 2 weeks' includes today
  const rollingWindow = function (m, context, dir, fromToday) {
    let num = m.match('#Value').numbers().get()[0];
    // 'the next few days'
    if (!num && m.has('few')) {
      num = 3;
    }
    if (!num && m.has('couple')) {
      num = 2;
    }
    const unit = m.match('#Duration').text('reduced');
    if (!num || !unit) {
      return null
    }
    // 'the next 3 hours' is measured from right now
    if (clockUnits$1.test(unit)) {
      const now = new Moment(context.today, null, context);
      const then = now.clone().applyShift({ [unit]: num * dir });
      return dir > 0 ? { start: now, end: then, unit: 'time' } : { start: then, end: now, unit: 'time' }
    }
    const today = new CalendarDate(context.today, null, context);
    const edge = today.clone().applyShift({ [unit]: num * dir });
    if (dir > 0) {
      const start = fromToday ? today : today.clone().applyShift({ day: 1 });
      return { start, end: edge.end() }
    }
    const end = fromToday ? today.clone() : today.clone().applyShift({ day: -1 });
    return { start: edge, end: end.end() }
  };

  // fuzzy positions in a month - early is the 1st-14th, mid the 10th-20th, late the 21st onward
  const fuzzyDays = {
    early: [1, 14],
    mid: [10, 20],
    late: [21, null],
  };
  const whichPart = function (m) {
    if (m.has('(early|start|beginning)')) {
      return 'early'
    }
    if (m.has('(mid|middle|midpoint)')) {
      return 'mid'
    }
    if (m.has('(late|end|ending)')) {
      return 'late'
    }
    return null
  };
  // the month a fuzzy phrase refers to, as a parsed unit
  const monthOf = function (m, context) {
    let doc = m.match('(next|this|last|the)? #Month #Year?');
    if (!doc.found) {
      doc = m.match('(next|this|last) month');
    }
    const unit = doc.found ? parseDate(doc, context) : null;
    if (!unit || unit.unit !== 'month') {
      return null
    }
    return unit
  };
  const fuzzyRange = function (unit, part) {
    const [from, to] = fuzzyDays[part];
    const start = unit.start();
    const end = unit.clone().end();
    start.d = start.d.date(from);
    if (to) {
      end.d = end.d.date(to).endOf('day');
    }
    return { start, end }
  };

  var doDateRange = [

    {
      // the next 3 days
      match: '^(in|over|for|during)? the? (next|coming|following) (#Value|few|couple) of? #Duration$',
      desc: 'next 3 days',
      parse: (m, context) => rollingWindow(m, context, 1, false),
    },
    {
      // the last 3 days
      match: '^(in|over|for|during)? the? (last|past|previous) (#Value|few|couple) of? #Duration$',
      desc: 'last 3 days',
      parse: (m, context) => rollingWindow(m, context, -1, false),
    },
    {
      // within 2 weeks
      match: '^within the? next? #Value #Duration$',
      desc: 'within 2 weeks',
      parse: (m, context) => rollingWindow(m, context, 1, true),
    },
    {
      // 'tomorrow at 2pm for two hours', 'september 10 for three days'
      match: '.+ for #Value #Duration$',
      desc: 'for two hours',
      parse: (m, context) => {
        const start = parseDate(m.not('for #Value #Duration$'), context);
        const num = m.match('for [#Value]', 0).numbers().get()[0];
        const unit = m.match('#Duration$').text('reduced');
        if (!start || !num) {
          return null
        }
        const end = start.clone().applyShift({ [unit]: num });
        if (clockUnits$1.test(unit)) {
          // 'tuesday for 30 mins' has no start-time to count from
          if (!start.setTime) {
            return null
          }
          return { start, end, unit: 'time' }
        }
        end.d = end.d.minus(1, 'millisecond');
        return { start, end }
      },
    },


    {
      // month-ranges have some folksy rules
      match: 'between [<start>#Month] and [<end>#Month] [<year>#Year?]',
      desc: 'between march and jan',
      parse: (m, context) => {
        const { start, end, year } = m.groups();
        let y = year && year.found ? Number(year.text('reduced')) : context.today.year();
        let obj = { month: start.text('reduced'), year: y };
        let left = new Month(obj, null, context).start();
        // 'between june and july' - assume the future, like 'june' alone does
        if (!(year && year.found) && left.d.month() < context.today.month()) {
          y += 1;
          left = new Month({ ...obj, year: y }, null, context).start();
        }
        obj = { month: end.text('reduced'), year: y };
        let right = new Month(obj, null, context).start();
        if (left.d.isAfter(right.d)) {
          const tmp = left;
          left = right;
          right = tmp;
        }
        // 'between' is exclusive - end where the last month starts
        return {
          start: left,
          end: right,
        }
      },
    },

    {
      // two explicit dates - 'between friday and sunday'
      match: 'between [<start>.+] and [<end>.+]',
      desc: 'between friday and sunday',
      parse: (m, context) => {
        const startM = m.groups('start');
        const start = parseDate(startM, context);
        const endM = m.groups('end');
        let end = parseDate(endM, context);
        // 'between june 2nd and 5th' - inherit the month
        if (start && !end && endM.has('^#Value$') && startM.has('#Month')) {
          end = start.clone();
          end.d = end.d.date(endM.numbers().get()[0]);
        }
        if (start && end) {
          let obj = {
            start: start,
            end: end,
          };
          obj = reverseMaybe(obj);
          // 'between' is exclusive of the end-date
          obj.end = obj.end.before();
          return obj
        }
        return null
      },
    },

    {
      // two months, no year - 'june 5 to june 7'
      match: '[<from>#Month #Value] (to|until|upto|through|thru) [<to>#Month #Value] [<year>#Year?]',
      desc: 'june 5 to june 7',
      parse: (m, context) => {
        const res = m.groups();
        let start = res.from.clone();
        let end = res.to.clone();
        const year = res.year?.text('reduced');
        if (year) {
          start.append(year);
          end.append(year);
        }
        start = parseDate(start, context);
        if (start) {
          end = parseDate(end, context);
          if (end) {
            // assume end is after start
            if (start.d.isAfter(end.d)) {
              end.d = end.d.add(1, 'year');
            }
            const obj = {
              start: start,
              end: end.end(),
            };
            return obj
          }
        }
        return null
      },
    },
    {
      // two day-of-month dates - '28th of September to 5th of October 2008'
      match:
        '[<from>#Value] of? [<fromMonth>#Month] (to|until|upto|through|thru) [<to>#Value] of? [<toMonth>#Month] [<year>#Year?]',
      desc: '28th of September to 5th of October 2008',
      parse: (m, context) => {
        const { from, fromMonth, to, toMonth, year } = m.groups();
        let start = from.clone().append(fromMonth);
        let end = to.clone().append(toMonth);
        if (year && year.found) {
          start = start.append(year);
          end = end.append(year);
        }
        start = parseDate(start, context);
        end = parseDate(end, context);
        if (start && end) {
          if (start.d.isAfter(end.d)) {
            end.d = end.d.add(1, 'year');
          }
          return {
            start: start,
            end: end.end(),
          }
        }
        return null
      },
    },
    {
      // one month, one year, first form - 'january 5 to 7 1998'
      match: '[<month>#Month] [<from>#Value] (to|until|upto|through|thru) [<to>#Value] of? [<year>#Year]',
      desc: 'january 5 to 7 1998',
      parse: (m, context) => {
        const { month, from, to, year } = m.groups();
        const year2 = year.clone();
        let start = from.clone().prepend(month).append(year);
        start = parseDate(start, context);
        if (start) {
          let end = to.prepend(month).append(year2);
          end = parseDate(end, context);
          if (end) {
            return {
              start: start,
              end: end.end(),
            }
          }
        }
        return null
      },
    },
    {
      // one month, one year, second form - '5 to 7 of january 1998'
      match: '#Value (to|until|upto|through|thru) the? #Value of? #Month #Date+?',
      desc: '5 to 7 of january 1998',
      parse: (m, context) => {
        // sub-matches, not groups - 'the tenth' may have shifted group pointers
        const values = m.match('#Value');
        const to = parseDate(m.match('#Value of? #Month #Date+?$'), context);
        if (to) {
          const from = to.clone();
          from.d = from.d.date(values.eq(0).text('implicit'));
          return {
            start: from,
            end: to.end(),
          }
        }
        return null
      },
    },

    {
      // one month, no year - 'january 5 to 7'
      match: '[<from>#Month #Value] (to|until|upto|through|thru) [<to>#Value]',
      desc: 'january 5 to 7',
      parse: (m, context) => {
        let from = m.groups('from');
        from = parseDate(from, context);
        if (from) {
          const toDate = m.groups('to');
          const to = from.clone();
          to.d = to.d.date(toDate.text('implicit'));
          return {
            start: from,
            end: to.end(),
          }
        }
        return null
      },
    },

    {
      // 'january to may 2020'
      match: 'from? [<from>#Month] (to|until|upto|through|thru) [<to>#Month] [<year>#Year]',
      desc: 'january to may 2020',
      parse: (m, context) => {
        let from = m.groups('from');
        const year = m.groups('year').numbers().get()[0];
        let to = m.groups('to');
        from = parseDate(from, context);
        to = parseDate(to, context);
        if (from && to) {
          from.d = from.d.year(year);
          to.d = to.d.year(year);
          // 'aug to june 1999' starts the year before
          if (from.d.isAfter(to.d)) {
            from.d = from.d.minus(1, 'year');
          }
          return {
            start: from,
            end: to.end(),
          }
        }
        return null
      },
    },

    {
      // in 2 to 4 weeks
      match: '^in [<min>#Value] to [<max>#Value] [<unit>(days|weeks|months|years)]',
      desc: 'in 2 to 4 weeks',
      parse: (m, context) => {
        const { min, max, unit } = m.groups();

        let start = new CalendarDate(context.today, null, context);
        let end = start.clone();

        const duration = unit.text('implicit');
        start = start.applyShift({ [duration]: min.numbers().get()[0] });
        end = end.applyShift({ [duration]: max.numbers().get()[0] });
        // 'inclusive' counts the last unit in full - to the day before the next one
        if (context.inclusive) {
          end = end.applyShift({ [duration]: 1 }).applyShift({ day: -1 });
        }

        return {
          start: start,
          end: end.end(),
        }
      },
    },
    {
      // 2 to 4 weeks ago
      match:
        '[<min>#Value] to [<max>#Value] [<unit>(days|weeks|months|years)] (ago|before|earlier|prior)',
      desc: '2 to 4 weeks ago',
      parse: (m, context) => {
        const { min, max, unit } = m.groups();

        let start = new CalendarDate(context.today, null, context);
        let end = start.clone();

        const duration = unit.text('implicit');
        start = start.applyShift({ [duration]: -max.numbers().get()[0] });
        end = end.applyShift({ [duration]: -min.numbers().get()[0] });
        // 'inclusive' counts the first unit in full - from the day after the one before
        if (context.inclusive) {
          start = start.applyShift({ [duration]: -1 }).applyShift({ day: 1 });
        }

        return {
          start: start,
          end: end.end(),
        }
      },
    },



    {
      // implicit range
      match: '^until #Date+',
      desc: 'until christmas',
      parse: (m, context) => {
        const to = parseDate(m.not('^until'), context);
        if (to) {
          const start = new CalendarDate(context.today, null, context);
          return {
            start: start,
            end: to.start(),
          }
        }
        return null
      },
    },
    {
      // 'through march 1' - from today, including the end
      match: '^(through|thru) #Date+',
      desc: 'through march 1',
      parse: (m, context) => {
        const to = parseDate(m.not('^(through|thru)'), context);
        if (to) {
          const start = new CalendarDate(context.today, null, context);
          return {
            start: start,
            end: to.end(),
          }
        }
        return null
      },
    },
    {
      // 'since 2020' - from then, until today
      match: '^since #Date+',
      desc: 'since 2020',
      parse: (m, context) => {
        const from = parseDate(m.not('^since'), context);
        if (from) {
          const end = new CalendarDate(context.today, null, context);
          return {
            start: from.start(),
            end: end.end(),
          }
        }
        return null
      },
    },

    {
      // first half of 2027
      match: '(first|1st|initial|second|2nd|latter) half of #Year',
      desc: 'first half of 2027',
      parse: (m, context) => {
        const year = new Year({ year: Number(m.match('#Year').text('reduced')) }, null, context);
        const july = year.clone();
        july.d = july.d.add(6, 'months');
        if (m.has('^(first|1st|initial)')) {
          july.d = july.d.minus(1, 'millisecond');
          return { start: year, end: july }
        }
        return { start: july, end: year.clone().end() }
      },
    },

    {
      // early to mid june, late june to early july 2027
      match: '^(in|during)? (early|mid|late) #Month? (to|through|until) (early|mid|late) (next|this|last|the)? #Month #Year?$',
      desc: 'early to mid june',
      parse: (m, context) => {
        const parts = m.match('(early|mid|late)');
        const fromDoc = m.match('[.+] (to|through|until)', 0);
        const toUnit = monthOf(m.match('(to|through|until) [.+]', 0), context);
        if (!toUnit) {
          return null
        }
        // 'late june to early july 2027' - the first month shares the year
        let fromUnit = toUnit.clone();
        if (fromDoc.has('#Month')) {
          fromUnit = monthOf(fromDoc, context);
          if (!fromUnit) {
            return null
          }
          fromUnit.d = fromUnit.d.year(toUnit.d.year());
        }
        const { start } = fuzzyRange(fromUnit, parts.eq(0).text('reduced'));
        const { end } = fuzzyRange(toUnit, parts.eq(1).text('reduced'));
        return { start, end }
      },
    },

    {
      // early june, mid next month, towards the end of march
      match: '^(in|during)? (early|mid|late|middle|midpoint|towards|toward) .+$',
      desc: 'early june',
      parse: (m, context) => {
        const part = whichPart(m);
        const unit = monthOf(m, context);
        // only months, for now - 'early evening' is a time
        if (!part || !unit) {
          return null
        }
        return fuzzyRange(unit, part)
      },
    },

    {
      // second half of march
      match: '(first|1st|initial|second|2nd|latter) half of #Month #Year?',
      desc: 'second half of march',
      parse: (m, context) => {
        // sub-matches, not groups - 'the second' may have shifted group pointers
        const year = m.match('#Year');
        const obj = {
          month: m.match('#Month').text('reduced'),
          date: 1, //assume 1st
          year: year.found ? year.text('reduced') : context.today.year()
        };
        const unit = new Month(obj, null, context);
        // 'first half of march' - assume the future, like 'march' alone does
        if (!year.found && unit.d.month() < context.today.month()) {
          unit.d = unit.d.add(1, 'year');
        }
        if (m.has('^(first|1st|initial)')) {
          return {
            start: unit.start(),
            end: unit.clone().middle(),
          }
        }
        return {
          start: unit.middle(),
          end: unit.clone().end(),
        }
      },
    },
  ];

  const punt = function (unit, context) {
    unit = unit.applyShift(context.punt);
    return unit
  };

  var doOneDate = [
    {
      // 'from A to B'
      match: 'from? [<from>.+] (to|until|upto|through|thru) [<to>.+]',
      desc: 'from A to B',
      parse: (m, context) => {
        let from = m.groups('from');
        let to = m.groups('to');
        from = parseDate(from, context);
        to = parseDate(to, context);
        if (from && to) {
          let obj = {
            start: from,
            // 'to october 1 at 2am' ends at that time, not the end of the day
            end: to.setTime ? to : to.end(),
          };
          obj = reverseMaybe(obj);
          return obj
        }
        return null
      },
    },

    {
      // 'before june'
      match: '^due? (by|before) [.+]',
      desc: 'before june',
      parse: (m, context) => {
        m = m.group(0);
        const unit = parseDate(m, context);
        if (unit) {
          // 'before 5pm' - from the start of the day, until the time
          if (unit.unit === 'millisecond' || unit.unit === 'hour' || unit.unit === 'minute') {
            const dayStart = new Unit(context.today, null, context).start();
            return {
              start: dayStart,
              end: unit,
              unit: 'time',
            }
          }
          let start = new Unit(context.today, null, context);
          if (start.d.isBefore(unit.d) === false) {
            start = unit.clone().applyShift({ weeks: -2 });
          }
          // 'by end of day' already points at the last moment
          if (unit.d.isEqual(unit.clone().end().d)) {
            return { start: start, end: unit }
          }
          // end the night before
          const end = unit.clone().applyShift({ day: -1 });
          return {
            start: start,
            end: end.end(),
          }
        }
        return null
      },
    },

    {
      // 'in june'
      match: '^(on|in|at|@|during) [.+]',
      desc: 'in june',
      parse: (m, context) => {
        m = m.group(0);
        const unit = parseDate(m, context);
        if (unit) {
          return { start: unit, end: unit.clone().end(), unit: unit.unit }
        }
        return null
      },
    },
    {
      // 'after june'
      match: '^(after|following) [.+]',
      desc: 'after june',
      parse: (m, context) => {
        m = m.group(0);
        let unit = parseDate(m, context);
        if (unit) {
          unit = unit.after();
          return {
            start: unit.clone(),
            end: punt(unit.clone(), context),
          }
        }
        return null
      },
    },
    {
      // 'middle of'
      match: '^(middle|center|midpoint) of [.+]',
      desc: 'middle of',
      parse: (m, context) => {
        m = m.group(0);
        const unit = parseDate(m, context);
        if (unit) {
          const start = unit.clone().middle();
          const end = unit.beforeEnd();
          return {
            start: start,
            end: end,
          }
        }
        return null
      },
    },
    {
      // 'tuesday after 5pm'
      match: '.+ after #Time+$',
      desc: 'tuesday after 5pm',
      parse: (m, context) => {
        const unit = parseDate(m, context);
        if (unit) {
          const start = unit.clone();
          const end = unit.end();
          return {
            start: start,
            end: end,
            unit: 'time',
          }
        }
        return null
      },
    },
    {
      // 'tuesday before noon'
      match: '.+ before #Time+$',
      desc: 'tuesday before noon',
      parse: (m, context) => {
        const unit = parseDate(m, context);
        if (unit) {
          const end = unit.clone();
          const start = unit.start();
          if (unit) {
            return {
              start: start,
              end: end,
              unit: 'time',
            }
          }
        }
        return null
      },
    },
  ];

  const ranges = [].concat(doTwoTimes, doCombos, doDateRange, doOneDate);

  const log = msg => {
    if (isDebug()) {
      console.log(`\n  ${green(` ${msg} `)}`); // eslint-disable-line
    }
  };

  //else, try whole thing, non ranges
  const tryFull = function (doc, context) {
    let res = {
      start: null,
      end: null,
    };
    if (!doc.found) {
      return res
    }
    const unit = parseDate(doc, context);
    if (unit) {
      const end = unit.clone().end();
      res = {
        start: unit,
        end: end,
        unit: unit.setTime ? 'time' : unit.unit,
      };
    }
    return res
  };

  const tryRanges = function (doc, context) {

    // try each template in order
    for (let i = 0; i < ranges.length; i += 1) {
      const fmt = ranges[i];
      const m = doc.match(fmt.match);
      if (m.found) {
        log(`  ---[${fmt.desc}]---`);
        let res = fmt.parse(m, context);
        if (res !== null) {
          // did it return more than one date?
          if (!Array.isArray(res)) {
            res = [res];
          }
          return res
        }
      }
    }
    return null
  };

  // 'quarter to five' is a time, not a range
  const isClockTime = function (doc) {
    return doc.has('^(at|by|before|around)? (quarter|half|five|ten|fifteen|twenty|5|10|15|20|25) (to|past|after) #Cardinal$')
  };

  // loop thru each range template
  const parseRanges = function (m, context) {
    // parse-out 'every week ..'
    const repeats = parseIntervals(m, context) || {};
    // try picking-apart ranges
    let found = isClockTime(m) ? null : tryRanges(m, context);
    if (!found) {
      found = [tryFull(m, context)];
    }
    // add the repeat info to each date
    found = found.map((o) => ({ ...repeats, ...o }));
    // ensure start is not after end
    found.forEach((res) => {
      if (res.start && res.end && res.start.d.epoch > res.end.d.epoch) {
        const tmp = res.start;
        res.start = res.end;
        res.end = tmp;
      }
    });
    return found
  };

  // 'twenty twenty-six' becomes one term '2026', so our view must shrink along with it
  const toNumbers = function (doc, num) {
    const ptrs = doc.fullPointer;
    if (ptrs.length !== 1) {
      num.toNumber();
      return doc
    }
    const [n, start, end] = ptrs[0];
    const size = doc.document[n].length;
    num.toNumber();
    const removed = size - doc.document[n].length;
    if (removed === 0) {
      return doc
    }
    // get a pointer with fresh term-ids, to follow any later changes
    const m = doc.update([[n, start, end - removed]]);
    return m.update(m.fullPointer)
  };

  // shared cleanup for .dates() and .times() - see parse/normalize.js
  const normalize$1 = function (doc, opts = {}) {
    doc = doc.clone();

    if (opts.times) {
      // 'four thirty' -> 4:30
      const m = doc.match('#Time+').match('[<hour>#Cardinal] [<min>(thirty|fifteen)]');
      if (m.found) {
        const hour = m.groups('hour');
        const min = m.groups('min');
        const num = hour.values().get()[0];
        if (num > 0 && num <= 12) {
          const mins = min.values().get()[0];
          const str = `${num}:${mins}`;
          m.replaceWith(str);
        }
      }
    }

    if (!doc.numbers) {
      console.warn(`Warning: compromise .numbers() not loaded.\n   This plugin requires compromise/three`); //eslint-disable-line
      return doc
    }
    // convert 'two' to 2
    const num = doc.numbers();
    doc = toNumbers(doc, num);
    // '2020's election' - the possessive isn't part of the year
    doc.match('#Year').possessives().strip();
    if (opts.times) {
      num.toCardinal(false);
    }

    // expand 'aug 20-21'
    if (doc.contractions) {
      doc.contractions().expand();
    }
    if (opts.times) {
      // remove adverbs
      doc.adverbs().remove();
    }
    // 'week-end'
    doc.replace('week end', 'weekend', true).tag('Date');
    // 'a up to b'
    doc.replace('up to', 'upto', true).tag('Date');
    // 'a year ago' - but leave 'half an hour' alone
    if (doc.has('once (a|an) #Duration') === false) {
      let m = doc.match('[(a|an)] #Duration', 0);
      const half = doc.match('half (a|an) #Duration').match('(a|an)');
      m = m.not(half);
      if (m.found) {
        m.replaceWith('1', { tags: true }).compute('lexicon');
      }
    }
    // jan - feb  (but leave 'utc-5' alone)
    doc.match('@hasDash').ifNo('#Timezone').insertAfter('to').tag('Date');
    return doc
  };

  // the .dates() flavour of the shared normalizer
  var normalize = doc => normalize$1(doc);

  const parse$2 = function (doc, context) {
    // normalize context
    context ||= {};
    if (context.timezone === false) {
      context.timezone = 'UTC';
    }
    // the implied duration of 'after june 2nd'
    context.punt ||= { weeks: 2 };
    context.today ??= Xt.now(context.timezone);
    context.today = Xt(context.today, context.timezone);

    doc = normalize(doc);

    const res = parseRanges(doc, context);
    return res
  };

  const getDuration = function (range) {
    const end = range.end.d.add(1, 'millisecond');
    const diff = end.since(range.start.d).diff;
    delete diff.milliseconds;
    delete diff.seconds;
    return diff
  };

  // 'jan 1 to dec 31' is a year
  const inferUnit = function (range) {
    if (!range.end) {
      return null
    }
    const s = range.start.d;
    const e = range.end.d.add(1, 'millisecond');
    const units = ['year', 'quarter', 'month', 'week', 'day'];
    for (let i = 0; i < units.length; i += 1) {
      const unit = units[i];
      if (s.epoch === s.startOf(unit).epoch && e.epoch === s.add(1, unit).startOf(unit).epoch) {
        return unit
      }
    }
    return null
  };

  const toJSON = function (range) {
    let out = null;
    if (!range.start) {
      out = {
        start: null,
        end: null,
        timezone: null,
        duration: {},
        // range: null
      };
    } else {
      const diff = range.end ? getDuration(range) : {};
      out = {
        start: range.start.format('iso'),
        end: range.end ? range.end.format('iso') : null,
        timezone: range.start.d.format('timezone'),
        duration: diff,
        // range: getRange(diff)
      };
    }
    const unit = range.unit || (range.start ? inferUnit(range) : null);
    if (unit) {
      out.unit = unit;
    }
    // 'every week ..'
    if (range.repeat) {
      out.repeat = range.repeat;
    }
    return out
  };

  const month = 'jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?';
  const named = new RegExp(`^(${month})(\\.?\\s+)(\\d{1,2})(st|nd|rd|th)?(,?\\s+\\d{4})?$`, 'i');
  const reversed = new RegExp(`^(\\d{1,2})(st|nd|rd|th)?(\\s+(?:of\\s+)?)(${month})(\\.?)(,?\\s+\\d{4})?$`, 'i');

  const matchCase = (str, model) => {
    if (model === model.toLowerCase()) {
      return str.toLowerCase()
    }
    if (model === model.toUpperCase()) {
      return str.toUpperCase()
    }
    return str
  };

  const monthName = (d, model) => {
    const short = model.length <= 4 && model.toLowerCase() !== 'june' && model.toLowerCase() !== 'july';
    return matchCase(d.format(short ? 'month-short' : 'month'), model)
  };

  const yearSuffix = (suffix, start, shifted) => {
    if (suffix) {
      return suffix.replace(/\d{4}/, shifted.year())
    }
    if (start.year() !== shifted.year()) {
      return ' ' + shifted.year()
    }
    return ''
  };

  // Keep the spelling, ordering and ordinal style of common calendar dates.
  const calendarFormat = (text, start, shifted, opts) => {
    let m = text.match(named);
    if (m) {
      const date = matchCase(shifted.format(m[4] ? 'date-ordinal' : 'date'), m[4] || '');
      return monthName(shifted, m[1]) + m[2] + date + yearSuffix(m[5], start, shifted)
    }
    m = text.match(reversed);
    if (m) {
      const date = matchCase(shifted.format(m[2] ? 'date-ordinal' : 'date'), m[2] || '');
      return date + m[3] + monthName(shifted, m[4]) + m[5] + yearSuffix(m[6], start, shifted)
    }
    if (/^\d{4}-\d{2}-\d{2}$/.test(text)) {
      return shifted.format('iso-short')
    }
    m = text.match(/^(\d{1,2})([/.\-])(\d{1,2})\2(\d{4})$/);
    if (m) {
      let parts = [shifted.month() + 1, shifted.date()];
      if (opts.dmy || Number(m[1]) > 12) {
        parts = parts.reverse();
      }
      return String(parts[0]).padStart(m[1].length, '0') + m[2] +
        String(parts[1]).padStart(m[3].length, '0') + m[2] + shifted.year()
    }
    return null
  };

  // Keep the named zone as well as the offset for subsequent calendar arithmetic.
  const preciseFormat = d => d.format('iso') + ' ' + d.format('timezone');

  const explicitFormat = (d, time) => {
    if (time) {
      if (d.second() === 0 && d.millisecond() === 0) {
        return d.format('{month} {date-ordinal} {year} at {time} {timezone}')
      }
      return preciseFormat(d)
    }
    return d.format('{month} {date-ordinal} {year}')
  };

  const units = new Set(['millisecond', 'second', 'minute', 'hour', 'day', 'week', 'fortnight', 'month', 'quarter', 'season', 'year', 'decade', 'century']);
  const clockUnits = new Set(['millisecond', 'second', 'minute', 'hour']);

  const shiftRange = (range, amount, unit, text, opts) => {
    const start = range.start.d;
    const shifted = start.add(amount, unit);
    const end = range.end && range.end.d.add(amount, unit);
    if (!shifted.isValid() || (end && !end.isValid())) {
      return null
    }
    // Fractional calendar shifts can introduce a time even on a date-only input.
    const time = range.unit === 'time' || clockUnits.has(unit) ||
      (!Number.isInteger(amount) && shifted.epoch !== shifted.startOf('day').epoch) ||
      (!range.unit && (start.epoch !== start.startOf('day').epoch ||
        (range.end && range.end.d.epoch !== range.end.d.endOf('day').epoch)));
    if (range.unit === 'day' && !time) {
      return calendarFormat(text, start, shifted, opts) || explicitFormat(shifted, false)
    }
    if (range.unit === 'time' && (!range.end ||
      range.end.d.epoch === range.start.clone().end().d.epoch)) {
      return explicitFormat(shifted, true)
    }
    // A calendar period shifted by whole calendar units keeps its full span.
    if (['month', 'year'].includes(range.unit) && end &&
      Number.isInteger(amount) && ['month', 'quarter', 'season', 'year', 'decade', 'century'].includes(unit) &&
      shifted.epoch === shifted.startOf(range.unit).epoch) {
      return shifted.format(range.unit === 'month' ? '{month} {year}' : 'year')
    }
    if (range.unit === 'day') {
      return explicitFormat(shifted, time)
    }
    let str = explicitFormat(shifted, time);
    if (!time && end && shifted.isSame(end, 'day')) {
      return str
    }
    if (end && shifted.epoch !== end.epoch) {
      // ISO endpoints avoid the parser extending a written end-time to midnight.
      if (time) {
        return preciseFormat(shifted) + ' to ' + preciseFormat(end)
      }
      str += ' to ' + explicitFormat(end, time);
    }
    return str
  };

  const arithmetic = (view, amount, unit, undo) => {
    if (!Number.isFinite(amount) || amount === 0 || typeof unit !== 'string') {
      return view
    }
    unit = unit.toLowerCase().trim().replace(/ies$/, 'y').replace(/s$/, '');
    if (!units.has(unit)) {
      return view
    }
    // spacetime keeps a fraction of a week, but a date moves by whole days
    if ((unit === 'week' || unit === 'fortnight') && !Number.isInteger(amount)) {
      amount = Math.ceil(amount * (unit === 'week' ? 7 : 14) - 0.5);
      unit = 'day';
    }
    // subtracting undoes the same shift, so rounding is the same both ways
    if (undo) {
      amount = -amount;
    }
    return view.map(m => {
      const ranges = parse$2(m, view.opts);
      // Recurrences and unparsed dates have no unambiguous shifted expression.
      if (!ranges.length || ranges.some(r => !r.start || r.repeat)) {
        return m
      }
      const original = m.text();
      const prefix = original.match(/^(on|in|at|during)\s+/i)?.[0] || '';
      const text = original.slice(prefix.length).replace(/\b[,.!?]+$/, '');
      if (ranges.length === 1 && ranges[0].unit === 'day' && /\b(and|or)\b/i.test(text)) {
        return m
      }
      const results = ranges.map(r => {
        // Fully qualified ISO dates keep shared-month lists unambiguous.
        const model = ranges.length > 1 ? r.start.d.format('iso-short') : text;
        return shiftRange(r, amount, unit, model, view.opts)
      });
      if (results.every(str => str !== null)) {
        const join = /\bor\b/i.test(text) ? ' or ' : ' and ';
        m.replaceWith(prefix + results.join(join));
        m.compute(['postTagger', 'dates']);
        return m.dates(view.opts)
      }
      return m
    })
  };

  const quickDate = function (view, str) {
    // keep year-sized numbers on the existing parser
    if (typeof str === 'number' && Number.isFinite(str) && Math.abs(str) >= 10000) {
      let timezone = view.opts && view.opts.timezone;
      if (timezone === false) {
        timezone = 'UTC';
      }
      const d = Xt(str, timezone);
      return d.isValid() ? d : null
    }
    const tmp = view.fromText(str);
    const found = parse$2(tmp, view.opts)[0];
    if (!found || !found.start || !found.start.d) {
      return null
    }
    return found.start.d
  };

  const api$2 = function (View) {
    class Dates extends View {
      constructor(document, pointer, groups, opts = {}) {
        super(document, pointer, groups);
        this.viewType = 'Dates';
        this.opts = { ...opts };
      }

      get(n) {
        const all = [];
        this.forEach(m => {
          parse$2(m, this.opts).forEach(res => {
            const json = toJSON(res);
            // keep repeating-dates, like 'every tuesday', too
            if (json.start || json.repeat) {
              all.push(json);
            }
          });
        });
        if (typeof n === 'number') {
          return all[n]
        }
        return all
      }

      json(opts = {}) {
        return this.map(m => {
          const json = m.toView().json(opts)[0] || {};
          if (opts && opts.dates !== false) {
            const parsed = parse$2(m, this.opts);
            if (parsed.length > 0) {
              json.dates = toJSON(parsed[0]);
            }
          }
          return json
        }, [])
      }

      /** replace date terms with a formatted date */
      format(fmt) {
        const found = this;
        const res = found.map(m => {
          const obj = parse$2(m, this.opts)[0] || {};
          if (obj.start) {
            const start = obj.start.d;
            let str = start.format(fmt);
            if (obj.end) {
              const end = obj.end.d;
              if (start.isSame(end, 'day') === false) {
                str += ' to ' + end.format(fmt);
              }
            }
            m.replaceWith(str);
          }
          return m
        });
        return new Dates(this.document, res.pointer, null, this.opts)
      }

      add(amount, unit = 'day') {
        const res = arithmetic(this, amount, unit);
        return new Dates(this.document, res.pointer, null, this.opts)
      }

      subtract(amount, unit = 'day') {
        if (!Number.isFinite(amount)) {
          return this
        }
        const res = arithmetic(this, amount, unit, true);
        return new Dates(this.document, res.pointer, null, this.opts)
      }

      // .filter() returns a plain View - keep our class and opts, so results chain
      filterDates(fn) {
        const res = this.filter(fn);
        return new Dates(this.document, res.pointer, null, this.opts)
      }
      /** drop matches that do not parse to a date - like 'february 222' or 'someday' */
      isValid() {
        return this.filterDates(m => {
          return parse$2(m, this.opts).some(obj => obj.start || obj.repeat)
        })
      }
      /** return only dates occuring before a given date  */
      isBefore(iso) {
        const pivot = quickDate(this, iso);
        return this.filterDates(m => {
          const obj = parse$2(m, this.opts)[0] || {};
          return obj.start && obj.start.d && obj.start.d.isBefore(pivot)
        })
      }
      /** return only dates occuring after a given date  */
      isAfter(iso) {
        const pivot = quickDate(this, iso);
        return this.filterDates(m => {
          const obj = parse$2(m, this.opts)[0] || {};
          return obj.start && obj.start.d && obj.start.d.isAfter(pivot)
        })
      }
      /** return only dates occuring after a given date  */
      isSame(unit, iso) {
        const pivot = quickDate(this, iso);
        return this.filterDates(m => {
          const obj = parse$2(m, this.opts)[0] || {};
          return obj.start && obj.start.d && obj.start.d.isSame(pivot, unit)
        })
      }
    }

    View.prototype.dates = function (opts) {
      const m = findDate(this);
      return new Dates(this.document, m.pointer, null, opts)
    };
  };

  const find = function (doc) {
    return doc.match('#Time+ (am|pm)?')
  };

  const parse$1 = function (m, context = {}) {
    m = normalize$1(m, { times: true });
    const res = parseTime(m, context);
    if (!res.result) {
      return { time: null, '24h': null }
    }
    const s = Xt.now().time(res.result);
    return {
      time: res.result,
      '24h': s.format('time-24'),
      hour: s.hour(),
      minute: s.minute(),
    }
  };

  const getNth = (doc, n) => (typeof n === 'number' ? doc.eq(n) : doc);

  const api$1 = function (View) {
    class Times extends View {
      constructor(document, pointer, groups, opts) {
        super(document, pointer, groups);
        this.viewType = 'Times';
        this.opts = opts || {};
      }

      format(fmt) {
        const found = this;
        const res = found.map(m => {
          const obj = parse$1(m) || {};
          if (obj.time) {
            const s = Xt.now().time(obj.time);
            let str = obj.time;
            if (fmt === '24h') {
              str = s.format('time-24');
            } else {
              str = s.format(fmt);
            }
            m = m.not('#Preposition');
            m.replaceWith(str);
          }
          return m
        });
        return new Times(this.document, res.pointer, null, this.opts)
      }

      get(n) {
        const arr = [];
        this.forEach(m => {
          arr.push(parse$1(m));
        });
        if (typeof n === 'number') {
          return arr[n]
        }
        return arr
      }

      json(opts = {}) {
        return this.map(m => {
          const json = m.toView().json(opts)[0] || {};
          if (opts && opts.time !== false) {
            json.time = parse$1(m);
          }
          return json
        }, [])
      }
    }

    View.prototype.times = function (n) {
      let m = find(this);
      m = getNth(m, n);
      return new Times(this.document, m.pointer)
    };
  };

  const known = {
    century: true,
    day: true,
    decade: true,
    hour: true,
    millisecond: true,
    minute: true,
    month: true,
    second: true,
    weekend: true,
    week: true,
    year: true,
    quarter: true,
    season: true,
  };

  const mapping = {
    m: 'minute',
    h: 'hour',
    hr: 'hour',
    min: 'minute',
    sec: 'second',
    'week end': 'weekend',
    wk: 'week',
    yr: 'year',
    qtr: 'quarter',
  };
  // add plurals
  Object.keys(mapping).forEach((k) => {
    mapping[k + 's'] = mapping[k];
  });

  // units made of other units
  const multiples = {
    fortnight: [2, 'week'],
  };

  const toUnit = function (str) {
    let unit = str.replace(/ies$/, 'y');
    unit = unit.replace(/s$/, '');
    // turn 'mins' into 'minute'
    if (Object.hasOwn(mapping, unit)) {
      unit = mapping[unit];
    }
    return unit
  };

  // '8', 'a', 'half an', 'two and a half'
  const toNumber = function (m) {
    if (m.has('^half')) {
      return 0.5
    }
    let num = m.match('[#Value+] #Duration', 0).numbers().get()[0];
    if (num === null || num === undefined) {
      num = m.has('(a|an)') ? 1 : null;
    }
    if (num !== null && m.has('and a half$')) {
      num += 0.5;
    }
    return num
  };

  const parse = function (doc) {
    const duration = {};
    //parse '8 minutes'
    const twoWord = doc.match('half? (#Value+|a|an) #Duration (and a half)?');
    if (twoWord.found) {
      twoWord.forEach((m) => {
        let num = toNumber(m);
        let unit = toUnit(m.match('#Duration').text('reduced'));
        // 'a fortnight' is 2 weeks
        if (Object.hasOwn(multiples, unit)) {
          num *= multiples[unit][0];
          unit = multiples[unit][1];
        }
        if (Object.hasOwn(known, unit) && num !== null) {
          duration[unit] = num;
        }
      });
    } else {
      const oneWord = doc.match('(#Duration && /[0-9][a-z]+$/)');
      if (oneWord.found) {
        const str = doc.text();
        let num = str.match(/([0-9]+)/);
        let unit = str.match(/([a-z]+)/);
        if (num && unit) {
          num = num[0] || null;
          unit = unit[0] || null;
          if (Object.hasOwn(mapping, unit)) {
            unit = mapping[unit];
          }
          if (Object.hasOwn(known, unit) && num !== null) {
            duration[unit] = Number(num);
          }
        }
      }
    }
    return duration
  };

  const addDurations = function (View) {
    /** phrases like '2 months', or '2mins' */
    class Durations extends View {
      constructor(document, pointer, groups) {
        super(document, pointer, groups);
        this.context = {};
      }
      /** overload the original json with duration information */
      json(opts = {}) {
        return this.map(m => {
          const json = m.toView().json(opts)[0] || {};
          if (opts && opts.duration !== false) {
            json.duration = parse(m);
          }
          return json
        }, [])
      }
      /** easy getter for the time */
      get(options) {
        const arr = [];
        this.forEach(doc => {
          const res = parse(doc);
          arr.push(res);
        });
        if (typeof options === 'number') {
          return arr[options]
        }
        return arr
      }
    }

    /** phrases like '2 months' */
    View.prototype.durations = function (n) {
      let m = this.match('half? (#Value+|a|an) #Duration (and a half|and? #Value+ #Duration)?');

      // not 'in 20 minutes'
      m = m.notIf('#DateShift');

      if (typeof n === 'number') {
        m = m.eq(n);
      }
      return new Durations(this.document, m.pointer)
    };
  };

  const api = function (View) {
    api$2(View);
    api$1(View);
    addDurations(View);
  };

  //ambiguous 'may' and 'march'
  // const preps = '(in|by|before|during|on|until|after|of|within|all)' //6
  // const thisNext = '(last|next|this|previous|current|upcoming|coming)' //2
  const sections$1 = '(start|end|middle|starting|ending|midpoint|beginning)'; //2
  // const seasons = '(spring|summer|winter|fall|autumn)'

  //ensure a year is approximately typical for common years
  //please change in one thousand years
  const tagYear = (m, reason) => {
    if (m.found !== true) {
      return
    }
    m.forEach((p) => {
      const str = p.text('reduced');
      const num = parseInt(str, 10);
      if (num && num > 1000 && num < 3000) {
        p.tag('Year', reason);
      }
    });
  };
  //same, but for less-confident values
  const tagYearSafe = (m, reason) => {
    if (m.found !== true) {
      return
    }
    m.forEach((p) => {
      const str = p.text('reduced');
      const num = parseInt(str, 10);
      if (num && num > 1900 && num < 2060) {
        p.tag('Year', reason);
      }
    });
  };

  const tagDates = function (doc) {

    doc
      .match('(march|april|may) (and|to|or|through|until)? (march|april|may)')
      .tag('Date')
      .match('(march|april|may)')
      .tag('Month', 'march|april|may');
    // april should almost-always be a date
    // doc.match('[april] !#LastName?', 0).tag('Month', 'april')


    //year/cardinal tagging
    const cardinal = doc.if('#Cardinal');
    if (cardinal.found === true) {
      let v = cardinal.match(`#Date #Value [#Cardinal]`, 0);
      tagYear(v, 'date-value-year');
      //scoops up a bunch
      v = cardinal.match(`#Date [#Cardinal]`, 0);
      tagYearSafe(v, 'date-year');
      //middle of 1999
      v = cardinal.match(`${sections$1} of [#Cardinal]`);
      tagYearSafe(v, 'section-year');
      //feb 8 2018
      v = cardinal.match(`#Month #Value [#Cardinal]`, 0);
      tagYear(v, 'month-value-year');
      //feb 8 to 10th 2018
      v = cardinal.match(`#Month #Value to #Value [#Cardinal]`, 0);
      tagYear(v, 'month-range-year');
      //in 1998
      v = cardinal.match(`(in|of|by|during|before|starting|ending|for|year|since) [#Cardinal]`, 0);
      tagYear(v, 'in-year-1');
      //q2 2009
      v = cardinal.match('(q1|q2|q3|q4) [#Cardinal]', 0);
      tagYear(v, 'in-year-2');
      //2nd quarter 2009
      v = cardinal.match('#Ordinal quarter of? [#Cardinal]', 0);
      tagYear(v, 'in-year-3');
      //in the year 1998
      v = cardinal.match('the year [#Cardinal]', 0);
      tagYear(v, 'in-year-4');
      //it was 1998
      v = cardinal.match('it (is|was) [#Cardinal]', 0);
      tagYearSafe(v, 'in-year-5');
      //'june of 98' - a two-digit year
      v = cardinal.match('(#Month|#Season) of? [#Cardinal]', 0);
      if (v.found) {
        v.forEach((p) => {
          const num = parseInt(p.text('reduced'), 10);
          if (num >= 32 && num < 100) {
            p.tag('Year', 'two-digit-year');
          }
        });
      }
      // re-tag this part
      cardinal.match(`${sections$1} of #Year`).tag('Date');
      //between 1999 and 1998
      const m = cardinal.match('between [#Cardinal] and [#Cardinal]');
      tagYear(m.groups('0'), 'between-year-and-year-1');
      tagYear(m.groups('1'), 'between-year-and-year-2');
    }

    //'2020' bare input
    const m = doc.match('^/^20[0-5][0-9]$/$');
    tagYearSafe(m, '2020-ish');

    return doc
  };

  // 3-4 can be a time-range, sometimes
  const tagTimeRange = function (m, reason) {
    if (m.found) {
      m.tag('Date', reason);
      const nums = m.numbers().lessThan(31).ifNo('#Year');
      nums.tag('#Time', reason);
    }
  };

  //
  const timeTagger = function (doc) {

    const date = doc.if('#Date');
    if (date.found) {
      // ==time-ranges=
      //   --number-ranges--
      const range = date.if('#NumberRange');
      if (range.found) {
        // 3-4 on tuesday
        let m = range.match('[#NumberRange+] (on|by|at)? #WeekDay', 0);
        tagTimeRange(m, '3-4-tuesday');
        // 3-4 on march 2nd
        m = range.match('[#NumberRange+] (on|by|at)? #Month #Value', 0);
        tagTimeRange(m, '3-4 mar 3');
        // 3-4pm
        m = range.match('[#NumberRange] to (#NumberRange && #Time)', 0);
        tagTimeRange(m, '3-4pm');
        // 3pm-5
        m = range.match('(#NumberRange && #Time) to [#NumberRange]', 0);
        tagTimeRange(m, '3pm-4');
      }
      // from 4 to 5 tomorrow
      let m = date.match('(from|between) #Cardinal and #Cardinal (in|on)? (#WeekDay|tomorrow|yesterday)');
      tagTimeRange(m, 'from 9-5 tues');
      // 9 to 5 tomorrow
      m = doc.match('#Cardinal to #Cardinal (#WeekDay|tomorrow|yesterday)');
      tagTimeRange(m, '9-5 tues');
      // from 4 to 5pm
      m = date.match('(from|between) [#NumericValue] (to|and) #Time', 0).tag('Time', '4-to-5pm');
      tagTimeRange(m, 'from 9-5pm');
      // wed from 3 to 4
      m = date.match('(#WeekDay|tomorrow|yesterday) (from|between)? (#Cardinal|#Time) (and|to) (#Cardinal|#Time)');
      tagTimeRange(m, 'tues 3-5');
      // june 5 from 3 to 4
      m = date.match('#Month #Value+ (from|between) [<time>(#Cardinal|#Time) (and|to) (#Cardinal|#Time)]').group('time');
      tagTimeRange(m, 'sep 4 from 9-5');
      // 3pm to 4 on wednesday
      m = date.match('#Time to #Cardinal on? #Date');
      tagTimeRange(m, '3pm-4 wed');
      // 3 to 4pm on wednesday
      m = date.match('#Cardinal to #Time on? #Date');
      tagTimeRange(m, '3-4pm wed');
      // 3 to 4 on wednesday
      m = date.match('#Cardinal to #Cardinal on? (#WeekDay|#Month #Value)');
      tagTimeRange(m, '3-4 wed');
      // 3 to 4 pm
      // m = date.match('^#Cardinal to #Time')
      // tagTimeRange(m, '3 to 4pm')
    }
    return doc
  };

  // abbreviations we can resolve later ('jst', 'nzst'..) -
  // only tagged in an unambiguous context, like '4pm jst'
  const zones = Object.keys(timezones).reduce((h, str) => {
    if (/^[a-z]{2,6}$/.test(str)) {
      h[str] = true;
    }
    return h
  }, {});

  const tagTz = function (doc) {
    // 4pm PST - only tagged if we know the abbreviation
    const m = doc.match('#Time [(#Acronym|#Abbreviation|#Noun)]', 0);
    if (m.found) {
      m.forEach(match => {
        const str = match.text('reduced');
        if (zones[str] === true) {
          match.tag('Timezone', 'tz-abbr');
        }
      });
    }
    // 'utc-5' - the offset splits into its own term
    const off = doc.match('(utc|gmt) #Cardinal');
    if (off.found) {
      off.tag('Timezone', 'tz-offset');
    }
    // ambiguous timezones 'today in EST'
    const inTz = doc.match('#Date in (est|met|ast)');
    if (inTz.found) {
      inTz.tag('#Date #Date Timezone', 'in-est');
    }
  };

  const here = 'fix-tagger';
  //
  const fixUp = function (doc) {
    //fixups
    if (doc.has('#Date')) {
      //first day by monday
      const oops = doc.match('#Date+ by #Date+');
      if (oops.found && !oops.has('^due')) {
        oops.match('^#Date+').unTag('Date', 'by-monday');
      }

      const d = doc.match('#Date+');

      //between june
      if (d.has('^between') && !d.has('and .')) {
        d.unTag('Date', here);
      }
      // log the hours - but keep 'a couple of weeks'
      if (d.has('(minutes|seconds|weeks|hours|days|months)') && !d.has('#Value #Duration') && !d.has('(few|couple)')) {
        d.match('(minutes|seconds|weeks|hours|days|months)').unTag('Date', 'log-hours');
      }
      // about thanksgiving
      if (d.has('about #Holiday')) {
        d.match('about').unTag('#Date', 'about-thanksgiving');
      }
      // the day after next
      d.match('#Date+').match('^the').unTag('Date');
    }
    return doc
  };

  const preps = '(in|by|before|during|on|until|after|of|within|all)'; //6
  const thisNext = '(last|next|this|previous|current|upcoming|coming)'; //2
  const sections = '(start|end|middle|starting|ending|midpoint|beginning|mid)'; //2
  const seasons = '(spring|summer|winter|fall|autumn)';
  const knownDate = '(yesterday|today|tomorrow)';
  const verbSubject = '(#Pronoun|#Plural) (/^(march|may)$/ && !@isTitleCase)';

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
    // quarter to seven
    {
      match: '(quarter|half) to #Cardinal',
      tag: 'Time',
      reason: 'quarter-to-seven',
    },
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
  ];

  const nets = new WeakMap();

  const doMatches = function (view) {
    const { world } = view;
    let net = nets.get(world);
    if (!net) {
      net = world.methods.one.buildNet(matches, world);
      nets.set(world, net);
    }
    view.sweep(net);
  };

  // run each of the taggers
  const compute = function (view) {
    view.cache();
    doMatches(view);
    doMatches(view); // do it twice
    tagDates(view);
    timeTagger(view);
    tagTz(view);
    fixUp(view);
    view.uncache();

    // sorry, one more - twice, to chain '2 years, 4 months and 5 days ago'
    if (view.has('#DateShift')) {
      for (let i = 0; i < 2; i += 1) {
        view.match('#Cardinal+ #Duration and? #DateShift').tag('DateShift', 'three days before');
        view.match('#DateShift and #Cardinal+ #Duration').tag('DateShift', 'three days and two weeks');
      }
    }
    // view.match('in #Adverb #DateShift').tag('Date', 'in-around-2-weeks')

    return view
  };

  var compute$1 = {
    dates: compute
  };

  var tags = {
    // Calendar tags and their exclusions are supplied by core.
    // 'two weeks before'
    DateShift: {
      is: 'Date',
      not: ['Timezone', 'Holiday'],
    },
  };

  // resolvable, but too ambiguous to add to the tagging lexicon -
  // these are only recognized as timezones by their context (like '4pm sgt')
  var falsePositives = [
    'akdt',
    'akst',
    'almt',
    'amt',
    'art',
    'ast',
    'australia central west',
    'australia central',
    'australia east',
    'australia west',
    'bot',
    'brasilia',
    'brasília',
    'brt',
    'cat',
    'central',
    'chst',
    'cot',
    'cuba',
    'easst',
    'eastern',
    'eat',
    'egypt',
    'est',
    'etc',
    'gb',
    'greenwich',
    'gst',
    'hkt',
    'iceland',
    'ict',
    'idt',
    'iran',
    'iranian',
    'irdt',
    'ireland',
    'irkt',
    'irst',
    'israel',
    'israeli',
    'ist',
    'jamaica',
    'japan',
    'jst',
    'krat',
    'libya',
    'met',
    'mht',
    'mountain',
    'mut',
    'mvt',
    'myt',
    'ndt',
    'nst',
    'nzdt',
    'nzst',
    'pacific',
    'pet',
    'pgt',
    'pkt',
    'poland',
    'portugal',
    'pyst',
    'pyt',
    'russian',
    'sast',
    'sgt',
    'singapore',
    'south african',
    'south east asia',
    'southern africa',
    'sst',
    'summer',
    'trt',
    'turkey',
    'uae',
    'universal',
    'uzt',
    'vet',
    'vlat',
    'wat',
    'wet',
    'wib',
    'wita',
  ];

  var dates = [
    'weekday',

    'summer',
    'winter',
    'autumn',

    // 'some day',
    // 'one day',
    'all day',
    // 'some point',

    'eod',
    'eom',
    'eoy',
    'standard time',
    'daylight time',
    'tommorrow',
  ];

  var durations = [
    'centuries',
    'century',
    'day',
    'days',
    'decade',
    'decades',
    'hour',
    'hours',
    'hr',
    'hrs',
    'millisecond',
    'milliseconds',
    'minute',
    'minutes',
    'min',
    'mins',
    'month',
    'months',
    'seconds',
    'sec',
    'secs',
    'week end',
    'week ends',
    'weekend',
    'weekends',
    'week',
    'weeks',
    'wk',
    'wks',
    'year',
    'years',
    'yr',
    'yrs',
    'quarter',
    // 'quarters',
    'qtr',
    'qtrs',
    'season',
    'seasons',
  ];

  var holidays = [
    'all hallows eve',
    'all saints day',
    'all sts day',
    'april fools',
    'armistice day',
    'australia day',
    'bastille day',
    'boxing day',
    'canada day',
    'christmas eve',
    'christmas',
    'cinco de mayo',
    'day of the dead',
    'dia de muertos',
    'dieciseis de septiembre',
    'emancipation day',
    'grito de dolores',
    'groundhog day',
    'halloween',
    'harvey milk day',
    'inauguration day',
    'independence day',
    'independents day',
    'juneteenth',
    'labour day',
    'labor day',
    'national freedom day',
    'national nurses day',
    'new years eve',
    'new years',
    'purple heart day',
    'remembrance day',
    'rememberance day',
    'rosa parks day',
    'saint andrews day',
    'saint patricks day',
    'saint stephens day',
    'saint valentines day',
    'st andrews day',
    'st patricks day',
    'st stephens day',
    'st valentines day',
    'valentines day',
    'valentines',
    'veterans day',
    'victoria day',
    'womens equality day',
    'xmas',
    // Fixed religious and cultural holidays
    // Catholic + Christian
    'epiphany',
    'orthodox christmas day',
    'orthodox new year',
    'assumption of mary',
    'all souls day',
    'feast of the immaculate conception',
    'feast of our lady of guadalupe',

    // Kwanzaa
    'kwanzaa',
    // Pagan / metal 🤘
    'imbolc',
    'beltaine',
    'lughnassadh',
    'samhain',
    'martin luther king day',
    'mlk day',
    'presidents day',
    'mardi gras',
    'tax day',
    'commonwealth day',
    'mothers day',
    'memorial day',
    'fathers day',
    'columbus day',
    'indigenous peoples day',
    'canadian thanksgiving',
    'election day',
    'thanksgiving',
    't day',
    'turkey day',
    'black friday',
    'cyber monday',
    // Astronomical religious and cultural holidays
    'ash wednesday',
    'palm sunday',
    'maundy thursday',
    'good friday',
    'holy saturday',
    'easter',
    'easter sunday',
    'easter monday',
    'orthodox good friday',
    'orthodox holy saturday',
    'orthodox easter',
    'orthodox easter monday',
    'ascension day',
    'pentecost',
    'whitsunday',
    'whit sunday',
    'whit monday',
    'trinity sunday',
    'corpus christi',
    'advent',
    // Jewish
    'tu bishvat',
    'tu bshevat',
    'purim',
    'passover',
    'yom hashoah',
    'lag baomer',
    'shavuot',
    'tisha bav',
    'rosh hashana',
    'yom kippur',
    'sukkot',
    'shmini atzeret',
    'simchat torah',
    'chanukah',
    'hanukkah',
    // Muslim
    'isra and miraj',
    'lailat al qadr',
    'eid al fitr',
    'id al fitr',
    'eid ul fitr',
    'ramadan',
    'eid al adha',
    'muharram',
    'the prophets birthday',
    'ostara',
    'march equinox',
    'vernal equinox',
    'litha',
    'june solstice',
    'june solistice',
    'summer solstice',
    'summer solistice',
    'mabon',
    'september equinox',
    'fall equinox',
    'autumnal equinox',
    'yule',
    'december solstice',
    'winter solstice',
    // Additional important holidays
    'chinese new year',
    'diwali',
  ];

  var times = [
    'noon',
    'midnight',
    'morning',
    'tonight',
    'evening',
    'afternoon',
    'breakfast time',
    'lunchtime',
    'lunch time',
    'dinnertime',
    'dinner time',
    'midday',
    'eod',
    'oclock',
    'at night',
    // 'now',
    // 'night',
    // 'sometime',
    // 'all day',
  ];

  const lex = {
    'a couple': 'Value',
    thur: 'WeekDay',
    thurs: 'WeekDay',
  };
  const add = function (arr, tag) {
    arr.forEach(str => {
      lex[str] = tag;
    });
  };
  // tag most timezone words - the ambiguous ones need context, and stay out of the lexicon
  const skipTz = new Set(falsePositives);
  add(Object.keys(timezones).filter(str => !skipTz.has(str)), 'Timezone');
  add(dates, 'Date');
  add(durations, 'Duration');
  add(holidays, 'Holiday');
  add(times, 'Time');

  var regex = [
    // 30sec
    [/^[0-9]+(min|sec|hr)s?$/i, 'Duration', '30min'],
    // 30d - two digits, to avoid '3d'/'4d'
    [/^[0-9]{2,}ds?$/i, 'Duration', '30d'],
    // 2012-06
    [/^[0-9]{4}-[0-9]{2}$/, 'Date', '2012-06'],
    // 13h30
    [/^[0-9]{2}h[0-9]{2}$/i, 'Time', '13h30'],
    // utc-5, gmt+9
    [/^(utc|gmt)[-+][0-9]{1,2}$/i, 'Timezone', 'utc-5'],
    // @4:30
    [/^@[0-9]+:[0-9]{2}$/, 'Time', '@5:30'],
    // 03/02
    [/^(?:0[1-9]|[12]\d|3[01])\/(?:0[1-9]|[12]\d|3[01])$/, 'Date', '03/02'],
    // iso-time
    // [/^[0-9]{4}[:-][0-9]{2}[:-][0-9]{2}T[0-9]/i, 'Time', 'iso-time-tag']

  ];

  var version = '3.12.0';

  /* eslint-disable no-console */

  const fmt = iso => (iso ? Xt(iso).format('{nice-day} {year}') : '-');

  const debug = function (view) {
    view.dates().forEach(m => {
      const res = m.dates().get()[0];

      console.log('\n────────');
      m.debug('highlight');

      let msg = '';
      if (res && res.start) {
        msg = '   ' + magenta(fmt(res.start));
      }
      if (res && res.end) {
        msg += dim('   →   ') + cyan(fmt(res.end));
      }
      console.log(msg + '\n');
    });
  };

  var plugin = {
    tags,
    words: lex,
    compute: compute$1,
    api,
    mutate: world => {
      // add our regexes
      world.model.two.regexText ||= [];
      world.model.two.regexText = world.model.two.regexText.concat(regex);
      // add our debug('dates') method
      world.methods.one.debug ||= {};
      world.methods.one.debug.dates = debug;
    },
    hooks: ['dates'],
    version,
  };

  return plugin;

}));
