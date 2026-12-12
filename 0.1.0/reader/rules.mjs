// Draft below version 1.0. It may break. © 2026 ChangeAgents AEC Pty Ltd. CC BY 4.0. LITE Schema 0.1.0, release 1, published 12 December 2026.
// A second reader for LITE-S: the written rules a schema cannot state.
//
// Written from the LITE team's notes on the core, the modules and the
// profiles (a version's README gives the core's rules, and its words.json a
// sentence for every rule of the core and between records)
// and from the three files the rules are read from: the module schemas, the
// reference table (references.json) and the rule entries as a package names
// their fields (rules-in-package.json, which also defines the words an entry
// uses). It shares no code with the application or with the scripts that
// generate the schema.
import { refName } from './schema.mjs'

/** What each rule says, in the notes' words. A rule a profile numbers is not here. */
export const RULES = {
  'CR-1': 'No two actors in a package share an id',
  'CR-2': 'Whoever a package names is an actor it carries, and nobody acts for themselves',
  'CR-3': 'An Asset Unit is carried once',
  'CR-4': 'A revision is carried once',
  'CR-5': 'A record or a work reference is only about an Asset Unit the package carries',
  'CR-6': 'A first revision names no predecessor, and a later one names one. A predecessor that is carried is the same record at the number before',
  'CR-7': 'An extension key is used once',
  'CR-8': 'A view does not show a moment later than it was issued, and a message carries no asOf',
  'CR-9': 'No two actors in a package carry one workspace code',
  'CR-10': 'A field that pins a revision names a revision of a record kind that field takes, and a pin gives the code of the record its revision belongs to',
  'CR-11': 'A field that names a record by its code names a record of a kind that field takes',
  'CR-12': 'A field that takes one exact revision is not given a record\'s code in its place',
  'CR-13': 'A relationship has two different ends',
  'CR-14': 'A list of references names each thing once',
  'CR-15': 'Where one field names a record and its partner pins a revision, the revision is of that record, and both or neither are given where both or neither are asked for',
  'CR-16': 'Pins agree along a chain',
  'CR-17': 'The record pointed at is in the state the field asks for',
  'CR-18': 'Where a person is asked for, the Party named is a person',
  'CR-19': 'Where two fields must name the same Party, they do',
  'CR-20': 'A later revision keeps the subject of the one before it',
  'CR-21': 'A record stays within the Asset Units it covers',
  'CR-22': 'The person who writes a link by which one Claim replaces another is the author of the Claim that replaces',
  'CR-23': 'A Claim is replaced by another person\'s Claim, never by its own author\'s',
  'CR-24': 'A Claim is replaced by a Claim of the same kind about the same subject',
  'CR-25': 'Among the links a package carries, a revision is replaced once, and a Claim replaces one Claim',
  'CR-26': 'Where a work reference names the record that relies on it, that revision is carried, under that code',
  'CR-27': 'Where a work reference names the record that relies on it, that record states the same work: one entry of its cited work gives the reference\'s Asset Unit, workspace, Edition, Document export and fingerprint',
  'CR-28': 'A record is carried at each revision number once',
  'CR-29': 'An extension key is used once among the extensions of one revision',
  'CR-30': 'An Asset Unit is not its own parent',
  'CR-31': 'A work reference is carried once: no two give the same Asset Unit, workspace, Edition, Document export and fingerprint for the same relying revision',
  'CR-32': 'Where a work reference cites work of the package\'s own workspace, and the package carries a record under its Edition code or its Document export code, that record is an Edition, or a Document export',
  'CR-33': 'An Accountable Claim\'s or a Finding\'s subject Asset Unit is a unit the package carries, named by its guid',
}
export const CORE_RULES = ['CR-1', 'CR-2', 'CR-3', 'CR-4', 'CR-5', 'CR-6', 'CR-7', 'CR-8', 'CR-9', 'CR-26', 'CR-27', 'CR-28', 'CR-29', 'CR-30', 'CR-31', 'CR-32', 'CR-33']
export const RECORD_RULES = Object.keys(RULES).filter(r => !CORE_RULES.includes(r))

/** The version a core rule is first judged at, as the notes write it. A package is judged by its own version's rules. */
export const CORE_RULES_FROM = { 'CR-27': '0.3.0', 'CR-28': '0.3.0', 'CR-29': '0.3.0', 'CR-30': '0.3.0', 'CR-31': '0.3.0', 'CR-32': '0.3.0', 'CR-33': '0.3.0' }
/** The kinds whose subjectAssetUnit names a unit by its guid, from 0.3.0 (CR-33). */
export const SUBJECT_UNIT_KINDS = ['AccountableClaim', 'Finding']
const numbers = v => (typeof v === 'string' && /^\d+\.\d+\.\d+$/.test(v) ? v.split('.').map(Number) : null)
/** Whether `version` is `from` or later. A version that cannot be read is taken as the latest. */
export function atOrAfter(version, from) {
  const at = numbers(version), f = numbers(from)
  if (!at || !f) return true
  for (let k = 0; k < 3; k++) if (at[k] !== f[k]) return at[k] > f[k]
  return true
}
/** The core's rules for a package of `version`: every rule, less those first judged at a later version. */
export function coreRulesAt(version) {
  return CORE_RULES.filter(r => !CORE_RULES_FROM[r] || atOrAfter(version, CORE_RULES_FROM[r]))
}
/**
 * From 0.3.0 a reference that names a workspace other than the package's own (`issuedFrom.id`) names a revision of
 * that workspace. It is never matched to a revision the package carries, even where the identifiers are the same.
 */
export const LOCAL_PINS_FROM = '0.3.0'
export const pinsAreLocal = version => atOrAfter(version, LOCAL_PINS_FROM)
/** Whether a reference names a workspace other than the package's own. */
export const ofAnotherWorkspace = (pin, own) => isObject(pin) && typeof pin.workspace === 'string' && pin.workspace !== own

const isObject = v => v !== null && typeof v === 'object' && !Array.isArray(v)
const spread = v => (Array.isArray(v) ? v.flatMap(spread) : [v])
const said = v => v !== undefined && v !== null && v !== ''
const alike = (a, b) => JSON.stringify(a) === JSON.stringify(b)
/** The five parts by which a work reference and a statement of cited work name one piece of work. */
const WORK_PARTS = ['assetUnit', 'workspace', 'edition', 'documentExport', 'fingerprint']

/** Every value a dotted path leads to. A list on the way adds nothing to the path, as in the reference table. */
export function valuesAt(value, path) {
  let now = [value]
  for (const k of path ? path.split('.') : []) now = now.flatMap(spread).filter(isObject).map(x => x[k])
  return now.flatMap(spread).filter(said)
}
const only = (value, path) => { const v = valuesAt(value, path); return v.length === 1 ? v[0] : undefined }
/** The lists a path ends at, each on its own, so a repeat inside one list is told from one value in two lists. */
function listsAt(value, path) {
  const keys = path.split('.')
  let now = [value]
  keys.forEach((k, i) => { now = now.flatMap(spread).filter(isObject).map(x => x[k]); if (i === keys.length - 1) now = now.filter(Array.isArray) })
  return now
}

class Tally {
  constructor(names) { this.rules = Object.fromEntries(names.map(n => [n, { judged: 0, broken: [], parts: [] }])) }
  judged(rule, n = 1) { this.rules[rule].judged += n }
  // The sentence is what it always was. `part` says where: the record's place in the package (`index`), the field
  // (`field`), a code or identifier the finding turns on (`names`), and the sentence without the record's name (`says`).
  broken(rule, says, part = {}) { this.rules[rule].broken.push(`${rule}: ${says}`); this.rules[rule].parts.push({ rule, says, ...part }) }
}

// ---- the core's rules, CR-1 to CR-9 and CR-26 to CR-33 ----------------------------------------
// `rules` are the core's rules at the package's version: CR-27 to CR-33 are judged from 0.3.0.
export function judgeCore(p, rules = coreRulesAt(p?.schemaVersion)) {
  const t = new Tally(rules)
  const actors = p.actors || [], records = p.records || [], units = p.assetUnits || [], work = p.workReferences || [], extensions = p.extensions || []

  const ids = new Set()
  for (const a of actors) { t.judged('CR-1'); if (ids.has(a.id)) t.broken('CR-1', `two actors are both called "${a.id}"`, { field: 'actors', names: a.id }); ids.add(a.id) }

  const named = (id, where, at = where) => { t.judged('CR-2'); if (!ids.has(id)) t.broken('CR-2', `${where} names "${id}", and the package carries no actor of that id`, { field: at, names: id }) }
  if (p.issuedBy !== undefined) named(p.issuedBy, 'issuedBy')
  ;(p.sentTo || []).forEach((r, i) => named(r.actor, `sentTo[${i}].actor`))
  records.forEach((r, i) => { if (r.by !== undefined) named(r.by, `records[${i}].by`, `records[${i}].by`) })
  for (const a of actors) if (a.actingFor !== undefined) { named(a.actingFor, `the actor "${a.id}", in actingFor,`, 'actors'); if (a.actingFor === a.id) t.broken('CR-2', `the actor "${a.id}" acts for itself`, { field: 'actors', names: a.id }) }

  const guids = new Set()
  for (const u of units) { t.judged('CR-3'); if (guids.has(u.guid)) t.broken('CR-3', `the Asset Unit ${u.guid} is carried twice`, { field: 'assetUnits', names: u.guid }); guids.add(u.guid) }
  if (rules.includes('CR-30')) units.forEach((u, i) => { t.judged('CR-30'); if (u.partOf !== undefined && u.partOf === u.guid) t.broken('CR-30', `the Asset Unit ${u.guid} is named as its own parent`, { field: `assetUnits[${i}].partOf`, names: u.guid }) })

  const byRevision = new Map()
  records.forEach((r, i) => { t.judged('CR-4'); if (byRevision.has(r.revisionId)) t.broken('CR-4', `records[${i}]: the revision ${r.revisionId} is carried twice`, { index: i, field: 'revisionId', outside: true, says: `the revision ${r.revisionId} is carried twice` }); else byRevision.set(r.revisionId, r) })

  records.forEach((r, i) => { for (const g of r.about || []) { t.judged('CR-5'); if (!guids.has(g)) t.broken('CR-5', `records[${i}] is about the Asset Unit ${g}, which the package does not carry`, { index: i, field: 'about', outside: true, names: g, says: `is about the Asset Unit ${g}, which the package does not carry` }) } })
  // CR-33: from 0.3.0, a Claim's or a Finding's subject Asset Unit is a unit the package carries, by its guid.
  if (rules.includes('CR-33')) records.forEach((r, i) => {
    const subject = r.body?.subjectAssetUnit
    if (!SUBJECT_UNIT_KINDS.includes(String(r.kind).split(':')[1]) || typeof subject !== 'string') return
    t.judged('CR-33')
    if (!guids.has(subject)) t.broken('CR-33', `records[${i}] ${r.code} names the Asset Unit ${subject} as its subject, and the package carries no unit of that guid`, { index: i, field: 'subjectAssetUnit', names: subject, says: `names the Asset Unit ${subject} as its subject, and the package carries no unit of that guid` })
  })
  work.forEach((w, i) => { t.judged('CR-5'); if (!guids.has(w.assetUnit)) t.broken('CR-5', `workReferences[${i}] names the Asset Unit ${w.assetUnit}, which the package does not carry`, { field: `workReferences[${i}].assetUnit`, names: w.assetUnit }) })

  records.forEach((r, i) => {
    t.judged('CR-6')
    if (r.rev === 1 && r.predecessor !== undefined) t.broken('CR-6', `records[${i}] is a first revision and names a predecessor`, { index: i, field: 'predecessor', outside: true, says: 'is a first revision and names a predecessor' })
    if (r.rev > 1 && r.predecessor === undefined) t.broken('CR-6', `records[${i}] is revision ${r.rev} and names no predecessor`, { index: i, field: 'rev', outside: true, says: `is revision ${r.rev} and names no predecessor` })
    const before = r.predecessor !== undefined ? byRevision.get(r.predecessor) : undefined
    if (!before) return
    if (before.code !== r.code || before.kind !== r.kind) t.broken('CR-6', `records[${i}] follows a revision of another record`, { index: i, field: 'predecessor', outside: true, says: 'follows a revision of another record' })
    if (before.rev + 1 !== r.rev) t.broken('CR-6', `records[${i}] is revision ${r.rev} and follows revision ${before.rev}`, { index: i, field: 'rev', outside: true, says: `is revision ${r.rev} and follows revision ${before.rev}` })
  })

  const keys = new Set()
  for (const e of extensions) { t.judged('CR-7'); if (keys.has(e.key)) t.broken('CR-7', `the extension key ${e.key} is used twice`, { field: 'extensions', names: e.key }); keys.add(e.key) }

  // CR-28: one record, one revision at each number. Two entries of one revision are CR-4's.
  if (rules.includes('CR-28')) {
    const atNumber = new Map()
    records.forEach((r, i) => {
      t.judged('CR-28')
      const k = `${r.code}\u0000${r.rev}`, first = atNumber.get(k)
      if (first && first.revisionId !== r.revisionId) t.broken('CR-28', `records[${i}]: the record ${r.code} is carried at revision ${r.rev} twice, under two revision identifiers`, { index: i, field: 'rev', outside: true, names: r.code, says: `is carried at revision ${r.rev} twice, under two revision identifiers` })
      if (!first) atNumber.set(k, r)
    })
  }
  // CR-29: an extension key once among one revision's extensions.
  if (rules.includes('CR-29')) records.forEach((r, i) => {
    const seen = new Set()
    for (const e of Array.isArray(r.extensions) ? r.extensions : []) { t.judged('CR-29'); if (seen.has(e.key)) t.broken('CR-29', `records[${i}]: the extension key ${e.key} is used twice on one revision`, { index: i, field: 'extensions', outside: true, names: e.key, says: `uses the extension key ${e.key} twice` }); seen.add(e.key) }
  })

  t.judged('CR-8')
  if (p.kind === 'message' && p.asOf !== undefined) t.broken('CR-8', 'a message states one act at one time and carries no asOf', { field: 'asOf' })
  if (p.kind === 'view' && p.asOf !== undefined && Date.parse(p.asOf) > Date.parse(p.issuedOn)) t.broken('CR-8', 'a view shows a moment later than it was issued', { field: 'asOf' })

  const codes = new Set()
  for (const a of actors) if (a.code !== undefined) { t.judged('CR-9'); if (codes.has(a.code)) t.broken('CR-9', `two actors carry the workspace code ${a.code}`, { field: 'actors', names: a.code }); codes.add(a.code) }

  const own = p.issuedFrom?.id
  const local = pinsAreLocal(p.schemaVersion)
  work.forEach((w, i) => {
    if (!w.reliedOnBy) return
    t.judged('CR-26')
    // From 0.3.0 a record of another workspace is never one this package carries.
    if (local && ofAnotherWorkspace(w.reliedOnBy, own)) { t.broken('CR-26', `workReferences[${i}] is relied on by a revision of another workspace, which the package does not carry`, { field: `workReferences[${i}].reliedOnBy.workspace`, names: w.reliedOnBy.workspace }); return }
    const r = byRevision.get(w.reliedOnBy.revisionId)
    if (!r) t.broken('CR-26', `workReferences[${i}] is relied on by a revision the package does not carry`, { field: `workReferences[${i}].reliedOnBy` })
    else if (r.code !== w.reliedOnBy.code) t.broken('CR-26', `workReferences[${i}] names a revision of the record ${r.code} and calls it ${w.reliedOnBy.code}`, { field: `workReferences[${i}].reliedOnBy`, names: w.reliedOnBy.code })
    else if (rules.includes('CR-27')) {
      // CR-27: one entry of the record's cited work gives the five parts the reference gives. One way only.
      t.judged('CR-27')
      const stated = (Array.isArray(r.body?.citedWork) ? r.body.citedWork : []).map(c => c?.stated).filter(isObject)
      if (!stated.length) t.broken('CR-27', `workReferences[${i}] is relied on by the record ${r.code}, which states no work it cites`, { field: `workReferences[${i}].reliedOnBy`, names: r.code })
      else if (!stated.some(s => WORK_PARTS.every(k => alike(s[k], w[k])))) t.broken('CR-27', `workReferences[${i}] is relied on by the record ${r.code}, and no work it cites is stated with the same Asset Unit, workspace, Edition, Document export and fingerprint`, { field: `workReferences[${i}]`, names: r.code })
    }
  })

  // CR-31: a work reference once. Two that give the same five parts for the same relying revision, or both for none,
  // say one thing twice.
  if (rules.includes('CR-31')) {
    const given = new Map()
    work.forEach((w, i) => {
      t.judged('CR-31')
      const by = isObject(w.reliedOnBy) ? [w.reliedOnBy.code, w.reliedOnBy.revisionId, w.reliedOnBy.workspace ?? null] : null
      const k = JSON.stringify([...WORK_PARTS.map(x => w[x] ?? null), by])
      if (given.has(k)) t.broken('CR-31', `workReferences[${i}] gives the same work as workReferences[${given.get(k)}], for the same record`, { field: `workReferences[${i}]` })
      else given.set(k, i)
    })
  }
  // CR-32: a work reference's codes, where they are the package's own workspace's and name a record it carries, name
  // an Edition and a Document export. A code of another workspace names nothing here.
  if (rules.includes('CR-32')) {
    const byCode = new Map()
    for (const r of records) { if (!byCode.has(r.code)) byCode.set(r.code, []); byCode.get(r.code).push(r) }
    const classOf = r => String(r.kind).split(':')[1]
    work.forEach((w, i) => {
      if (w.workspace !== own) return
      for (const [field, cls, word] of [['edition', 'Edition', 'an Edition'], ['documentExport', 'DocumentExport', 'a Document export']]) {
        const carried = byCode.get(w[field])
        if (!carried) continue
        t.judged('CR-32')
        if (!carried.some(r => classOf(r) === cls)) t.broken('CR-32', `workReferences[${i}] gives ${w[field]} as its ${field === 'edition' ? 'Edition' : 'Document export'}, and the package carries ${w[field]} as a ${classOf(carried[0])}, not ${word}`, { field: `workReferences[${i}].${field}`, names: w[field] })
      }
    })
  }
  return t.rules
}

// ---- the references in a body ---------------------------------------------------------------------
// Every reference to a revision a body holds, with the path that leads to it. A reference is a field the module's
// schema types as a RevisionReference, or a list of them. A value the schema does not type as one is not read as
// one, whatever it looks like.
export function referencesIn(root, cls, body) {
  const out = []
  const walk = (node, value, path) => {
    let now = node
    for (let i = 0; now && i < 8 && refName(now) && refName(now) !== 'RevisionReference'; i++) now = root.$defs[refName(now)]
    if (Array.isArray(value)) return value.forEach(x => walk(now?.items, x, path))
    if (!isObject(value)) return
    if (refName(now) === 'RevisionReference') return out.push({ path, code: value.code, revisionId: value.revisionId, ...(value.workspace !== undefined ? { workspace: value.workspace } : {}) })
    for (const [k, v] of Object.entries(value)) if (Object.hasOwn(now?.properties || {}, k)) walk(now.properties[k], v, path ? `${path}.${k}` : k)
  }
  walk(root.$defs[cls], body, '')
  return out
}

/**
 * The body as the rules between records and a key's rules read it, from 0.3.0: each reference the schema types as one
 * that names another workspace than `own` keeps its code and its workspace, and its revision identifier is said as that
 * workspace's, so it never matches a revision the package carries. The body itself is not changed.
 */
export function localBody(root, cls, body, own) {
  const walk = (node, value) => {
    let now = node
    for (let i = 0; now && i < 8 && refName(now) && refName(now) !== 'RevisionReference'; i++) now = root.$defs[refName(now)]
    if (Array.isArray(value)) return value.map(x => walk(now?.items, x))
    if (!isObject(value)) return value
    if (refName(now) === 'RevisionReference') return ofAnotherWorkspace(value, own) ? { ...value, revisionId: `${value.revisionId} of the workspace ${value.workspace}` } : value
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, Object.hasOwn(now?.properties || {}, k) ? walk(now.properties[k], v) : v]))
  }
  return walk(root.$defs[cls], body)
}

// ---- the rules between records, CR-10 to CR-25 ------------------------------------------------
/**
 * `records` are { index, kind (module and class), code, revisionId, rev, predecessor, body, references }.
 * `table` is references.json and `rules` is rules-in-package.json. Both name every field as a package holds it,
 * and rules-in-package.json defines each word an entry uses under `words`; the readings below follow it.
 */
export function judgeRecords(records, table, rules) {
  const t = new Tally(RECORD_RULES)
  const byRevision = new Map(records.map(r => [r.revisionId, r]))
  const byCode = new Map()
  for (const r of records) { if (!byCode.has(r.code)) byCode.set(r.code, []); byCode.get(r.code).push(r) }
  const classOf = r => r.kind.split(':')[1]
  const fieldsOf = new Map(Object.values(table.types).filter(x => x.kind).map(x => [x.kind, x.fields]))
  const entries = name => { const m = new Map(); for (const e of rules[name] || []) { if (!m.has(e.kind)) m.set(e.kind, []); m.get(e.kind).push(e) } return { of: kind => m.get(kind) || [] } }
  const differ = entries('differ'), pairs = entries('pairs'), agree = entries('agree'), person = entries('person'), same = entries('same'), keeps = entries('keeps'), between = entries('between')
  const repeats = new Set((rules.repeatsAllowed || []).map(e => `${e.kind} ${e.path}`))
  // What text names among what the package carries. An identifier names one revision. A code names a record,
  // and the package may carry several revisions of it.
  const named = v => (typeof v !== 'string' ? [] : byRevision.has(v) ? [byRevision.get(v)] : byCode.get(v) || [])
  const latestOf = list => list.reduce((best, x) => (!best || (x.rev || 0) > (best.rev || 0) ? x : best), null)
  const when = (e, body) => Object.entries(e.when || {}).every(([k, v]) => only(body, k) === v)
  // Where the text a table field speaks of sits in a package: the field, or one part of the reference it holds.
  const textAt = f => (f.part ? `${f.inPackage}.${f.part}` : f.inPackage)

  for (const r of records) {
    const at = `records[${r.index}] (${r.kind} ${r.code})`
    const body = r.body
    // The sentence names the record first, as it always did; the parts give the record, the field and the rest apart.
    const br = (rule, rest, field, names) => t.broken(rule, `${at} ${rest}`, { index: r.index, field, names, says: rest })

    // CR-10, second half: a reference gives the code of the record its revision belongs to.
    for (const p of r.references) {
      const rev = byRevision.get(p.revisionId)
      if (!rev) continue
      t.judged('CR-10')
      if (rev.code !== p.code) br('CR-10', `${p.path} pins a revision of the record ${rev.code} and calls it ${p.code}`, p.path, p.code)
    }

    // CR-10 to CR-12, from the reference table. A target the package does not carry is not judged, and the kinds a
    // field takes bind only where the table says "kinds": "enforced".
    for (const f of fieldsOf.get(r.kind) || []) {
      const takes = new Set(f.targets.map(x => x.class || x.type))
      const binds = f.kinds === 'enforced' && takes.size > 0
      const list = [...takes].join(' or ')
      for (const v of valuesAt(body, textAt(f))) {
        if (typeof v !== 'string') continue
        if (byRevision.has(v) && f.points.includes('revision')) {
          if (!f.points.includes('record')) t.judged('CR-12')
          if (!binds) continue
          t.judged('CR-10')
          const cls = classOf(byRevision.get(v))
          if (!takes.has(cls)) br('CR-10', `${f.inPackage} pins a revision of a ${cls}, and the field takes ${list}`, f.inPackage, v)
          continue
        }
        const carried = byCode.get(v)
        if (!carried) continue
        if (f.points.includes('record')) {
          if (!binds) continue
          t.judged('CR-11')
          if (!carried.some(x => takes.has(classOf(x)))) br('CR-11', `${f.inPackage} names a ${classOf(carried[0])}, and the field takes ${list}`, f.inPackage, v)
        } else if (f.points.includes('revision')) {
          t.judged('CR-12')
          br('CR-12', `${f.inPackage} takes one exact revision, and is given the record code ${v}`, f.inPackage, v)
        }
      }
      // CR-14: a field whose own value is a list names each thing once.
      if (repeats.has(`${r.kind} ${textAt(f)}`)) continue
      for (const l of listsAt(body, f.inPackage)) {
        const names = l.map(x => (f.part && isObject(x) ? x[f.part] : x)).filter(x => typeof x === 'string')
        if (names.length < 2) continue
        t.judged('CR-14')
        if (new Set(names).size !== names.length) br('CR-14', `${f.inPackage} names one thing twice`, f.inPackage)
      }
    }

    // CR-13
    for (const e of differ.of(r.kind)) {
      const a = only(body, e.a), b = only(body, e.b)
      if (a === undefined || b === undefined) continue
      t.judged('CR-13')
      if (alike(a, b)) br('CR-13', `${e.a} and ${e.b} both name ${a}`, e.a)
    }

    // CR-15
    for (const e of pairs.of(r.kind)) {
      for (const holder of e.within ? valuesAt(body, e.within).filter(isObject) : [body]) {
        const code = only(holder, e.record), revision = only(holder, e.revision)
        const where = `${e.within ? `${e.within}: ` : ''}${e.record} and ${e.revision}`
        if (e.together && (code === undefined) !== (revision === undefined)) { t.judged('CR-15'); br('CR-15', `gives one of ${where} without the other`, e.within || e.record); continue }
        const rev = typeof revision === 'string' ? byRevision.get(revision) : undefined
        if (code === undefined || !rev) continue
        t.judged('CR-15')
        if (rev.code !== code) br('CR-15', `${where} name two different records`, e.within || e.record)
      }
    }

    // CR-16, CR-17 and CR-21: what this record says agrees with the record it points at.
    for (const e of agree.of(r.kind)) {
      const mine = e.mine ? valuesAt(body, e.mine) : null
      if (mine && !mine.length) continue
      const groups = valuesAt(body, e.via).map(named).filter(g => g.length)
      if (!groups.length) continue
      const agrees = target => {
        const where = typeof e.theirs === 'string' ? e.theirs : e.theirs?.[target.kind] ?? e.theirs?.['*']
        const theirs = where === undefined ? [] : valuesAt(target.body, where)
        if (e.test === 'theirs-in') return theirs.length > 0 && theirs.every(v => e.values.includes(v))
        if (!theirs.length) return true
        if (e.test === 'equal') return alike([...mine].map(x => JSON.stringify(x)).sort(), [...theirs].map(x => JSON.stringify(x)).sort())
        if (e.test === 'mine-within-theirs') return mine.every(v => theirs.some(x => alike(x, v)))
        if (e.test === 'theirs-within-mine') return theirs.every(v => mine.some(x => alike(x, v)))
        throw new Error(`rules-in-package.json: this reader does not know the test "${e.test}"`)
      }
      t.judged(e.rule)
      if (!groups.every(g => g.some(agrees))) br(e.rule, e.says, e.mine || e.via)
    }

    // CR-18
    for (const e of person.of(r.kind)) for (const v of valuesAt(body, e.path)) {
      const parties = named(v).filter(x => classOf(x) === 'Party')
      if (!parties.length) continue
      t.judged('CR-18')
      if (!parties.some(x => e.takes.includes(x.body?.kind))) br('CR-18', `${e.path} names a Party that is ${parties[0].body?.kind || 'of no stated kind'}, and the field takes ${e.takes.join(' or ')}`, e.path, v)
    }

    // CR-19
    for (const e of same.of(r.kind)) {
      const a = only(body, e.a), b = only(body, e.b)
      if (a === undefined || b === undefined) continue
      t.judged('CR-19')
      if (!alike(a, b)) br('CR-19', `${e.a} and ${e.b} name two different Parties`, e.a)
    }

    // CR-20
    const before = r.predecessor !== undefined ? byRevision.get(r.predecessor) : undefined
    if (before && before.code === r.code) for (const e of keeps.of(r.kind)) for (const p of e.paths) {
      t.judged('CR-20')
      if (!alike(valuesAt(body, p), valuesAt(before.body, p))) br('CR-20', `changes ${p}, which a later revision keeps`, p)
    }

    // CR-22 to CR-24: the two records a link joins, compared with each other or with the link itself.
    for (const e of between.of(r.kind)) {
      if (!when(e, body)) continue
      const end = p => (p === 'this' ? r : latestOf(named(only(body, p))))
      const a = end(e.a), b = end(e.b)
      if (!a || !b) continue
      t.judged(e.rule)
      const sameAt = p => alike(valuesAt(a.body, p), valuesAt(b.body, p))
      if (e.test === 'equal') { if (!e.paths.every(sameAt)) br(e.rule, e.says, e.a === 'this' ? e.b : e.a) }
      else if (e.test === 'differ') { if (e.paths.every(sameAt)) br(e.rule, e.says, e.a === 'this' ? e.b : e.a) }
      else throw new Error(`rules-in-package.json: this reader does not know the test "${e.test}"`)
    }
  }

  // CR-25: among the links a package carries, each read at its latest carried revision, a value is named once.
  for (const e of rules.once || []) {
    const heads = [...byCode.values()].map(latestOf).filter(x => x.kind === e.kind && when(e, x.body))
    for (const p of e.paths) {
      if (heads.length) t.judged(e.rule)
      const seen = new Map()
      for (const x of heads) for (const v of valuesAt(x.body, p)) {
        const k = JSON.stringify(v)
        if (seen.has(k) && seen.get(k) !== x.code) t.broken(e.rule, `the ${x.kind} records ${seen.get(k)} and ${x.code} both name ${typeof v === 'string' ? v : k} at ${p}. ${e.says}`, { index: x.index, field: p, names: typeof v === 'string' ? v : undefined })
        else seen.set(k, x.code)
      }
    }
  }
  return t.rules
}

// ---- what of a key this reader knows ---------------------------------------------------------------
// A key is written apart from this reader, and a later one may ask for something the reader was written before. Each
// list is every member the reader has an answer for, in a key's file: one it judges by, or one that only describes.
// Anything else is never passed over: the reader would then say a package follows a key it had not wholly judged.
const KEY_MEMBERS = {
  key: ['name', 'version', 'core', 'rules', 'formerNames', 'common', 'namesAsset', 'exchanges', 'notice', 'note', 'status', 'owner', 'additions', 'limits', 'terms'],
  exchange: ['id', 'requires', 'allows', 'complete', 'history', 'asks', 'sources', 'name', 'says', 'notes'],
  complete: ['kind', 'fields', 'says'],
  history: ['kinds', 'says'],
  namesAsset: ['says', 'why'],
  asks: ['kind', 'when', 'filled', 'atLeast', 'carried', 'within', 'equals', 'says'],
  sources: ['kind', 'field', 'records', 'says'],
  // One kind of record an entry of `sources` asks for.
  sourced: ['type', 'kind', 'same', 'both'],
}
const isPlain = v => Boolean(v) && typeof v === 'object' && !Array.isArray(v)
// A field of the body itself. Only `equals` takes a path into it.
const isField = f => typeof f === 'string' && f !== '' && !f.includes('.')
const isValue = v => ['string', 'number', 'boolean'].includes(typeof v)
const listOf = holds => v => Array.isArray(v) && v.length > 0 && v.every(holds)
const eachField = holds => v => isPlain(v) && Object.keys(v).length > 0 && Object.entries(v).every(([f, x]) => isField(f) && holds(x))
// The tests of rule 7, each with the form the reader judges it in. `when` is no test: it says where an entry applies.
const ASK_TESTS = {
  filled: listOf(isField),
  atLeast: eachField(n => Number.isInteger(n)),
  carried: eachField(k => typeof k === 'string'),
  within: eachField(isField),
  equals: v => isPlain(v) && Object.keys(v).length > 0 && Object.values(v).every(isValue),
}
const isText = v => typeof v === 'string'
const list = v => (Array.isArray(v) ? v : [])
const FORMS = {
  ...ASK_TESTS, when: eachField(listOf(isValue)), kind: isText, kinds: listOf(isText), fields: listOf(isField),
  requires: listOf(isText), allows: v => Array.isArray(v) && v.every(isText), common: v => Array.isArray(v) && v.every(isText),
  complete: Array.isArray, history: Array.isArray, asks: Array.isArray, sources: Array.isArray,
  field: isField, records: v => Array.isArray(v) && v.length > 0, type: isText, same: v => Array.isArray(v) && v.every(isField), both: v => Array.isArray(v) && v.every(isField),
}
/**
 * What the key asks of a package of the exchange it claims, and this reader does not know: a member it has no answer
 * for, one written in a form it does not judge, or an entry of rule 7 with no test it knows. Each as { says } and,
 * where one rule would have judged it, { rule, entry, kind }. Empty where the package does not claim this key, at
 * this version, for an exchange it has: rule 1 answers that package.
 */
export function notKnownIn(profile, claim) {
  const exchange = (profile.exchanges || []).find(e => e?.id === claim?.exchange)
  if (!exchange || claim.name !== profile.name || claim.version !== profile.version) return []
  const out = []
  const quoted = names => names.map(m => `"${m}"`).join(', ')
  const look = (part, held, where, more = {}) => {
    if (!isPlain(held)) { out.push({ ...more, says: `The reader cannot judge ${where}: it is written in a form the reader does not know. Use the reader that comes with the key.` }); return }
    const strange = Object.keys(held).filter(m => !KEY_MEMBERS[part].includes(m))
    const form = Object.keys(held).filter(m => KEY_MEMBERS[part].includes(m) && Object.hasOwn(FORMS, m) && !FORMS[m](held[m]))
    const noTest = part === 'asks' && !strange.length && !form.length && !Object.keys(ASK_TESTS).some(t => held[t] !== undefined)
    const why = [...(strange.length ? [`it does not know ${quoted(strange)}`] : []), ...(form.length ? [`it does not know the form ${quoted(form)} is written in`] : []), ...(noTest ? ['it names no test'] : [])]
    if (why.length) out.push({ ...more, says: `The reader cannot judge ${where}: ${why.join(', and ')}. Use the reader that comes with the key.` })
  }
  const N = profile.rules, at = `the exchange ${exchange.id} of ${profile.name} ${profile.version}`
  look('key', profile, `all that ${profile.name} ${profile.version} asks`)
  look('exchange', exchange, `all that ${at} asks`)
  for (const c of list(exchange.complete)) look('complete', c, `what ${at} asks to be complete in ${c?.kind ?? 'a record'}`, { rule: `${N}-4`, entry: c, kind: c?.kind })
  for (const h of list(exchange.history)) look('history', h, `what ${at} asks to travel with every revision`, { rule: `${N}-5`, entry: h })
  if (profile.namesAsset !== undefined) look('namesAsset', profile.namesAsset, `what ${profile.name} ${profile.version} asks of the Asset Units named`, { rule: `${N}-6`, entry: profile.namesAsset })
  for (const a of list(exchange.asks)) look('asks', a, `what ${at} asks of ${a?.kind ?? 'a record'}`, { rule: `${N}-7`, entry: a, kind: a?.kind })
  for (const s of list(exchange.sources)) {
    const where = `what ${at} asks to travel with ${s?.kind ?? 'a record'}`
    look('sources', s, where, { rule: `${N}-8`, entry: s, kind: s?.kind })
    for (const r of list(s?.records)) look('sourced', r, where, { rule: `${N}-8`, entry: s, kind: s?.kind })
  }
  return out
}

// ---- a profile's rules ---------------------------------------------------------------------------
// A profile numbers its rules under its own letters, which its file gives as `rules`. Rules 1 to 5 hold for every
// profile; rule 6 only where the profile asks every package to name its asset (`namesAsset`); rule 7 only where an
// exchange of the profile asks more of a record kind (`asks`); rule 8 only where an exchange asks a record to travel
// with the records it was written from (`sources`).
// What each of the five asks of a package is in the function below.
export function judgeProfile(pkg, profile, referencesOf) {
  const N = profile.rules
  const asks = (profile.exchanges || []).some(e => (e.asks || []).length > 0)
  const sources = (profile.exchanges || []).some(e => (e.sources || []).length > 0)
  const numbers = [1, 2, 3, 4, 5, ...(profile.namesAsset ? [6] : []), ...(asks ? [7] : []), ...(sources ? [8] : [])]
  const out = Object.fromEntries(numbers.map(n => [`${N}-${n}`, { judged: 0, broken: [], parts: [] }]))
  const broken = (n, says, part = {}) => { out[`${N}-${n}`].broken.push(`${N}-${n}: ${says}`); out[`${N}-${n}`].parts.push({ rule: `${N}-${n}`, number: n, says, ...part }) }
  const claim = pkg.profile || {}
  out[`${N}-1`].judged = 1
  const exchange = (profile.exchanges || []).find(e => e.id === claim.exchange)
  if ((profile.formerNames || []).includes(claim.name)) broken(1, `the package claims ${claim.name} ${claim.version}, this key's name before it was ${profile.name}, and this is ${profile.name} ${profile.version}`, { field: 'profile.name' })
  else if (claim.name !== profile.name) broken(1, `the package does not claim the ${profile.name} profile`, { field: 'profile' })
  else if (claim.version !== profile.version) broken(1, `the package claims ${profile.name} ${claim.version}, and this is ${profile.version}`, { field: 'profile.version' })
  else if (!exchange) broken(1, `the package names ${claim.exchange === undefined ? 'no exchange' : `the exchange "${claim.exchange}"`}, and ${profile.name} ${profile.version} has ${profile.exchanges.map(e => e.id).join(', ')}`, { field: 'profile.exchange' })
  if (!exchange || out[`${N}-1`].broken.length) return out
  // An entry that asks for something the reader does not know is not judged, in whole or in part: what it does not
  // know may change what the rest of the entry means.
  const unknown = new Set(notKnownIn(profile, claim).map(u => u.entry))
  const known = entries => list(entries).filter(x => !unknown.has(x))
  const requires = list(exchange.requires)

  const records = pkg.records || []
  const allowed = new Set([...list(profile.common), ...requires, ...list(exchange.allows)])
  const carried = new Set(records.map(r => r.kind))
  out[`${N}-2`].judged = carried.size
  for (const k of [...carried].sort()) if (!allowed.has(k)) broken(2, `the exchange ${exchange.id}, ${exchange.name}, does not carry ${k}`, { index: records.findIndex(r => r.kind === k), kind: k })
  out[`${N}-3`].judged = requires.length
  for (const k of requires) if (!carried.has(k)) broken(3, `the exchange ${exchange.id}, ${exchange.name}, needs ${k}, and the package carries none`, { field: 'records', kind: k })
  const revisions = new Set(records.map(r => r.revisionId))
  for (const c of known(exchange.complete)) records.forEach((r, i) => {
    if (r.kind !== c.kind) return
    // A revision named in more than one of the fields is judged once, under the first field that names it.
    const judged = new Set()
    for (const f of c.fields) for (const p of referencesOf(i)) {
      if (p.path.split('.')[0] !== f || judged.has(p.revisionId)) continue
      judged.add(p.revisionId)
      out[`${N}-4`].judged++
      if (!revisions.has(p.revisionId)) broken(4, `records[${i}] (${r.kind} ${r.code}) pins a revision of the record ${p.code} in ${p.path}, and the package does not carry it. ${c.says}`, { index: i, field: p.path, names: p.code, says: `pins a revision of the record ${p.code} in ${p.path}, and the package does not carry it. ${c.says}` })
    }
  })
  // Rule 5: a record of a kind the exchange asks to travel with every revision is carried with the one it follows.
  for (const h of known(exchange.history)) records.forEach((r, i) => {
    if (!(h.kinds || []).includes(r.kind)) return
    out[`${N}-5`].judged++
    if (r.predecessor && !revisions.has(r.predecessor)) broken(5, `records[${i}] (${r.kind} ${r.code}) is carried at revision ${r.rev}, and the package does not carry the revision it follows. ${h.says}`, { index: i, field: 'predecessor', outside: true, names: r.predecessor, says: `is carried at revision ${r.rev}, and the package does not carry the revision it follows. ${h.says}` })
  })
  // Rule 6: where the profile asks it, the package names the Asset Unit it is about, and none that no record is about.
  if (profile.namesAsset && !unknown.has(profile.namesAsset)) {
    const units = Array.isArray(pkg.assetUnits) ? pkg.assetUnits : []
    const about = new Set(records.flatMap(r => (Array.isArray(r.about) ? r.about : [])))
    out[`${N}-6`].judged = Math.max(1, units.length)
    if (!units.length) broken(6, `the package names no Asset Unit under assetUnits. ${profile.namesAsset.says}`, { field: 'assetUnits', says: `names no Asset Unit under assetUnits. ${profile.namesAsset.says}` })
    units.forEach((u, i) => { if (!about.has(u?.guid)) broken(6, `the Asset Unit ${u?.guid} is named under assetUnits, and no record the package carries is about it. ${profile.namesAsset.says}`, { field: `assetUnits[${i}]`, names: u?.guid }) })
  }
  // Rule 7: where the exchange asks more of a record kind, each record of that kind the package carries holds it. Each
  // entry gives one test, and applies only where its `when` holds. Worded as the LITE platform words it.
  if (asks) {
    const own = pkg.issuedFrom?.id, local = pinsAreLocal(pkg.schemaVersion)
    const isPin = v => Boolean(v) && typeof v === 'object' && !Array.isArray(v) && typeof v.code === 'string' && typeof v.revisionId === 'string' && Object.keys(v).every(k => k === 'code' || k === 'revisionId' || k === 'workspace')
    const pinsOf = v => (isPin(v) ? [v] : Array.isArray(v) ? v.flatMap(pinsOf) : v && typeof v === 'object' ? Object.values(v).flatMap(pinsOf) : [])
    const pinKey = p => (local && typeof p.workspace === 'string' && p.workspace !== own ? `${p.workspace} ${p.revisionId}` : p.revisionId)
    const valueAt = (body, dotted) => dotted.split('.').reduce((v, k) => (v && typeof v === 'object' && !Array.isArray(v) ? v[k] : undefined), body)
    const shown = v => (v === undefined ? 'nothing' : typeof v === 'string' ? `"${v}"` : JSON.stringify(v))
    for (const a of known(exchange.asks)) records.forEach((r, i) => {
      if (r?.kind !== a.kind) return
      const body = r.body && typeof r.body === 'object' ? r.body : {}
      if (Object.entries(a.when || {}).some(([f, values]) => !values.includes(body[f]))) return
      out[`${N}-7`].judged++
      const at = `records[${i}] (${r.kind} ${r.code})`
      const fail = (field, says) => broken(7, `${at} ${says} ${a.says}`, { index: i, field, says: `${says} ${a.says}` })
      for (const f of a.filled || []) if (typeof body[f] !== 'string' || !/\S/.test(body[f])) fail(f, `leaves ${f} blank.`)
      for (const [f, least] of Object.entries(a.atLeast || {})) {
        const n = Array.isArray(body[f]) ? body[f].length : 0
        if (n < least) fail(f, `holds ${n === 0 ? 'nothing' : n} in ${f}, and the exchange ${exchange.id} asks for at least ${least}.`)
      }
      for (const [f, kind] of Object.entries(a.carried || {})) if (!records.some(x => x?.kind === kind && x.code === body[f])) fail(f, `names ${shown(body[f])} in ${f}, and the package carries no ${kind} of that code.`)
      for (const [f, other] of Object.entries(a.within || {})) {
        const there = new Set(pinsOf(body[other]).map(pinKey))
        for (const p of pinsOf(body[f])) if (!there.has(pinKey(p))) fail(f, `pins a revision of the record ${p.code} in ${f}, and does not pin it in ${other}.`)
      }
      for (const [p, want] of Object.entries(a.equals || {})) { const v = valueAt(body, p); if (v !== want) fail(p, `holds ${shown(v)} at ${p}, and the exchange ${exchange.id} asks for ${shown(want)}.`) }
    })
  }
  // Rule 8: a record that holds its own copies of the records it was written from travels with them. Each one it names,
  // of a kind the exchange lists, is carried, at the latest revision named or a later one, and every copy is compared
  // with the revision it names, where that one is carried. A copy that leaves out what the comparison needs breaks the
  // rule, but for a record the copy's writer did not hold: that one has no type and no body, so it says nothing of it.
  if (sources) {
    const given = v => (v === null || v === '' || (Array.isArray(v) && !v.length) ? undefined : v)
    const alike = (x, y) => {
      const a = given(x), b = given(y)
      if (a === b) return true
      if (!a || !b || typeof a !== 'object' || typeof b !== 'object' || Array.isArray(a) !== Array.isArray(b)) return false
      if (Array.isArray(a)) return a.length === b.length && a.every((v, i) => alike(v, b[i]))
      return [...new Set([...Object.keys(a), ...Object.keys(b)])].every(k => alike(a[k], b[k]))
    }
    const plain = v => given(v) === undefined || ((typeof v === 'string' || typeof v === 'number' || typeof v === 'boolean') && String(v).length <= 60)
    const said = v => (given(v) === undefined ? 'nothing' : typeof v === 'string' ? `"${v}"` : JSON.stringify(v))
    const carried = new Map()
    for (const r of records) if (r) { const k = `${r.kind} ${r.code}`; if (!carried.has(k)) carried.set(k, []); carried.get(k).push(r) }
    const lackOf = (c, field, listed) => {
      const named = typeof c.id === 'string' && c.id !== ''
      if (typeof c.type !== 'string' || c.type === '') return given(c.body) === undefined ? null : `holds a copy of ${named ? c.id : 'a record'} in ${field} with no type, so it does not say what kind of record was copied.`
      if (!listed.has(c.type)) return null
      if (!named) return `holds a copy of a ${c.type} in ${field} with no code, so it does not say which record was copied.`
      if (c.missing === true) return `names ${c.id}, a ${c.type}, in ${field} and marks it as missing, so the record cannot be compared with the copy.`
      if (!Number.isInteger(c.rev) || c.rev < 1) return `holds a copy of ${c.id} in ${field} with no revision number, so it does not say which revision was copied.`
      if (!c.body || typeof c.body !== 'object' || Array.isArray(c.body)) return `holds a copy of ${c.id}, revision ${c.rev}, in ${field} with no body, so it does not say what the record said.`
      return null
    }
    for (const s of known(exchange.sources)) records.forEach((r, i) => {
      if (r?.kind !== s.kind) return
      const listed = new Map(s.records.map(t => [t.type, t])), named = new Map()
      const fail = (c, says) => broken(8, `records[${i}] (${r.kind} ${r.code}) ${says} ${s.says}`, { index: i, field: s.field, names: c.id, says: `${says} ${s.says}` })
      for (const c of Array.isArray(r.body?.[s.field]) ? r.body[s.field] : []) {
        if (!c || typeof c !== 'object') continue
        const lack = lackOf(c, s.field, listed)
        if (lack) { out[`${N}-8`].judged++; fail(c, lack); continue }
        if (!listed.has(c.type)) continue
        const key = `${c.type} ${c.id}`
        if (!named.has(key)) named.set(key, [])
        named.get(key).push(c)
      }
      for (const copies of named.values()) {
        out[`${N}-8`].judged++
        const c = copies.reduce((a, b) => (b.rev > a.rev ? b : a)), t = listed.get(c.type)
        const held = carried.get(`${t.kind} ${c.id}`) || []
        if (!held.length) { fail(c, `names ${c.id}, revision ${c.rev}, in ${s.field}, and the package carries no ${t.kind} of that code.`); continue }
        const last = Math.max(...held.map(x => x.rev))
        if (last < c.rev) fail(c, `names ${c.id}, revision ${c.rev}, in ${s.field}, and the package carries no revision of it after revision ${last}.`)
        for (const copy of copies) {
          const there = held.find(x => x.rev === copy.rev)
          if (!there) continue
          const at = `of ${copy.id}, revision ${copy.rev}, in ${s.field}, and the package carries that revision`
          for (const f of t.same || []) {
            const a = copy.body[f], b = there.body?.[f]
            if (alike(a, b)) continue
            fail(copy, plain(a) && plain(b) ? `gives ${said(a)} as the ${f} ${at} with ${said(b)}.` : `gives one ${f} ${at} with another.`)
          }
          for (const f of t.both || []) if ((given(copy.body[f]) === undefined) !== (given(there.body?.[f]) === undefined)) fail(copy, given(copy.body[f]) === undefined ? `gives no ${f} ${at} with one.` : `gives the ${f} ${at} without it.`)
        }
      }
    })
  }
  return out
}
