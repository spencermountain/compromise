import nlp from 'compromise/three'
import type { Money, Numbers, NumberUnitInput } from 'compromise/view/three'

type Equal<A, B> = (<T>() => T extends A ? 1 : 2) extends
  (<T>() => T extends B ? 1 : 2) ? true : false
type Expect<T extends true> = T

const numbers = nlp('5 kg and 12 ft').numbers()
const filtered: Numbers = numbers
  .isUnit()
  .isUnit('kg')
  .isUnit(12)
  .isUnit(['kg', 12])
  .isUnit(['kg', 12] as const)
  .isUnit({ kg: true, ft: false })
const unitText: string = numbers.units().text()

const inputs: NumberUnitInput[] = ['kg', 12, ['kg', 12], ['kg', 12] as const, { kg: true }]
type UnitParameters = Expect<Equal<Parameters<Numbers['isUnit']>, [units?: NumberUnitInput]>>
type UnitResult = Expect<Equal<ReturnType<Numbers['isUnit']>, Numbers>>

const money: Money = nlp('$5').money().isUnit({ dollars: true })

// @ts-expect-error object-map values must say whether the unit is enabled
numbers.isUnit({ kg: 1 })
// @ts-expect-error arbitrary objects are not unit-name collections
numbers.isUnit(new Date())

void [filtered, unitText, inputs, money]
type _Checks = UnitParameters | UnitResult
