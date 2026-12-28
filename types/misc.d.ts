import type nlp from './one.d.ts'
import type View from './view/one.d.ts'

export type Document = Term[][]

export type Pointer = [n?: number, start?: number, end?: number, startId?: string, endId?: string]

export type outMethods =
  'text' | 'normal' | 'root' | 'machine' | 'reduced' | 'hash' | 'md5' | 'spec' | 'best-tag' |
  'array' | 'terms' | 'freq' | 'frequency' | 'topk' | 'tags' | 'json' | 'offset' | 'offsets' | 'debug'

export type Groups = object

/** named formats accepted by View.text() */
export type TextFormat = 'text' | 'normal' | 'machine' | 'root' | 'implicit' | 'clean' | 'reduced'

export interface TextOptions {
  /** term property to render */
  form?: 'text' | 'normal' | 'machine' | 'root' | 'implicit' | (string & {})
  /** 'some' normalizes whitespace around terms */
  whitespace?: 'some' | (string & {})
  /** 'some' normalizes punctuation around terms */
  punctuation?: 'some' | (string & {})
  /** preserve leading and trailing whitespace */
  keepSpace?: boolean
  /** preserve punctuation around terms */
  keepPunct?: boolean
  /** preserve punctuation at the start and end of the view */
  keepEndPunct?: boolean
  /** lowercase the rendered text */
  lowerCase?: boolean
  /** trim the rendered text */
  cleanWhitespace?: boolean
}

export interface Term {
  text: string
  pre: string
  post: string
  normal: string
  /** expanded word of a contraction (inserted terms have empty text), also set by typeahead and contract() */
  implicit?: string
  /** looser normalized form used for matching, usually set only when it differs from normal */
  machine?: string

  // in /two
  tags?: Set<string>
  /** base form from compute('root'), only when it differs from normal */
  root?: string
  index?: [n?: number, start?: number]
  id?: string
  chunk?: string | null
  dirty?: boolean

  // other things you may find...
  syllables?: string[]
}

// possible values to .json()
export interface JsonProps {
  /**  a perfect copy of the input text */
  text?: boolean
  /** normalized whitespace, case, unicode, punctuation */
  normal?: boolean
  /** lowercase, trimmed, contractions expanded. */
  reduced?: boolean
  /** cleanup whitespace */
  trim?: boolean
  /** character-position where this begins */
  offset?: boolean
  /** frequency of this match in the document */
  count?: boolean
  /**  remove duplicate results*/
  unique?: boolean
  /** starting term # in document */
  index?: boolean
  /** universal part-of-speech tag of each term, from compute('universal') */
  universal?: boolean
  /** options for each term */
  terms?: {
    text?: boolean
    normal?: boolean
    clean?: boolean
    implicit?: boolean
    tags?: boolean
    whitespace?: boolean
    id?: boolean
    offset?: boolean
    bestTag?: boolean
  }
}

/** character position of a result or term */
export interface JsonOffset {
  index: number
  start: number
  length: number
}

/** structured term returned by .json() */
export interface JsonTerm {
  text: string
  pre: string
  post: string
  normal: string
  tags: string[]
  /** universal part-of-speech tag, after compute('universal') */
  universal?: string
  /** additional term metadata */
  [key: string]: any
}

/** structured match returned by .json() */
export interface JsonResult {
  /** present by default; missing with { text: false } */
  text: string
  /** one entry per term; present by default */
  terms: JsonTerm[]
  /** one universal tag per term; with { universal: true } */
  universal?: string[]
  /** additional result metadata */
  [key: string]: any
}

// a key-value object of words, terms
export interface Lexicon {
  [key: string]: string
}

/** one tag's inheritance, exclusions, and aliases */
export interface TagDefinition {
  is?: string | null
  /** @deprecated Alias of is; only truthy values override is, so null cannot clear it. */
  isA?: string
  not?: string | readonly string[] | null
  /** @deprecated Alias of not; only truthy values override not, so [] replaces it. */
  notA?: string | readonly string[]
  also?: string | readonly string[] | null
  alias?: string | null
  aliases?: string | null | readonly (string | null | undefined)[]
  /** Ignored on input; children are rebuilt from is and also. */
  children?: string | readonly string[] | null
}

/** preserve a caller's tag-map shape while checking each definition */
export type TagMap<S> = {
  [K in keyof S]: unknown extends S[K]
    ? S[K]
    : S[K] extends (...args: any[]) => any
      ? S[K]
      : TagDefinition | null | undefined
}

/** tag names mapped to their definitions */
export interface TagSet {
  [tag: string]: TagDefinition | null | undefined
}

/** constructable View class handed to plugin api() callbacks */
export interface PluginView<V = View> {
  new (...args: any[]): V
  /** the View's methods, plus any a plugin adds */
  prototype: V & { [method: string]: any }
}

/** library internals handed to plugin mutate() callbacks */
export interface World {
  methods: { [key: string]: any }
  model: { [key: string]: any }
  compute: { [key: string]: any }
  hooks: string[]
}

/** the forms extend() reads from a plugin's irregulars */
export interface IrregularForms {
  pastTense?: string
  presentTense?: string
  gerund?: string
  comparative?: string
  superlative?: string
}

/** notification after replacement terms have been inserted */
export type ReplaceHook = (change: { oldTerms: Term[]; newTerms: Term[]; document: Document }) => void

export interface Plugin<V = View, N = typeof nlp> {
  methods?: object
  model?: object
  compute?: object
  hooks?: string[]
  tags?: object
  words?: object
  frozen?: { [key: string]: string }
  /** irregular verb and adjective forms, by infinitive or adjective */
  irregulars?: { [word: string]: IrregularForms }
  onReplace?: ReplaceHook | ReplaceHook[]
  lib?: object
  /** method syntax, so a plugin typed for one build is accepted by the others */
  api?(View: PluginView<V>): void
  /** generic for the same reason; nlp is not checked across builds */
  mutate?: <T extends N = N>(world: World, nlp: T) => void
}

export interface matchOptions {
  fuzzy?: number
  caseSensitive?: boolean
  noRegex?: boolean
}

export interface Match {
  match: string
  /** Required word, #Tag, or %Switch% to use instead of automatic hook selection. */
  hook?: string
  tag?: string | string[]
  unTag?: string | string[]
  group?: string | number
  reason?: string
  freeze?: boolean
  /** Skip the rule in any sentence that has one of these words, #Tags or %Switches%. */
  ifNo?: string | string[]
  /** Drop a result that contains this match. */
  notIf?: string
  /** Only tag when the new tag does not conflict with the terms' current tags. */
  safe?: boolean
}

export interface CompiledMatch extends Omit<Match, 'notIf'> {
  regs: object[]
  fixed?: boolean
  checkFirst: boolean
  startTerm: object | null
  endTerm: object | null
  needs: string[]
  wants: string[]
  minWant: number
  minWords: number
  minLength?: number
  ifNo?: string[]
  notIf?: object[]
}

export interface Net {
  hooks: { [key: string]: CompiledMatch[] | undefined }
  hookOrder?: { [key: string]: number | undefined }
  index?: {
    [key: string]: {
      rule: CompiledMatch
      order: number
      rank: number
      earlier: string[]
      needs?: string[]
      single?: boolean
    }[] | undefined
  }
  always: CompiledMatch[]
  isNet: true
}

export type ParsedMatch = object[]

/** compressed word graph returned by buildTrie() and accepted by View.lookup() */
export interface Trie {
  goNext: Array<{ [word: string]: number } | undefined>
  endAs: Array<number[] | null | undefined>
  failTo: Array<number | undefined>
}

export interface VerboseOptions {
  word?: string
  pattern?: string
}

/** which part of the decision-making nlp.verbose() logs */
export type VerboseMode = 'match' | 'hooks' | 'contractions' | 'tagger' | 'spec'

export interface TypeaheadOptions {
  safe?: boolean
  min?: number
  max?: number
}
