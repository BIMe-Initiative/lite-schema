// Draft below version 1.0. It may break. © 2026 ChangeAgents AEC Pty Ltd. CC BY 4.0. LITE Schema 0.2.0, release 2, published 12 December 2026.
// A second reader for LITE-S: the part of JSON Schema it reads.
//
// Written from the JSON Schema 2020-12 specification and from the generated
// LITE-S schema files, and from nothing else. It shares no code with the
// application or with the scripts that generate the schema.
//
// It reads a SUBSET of JSON Schema: the keywords the generated files use, listed
// in KEYWORDS below. `survey` walks a whole schema file before anything is
// checked against it and throws on a keyword, a type, a format or a reference
// outside that subset. A keyword it does not read is never passed over quietly.

export const KEYWORDS = {
  // Said about the schema itself; nothing is checked by these.
  notes: ['$schema', '$id', '$comment', 'title', 'description'],
  // Where other schemas sit.
  structure: ['$defs', '$ref'],
  // What a value is checked by.
  checks: ['type', 'const', 'enum', 'pattern', 'format', 'minimum', 'minItems', 'maxItems', 'prefixItems', 'items', 'properties', 'required', 'additionalProperties', 'allOf', 'anyOf', 'if', 'then'],
}
export const TYPES = ['string', 'integer', 'number', 'boolean', 'object', 'array']
export const FORMATS = ['date', 'date-time']
const READ = new Set([...KEYWORDS.notes, ...KEYWORDS.structure, ...KEYWORDS.checks])
const LOCAL = /^#\/\$defs\/([A-Za-z0-9_]+)$/

export class OutsideSubset extends Error {}

const isObject = v => v !== null && typeof v === 'object' && !Array.isArray(v)
const typeOf = v => (v === null ? 'null' : Array.isArray(v) ? 'array' : typeof v === 'number' ? (Number.isInteger(v) ? 'integer' : 'number') : typeof v)
const sameValue = (a, b) => a === b || (typeof a === 'object' && typeof b === 'object' && JSON.stringify(a) === JSON.stringify(b))

/** The name a local reference points at, or null. */
export const refName = node => (isObject(node) && typeof node.$ref === 'string' ? LOCAL.exec(node.$ref)?.[1] || null : null)

/**
 * Walk a whole schema file and throw OutsideSubset at the first thing this reader does not read.
 * Returns the keywords the file uses, counted.
 */
export function survey(root, name = 'schema') {
  const used = {}
  const stop = (where, why) => { throw new OutsideSubset(`${name}${where}: ${why}. This reader reads a subset of JSON Schema and does not guess at the rest.`) }
  const walk = (node, where) => {
    if (node === true) stop(where, 'a schema that is only "true"')
    if (!isObject(node)) stop(where, 'a schema that is not an object')
    for (const [k, v] of Object.entries(node)) {
      if (!READ.has(k)) stop(where, `the keyword "${k}" is outside what it reads`)
      used[k] = (used[k] || 0) + 1
      if (k === '$ref') { const to = typeof v === 'string' && LOCAL.exec(v); if (!to) stop(where, `the reference "${v}" is not to a definition in the same file`); if (!isObject(root.$defs) || !isObject(root.$defs[to[1]])) stop(where, `the reference "${v}" points at nothing`) }
      if (k === 'type' && !TYPES.includes(v)) stop(where, `the type ${JSON.stringify(v)} is outside what it reads (one of ${TYPES.join(', ')})`)
      if (k === 'format' && !FORMATS.includes(v)) stop(where, `the format "${v}" is outside what it reads (${FORMATS.join(', ')})`)
      if (k === 'pattern') { try { new RegExp(v, 'u') } catch { stop(where, `the pattern ${JSON.stringify(v)} is not one it can read`) } }
      if (k === 'additionalProperties' && typeof v !== 'boolean') stop(where, 'additionalProperties is read only as true or false')
      if ((k === 'required' || k === 'enum') && !Array.isArray(v)) stop(where, `${k} is not a list`)
      if ((k === 'minimum' || k === 'minItems' || k === 'maxItems') && typeof v !== 'number') stop(where, `${k} is not a number`)
      if (k === '$defs' || k === 'properties') { if (!isObject(v)) stop(where, `${k} is not an object`); for (const [n, sub] of Object.entries(v)) walk(sub, `${where}/${k}/${n}`) }
      if (k === 'items' || k === 'if' || k === 'then') walk(v, `${where}/${k}`)
      if (k === 'prefixItems') { if (!Array.isArray(v) || !v.length) stop(where, 'prefixItems is not a list of schemas'); v.forEach((sub, i) => walk(sub, `${where}/prefixItems/${i}`)) }
      if (k === 'allOf' || k === 'anyOf') { if (!Array.isArray(v) || !v.length) stop(where, `${k} is not a list of schemas`); v.forEach((sub, i) => walk(sub, `${where}/${k}/${i}`)) }
    }
    if ('then' in node && !('if' in node)) stop(where, '"then" stands without "if"')
  }
  walk(root, '')
  return used
}

// ---- formats -------------------------------------------------------------------------------
// JSON Schema leaves a format to the reader to assert or not. This reader asserts both, as RFC 3339 writes them,
// with the letters T and Z in upper case.
const daysIn = (y, m) => [31, (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0 ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][m - 1]
export function isDate(s) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s)
  return Boolean(m) && +m[2] >= 1 && +m[2] <= 12 && +m[3] >= 1 && +m[3] <= daysIn(+m[1], +m[2])
}
export function isDateTime(s) {
  const m = /^(\d{4}-\d{2}-\d{2})T(\d{2}):(\d{2}):(\d{2})(\.\d+)?(Z|[+-](\d{2}):(\d{2}))$/.exec(s)
  if (!m || !isDate(m[1])) return false
  if (+m[2] > 23 || +m[3] > 59 || +m[4] > 60) return false
  return m[6] === 'Z' || (+m[7] <= 23 && +m[8] <= 59)
}

/**
 * Check a value against a schema of the subset. `root` holds the definitions; `node` is where to start (the root by
 * default). Returns what is wrong, each as { at, says }, where `at` is a path into the value. An empty list is a pass.
 * Call `survey(root)` first: this function trusts that the schema is inside the subset.
 */
export function check(root, value, node = root, at = '') {
  const out = []
  const say = (where, says) => out.push({ at: where, says })
  const sub = (n, v, where) => check(root, v, n, where)
  const key = (where, k) => (where ? `${where}.${k}` : k)

  const to = refName(node)
  if (to) out.push(...sub(root.$defs[to], value, at))

  if (node.type !== undefined) {
    const t = typeOf(value)
    if (!(t === node.type || (node.type === 'number' && t === 'integer'))) { say(at, `is ${t === 'object' || t === 'array' || t === 'integer' ? 'an' : 'a'} ${t}, and ${node.type} is asked for`); return out }
  }
  if ('const' in node && !sameValue(value, node.const)) say(at, `must be ${JSON.stringify(node.const)}`)
  if (node.enum && !node.enum.some(x => sameValue(x, value))) say(at, `${JSON.stringify(value)} is not one of ${node.enum.map(x => JSON.stringify(x)).join(', ')}`)
  if (typeof value === 'string') {
    // One fault, one sentence: a value that is not a date, or not a date and a time, is told that, and not also the
    // form a date or a time is held to from 0.3.0. The form is told where the value is a date and a time.
    const notADate = (node.format === 'date' && !isDate(value)) || (node.format === 'date-time' && !isDateTime(value))
    if (node.pattern !== undefined && !notADate && !new RegExp(node.pattern, 'u').test(value)) say(at, `${JSON.stringify(value)} is not in the form ${node.pattern}`)
    if (node.format === 'date' && !isDate(value)) say(at, `${JSON.stringify(value)} is not a date`)
    if (node.format === 'date-time' && !isDateTime(value)) say(at, `${JSON.stringify(value)} is not a date and a time with its offset`)
  }
  if (typeof value === 'number' && node.minimum !== undefined && value < node.minimum) say(at, `${value} is below ${node.minimum}`)
  if (Array.isArray(value)) {
    if (node.minItems !== undefined && value.length < node.minItems) say(at, `holds ${value.length}, and at least ${node.minItems} is asked for`)
    if (node.maxItems !== undefined && value.length > node.maxItems) say(at, `holds ${value.length}, and at most ${node.maxItems} is asked for`)
    // The first entries, each against the schema at its place (prefixItems), and every entry against items.
    if (node.prefixItems) node.prefixItems.forEach((s, i) => { if (i < value.length) out.push(...sub(s, value[i], `${at}[${i}]`)) })
    if (node.items) value.forEach((x, i) => out.push(...sub(node.items, x, `${at}[${i}]`)))
  }
  if (isObject(value)) {
    for (const k of node.required || []) if (!Object.hasOwn(value, k)) say(key(at, k), 'is missing')
    for (const [k, s] of Object.entries(node.properties || {})) if (Object.hasOwn(value, k)) out.push(...sub(s, value[k], key(at, k)))
    if (node.additionalProperties === false) for (const k of Object.keys(value)) if (!Object.hasOwn(node.properties || {}, k)) say(key(at, k), 'is not a field of this')
  }
  for (const part of node.allOf || []) out.push(...sub(part, value, at))
  if (node.anyOf && !node.anyOf.some(option => sub(option, value, at).length === 0)) {
    const needs = node.anyOf.map(o => (o.required || []).join(' and ')).filter(Boolean)
    say(at, needs.length === node.anyOf.length ? `needs ${needs.join(', or ')}` : 'fits none of the forms it may take')
  }
  if (node.if && sub(node.if, value, at).length === 0 && node.then) out.push(...sub(node.then, value, at))

  const seen = new Set()
  return out.filter(p => { const k = `${p.at}\u0000${p.says}`; if (seen.has(k)) return false; seen.add(k); return true })
}

export const worded = (problems, what) => problems.map(p => `${p.at || what}: ${p.says}`)
