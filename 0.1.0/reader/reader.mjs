// Draft below version 1.0. It may break. © 2026 ChangeAgents AEC Pty Ltd. CC BY 4.0. LITE Schema 0.1.0, release 2, published 12 December 2026.
// A second reader for LITE-S packages: the reading itself.
//
// This file holds what reads a package and says what was found. It needs nothing
// of Node's, so a page in a browser can run it as it is: it imports only the two
// files beside it. read.mjs holds the part that finds files in a folder and the
// command line.
//
// It shares no code with the application, with the scripts that generate the
// schema, or with any service: a second tool reads a package without help.
import { survey, check, worded, KEYWORDS, TYPES, FORMATS, OutsideSubset } from './schema.mjs'
import { RULES, CORE_RULES, RECORD_RULES, coreRulesAt, judgeCore, judgeRecords, judgeProfile, notKnownIn, referencesIn, localBody, pinsAreLocal } from './rules.mjs'

// The reader's version moves with the version LITE writes: 0.3.0 adds schema rules 27 to 33.
export const READER = { name: 'LITE Schema second reader', version: '0.3.0' }
export { KEYWORDS, TYPES, FORMATS, OutsideSubset, RULES }

export class CannotRead extends Error {}

/**
 * Why a rule had nothing to judge, said shortly. A package that carries nothing a rule speaks of has not broken it
 * and has not been found to keep it either. A words file handed with the schema (`nothingToJudge`) replaces these.
 */
export const NOTHING_TO_JUDGE = {
  'CR-1': 'The package carries no actor.',
  'CR-2': 'The package names nobody.',
  'CR-3': 'The package carries no Asset Unit.',
  'CR-4': 'The package carries no record.',
  'CR-5': 'No record and no work reference in the package says which Asset Unit it is about.',
  'CR-6': 'The package carries no record.',
  'CR-7': 'The package carries no extension.',
  'CR-9': 'No actor in the package carries a workspace code.',
  'CR-10': 'No field in the package pins a revision the package carries.',
  'CR-11': 'No field in the package names, by its code, a record the package carries, where the kinds a field takes are fixed.',
  'CR-12': 'No field that takes one exact revision is filled in the package.',
  'CR-13': 'The package carries no relationship with two ends.',
  'CR-14': 'No list of references in the package names two things or more.',
  'CR-15': 'No record in the package names another record and pins its revision in a pair of fields.',
  'CR-16': 'No record in the package pins along a chain of two carried records.',
  'CR-17': 'No record in the package points at a carried record whose state is asked for.',
  'CR-18': 'No field that asks for a person names a Party the package carries.',
  'CR-19': 'No record in the package has two fields that must name the same Party.',
  'CR-20': 'The package carries no later revision together with the revision before it, of a record whose subject is kept.',
  'CR-21': 'No record in the package is tied to the Asset Units another carried record covers.',
  'CR-22': 'The package carries no link by which one Claim replaces another.',
  'CR-23': 'The package carries no link by which one Claim replaces another.',
  'CR-24': 'The package carries no link by which one Claim replaces another.',
  'CR-25': 'The package carries no link by which one Claim replaces another.',
  'CR-26': 'No work reference in the package names a record that relies on it.',
  'CR-27': 'No work reference in the package names a record that relies on it and that the package carries under that code.',
  'CR-28': 'The package carries no record.',
  'CR-29': 'No revision in the package carries an extension.',
  'CR-30': 'The package carries no Asset Unit.',
  'CR-31': 'The package carries no work reference.',
  'CR-32': 'No work reference in the package cites work of the package\'s own workspace by a code the package carries.',
  'CR-33': 'No Accountable Claim or Finding in the package names a subject Asset Unit.',
}
const nothing = (rule, words) => words?.nothingToJudge?.[rule] || NOTHING_TO_JUDGE[rule] || 'The package carries nothing this rule speaks of.'

/**
 * What `readPackage` needs, from the schema files already read as JSON. Nothing is read from a disk here, so a page
 * that holds the files can call it.
 *
 *   core, coreName          the core's schema and its file name (for messages)
 *   modules                 { need: schema, plan: schema, ... }, each named by its file
 *   kinds, table, rules     kinds.json, references.json, rules-in-package.json
 *   profiles                a list of profile files, optional
 *   words                   words.json, optional: each rule's sentence and why a rule had nothing to judge
 */
export function schemasFrom({ core, coreName = 'the core schema', modules, kinds: kindsFile, table, rules, profiles: profileFiles = [], words = null }) {
  const used = {}
  const count = more => { for (const [k, n] of Object.entries(more)) used[k] = (used[k] || 0) + n }
  count(survey(core, coreName))
  // The version this reader knows is the one the core schema's own address gives: a file has its version in its address.
  const version = /\/(\d+\.\d+\.\d+)\/[^/]*$/.exec(core.$id || '')?.[1]
  if (!version) throw new CannotRead('The core schema does not give its version in its address ($id), so the reader cannot say which version it knows.')
  for (const [key, schema] of Object.entries(modules)) count(survey(schema, `${key}.schema.json`))

  const kinds = new Set(Object.values(kindsFile.kinds || {}))
  // A pack's kinds.json is cut to the record kinds its key carries, and may name the kinds it left out.
  const leftOut = new Set((Array.isArray(kindsFile.leftOut) ? kindsFile.leftOut : []).filter(k => typeof k === 'string' && !kinds.has(k)))
  for (const k of kinds) { const [mod, cls] = k.split(':'); if (!modules[mod]?.$defs?.[cls]) throw new CannotRead(`kinds.json names the record kind ${k}, and no module schema defines it.`) }
  if (!table.types) throw new CannotRead('references.json holds no "types".')
  if (!Object.values(table.types).every(x => x.fields.every(f => typeof f.inPackage === 'string'))) throw new CannotRead('references.json does not say where a package holds each field ("inPackage"). This reader needs the table that does.')
  // The three files and the schemas are of one version, where they say which.
  for (const [name, file] of [['kinds.json', kindsFile], ['references.json', table], ['rules-in-package.json', rules], ['words.json', words]]) if (file && file.version !== undefined && file.version !== version) throw new CannotRead(`${name} is of LITE Schema ${file.version}, and the core schema is ${version}.`)

  // A registry with no inherited names: a name a file gives, such as "constructor", finds only a key of that name.
  const profiles = Object.create(null)
  for (const p of profileFiles) if (p && typeof p.name === 'string' && Array.isArray(p.exchanges)) profiles[p.name] = p
  // A key is found by a name it had before too, so a package that claims it is answered as claiming an earlier version.
  for (const p of Object.values(profiles)) for (const n of Array.isArray(p.formerNames) ? p.formerNames : []) if (typeof n === 'string' && !Object.hasOwn(profiles, n)) Object.defineProperty(profiles, n, { value: p, enumerable: false })
  return { version, core, modules, kinds, leftOut, table, rules, profiles, words, keywordsUsed: used }
}

const byNumber = (a, b) => +a.rule.slice(3) - +b.rule.slice(3)
const outcome = r => (r.broken.length ? 'broken' : r.judged ? 'holds' : 'nothing to judge')
const ruleRows = (names, found, notReached, words) => names.map(rule => {
  const says = words?.rules?.[rule] || RULES[rule]
  if (!found) return { rule, says, result: 'not reached', judged: 0, problems: [], why: notReached }
  const result = outcome(found[rule])
  return { rule, says, result, judged: found[rule].judged, problems: found[rule].broken, ...(result === 'nothing to judge' ? { why: nothing(rule, words) } : {}) }
})

/**
 * Read one package against the schema files. Nothing is written anywhere, and a package that passes has only been
 * found well formed: whether to trust what it says is a person's judgement.
 *
 * Returns {
 *   accepted          the core accepts it, every body passes its module, and no written rule is broken
 *   stoppedAt         null, or 'reading' | 'version' | 'core' | 'records' | 'rules'
 *   reading           problems found before the core could be asked
 *   core              { accepted, problems }
 *   records           { carried, checked, accepted, problems }
 *   rules             [{ rule, says, result: 'holds' | 'broken' | 'nothing to judge' | 'not reached', judged, problems }]
 *   profile           null, or { claimed, known, follows, rules, problems }. `follows` is true, false, or null where
 *                     the reader cannot say: it was handed no key of that name, or the key asks for something the
 *                     reader does not know. `notJudged` then holds a sentence for each such thing, also among the
 *                     problems, and the rule that would have judged it is 'not judged'
 *   extensions        the keys of extensions it kept and does not understand
 *   found             every problem again, in the order found, as parts:
 *                     { step: 'reading' | 'core' | 'records' | 'rules' | 'profile', rule, record: { index, kind, code, rev },
 *                       field, at, names, says, text }
 *                     `text` is the sentence the lists above hold. `at` is the path from the top of the package to
 *                     the field, such as records[0].body.standing. `field` is the path inside the record's body,
 *                     or, with `outside`, a field of the revision itself. `names` is a code or identifier the
 *                     problem turns on. `says` is the sentence without the record's name.
 * }
 */
/**
 * Schemas of several versions, held together: `readPackage` reads each package against the version it names, and
 * tells a package of any other version which ones it holds.
 */
export function schemaSet(byVersion) {
  const held = Object.keys(byVersion).sort()
  if (!held.length) throw new CannotRead('The reader was handed no version of the LITE Schema.')
  return { versions: byVersion, version: held.length > 1 ? `${held.slice(0, -1).join(', ')} and ${held.at(-1)}` : held[0] }
}

export function readPackage(pkg, schemas) {
  if (schemas?.versions) {
    const picked = pkg && typeof pkg === 'object' && !Array.isArray(pkg) && typeof pkg.schemaVersion === 'string' && Object.hasOwn(schemas.versions, pkg.schemaVersion) ? schemas.versions[pkg.schemaVersion] : null
    if (picked) return readPackage(pkg, picked)
    const newest = schemas.versions[Object.keys(schemas.versions).sort().at(-1)]
    return readPackage(pkg, { ...newest, version: schemas.version })
  }
  const report = { reader: READER, knows: schemas.version, accepted: false, stoppedAt: null, reading: [], core: { accepted: false, problems: [] }, records: { carried: 0, checked: 0, accepted: false, problems: [] }, rules: [], profile: null, extensions: [], revisionExtensions: [], found: [] }
  const words = schemas.words
  // The core's rules at the version these schemas are: a rule added at a later version is not one this version has.
  const CORE = coreRulesAt(schemas.version)
  const stop = at => { report.stoppedAt = at; if (!report.rules.length) report.rules = [...ruleRows(CORE, null, `stopped at ${at}`, words), ...ruleRows(RECORD_RULES, null, `stopped at ${at}`, words)]; report.rules.sort(byNumber); return report }
  // A problem as parts, beside the sentence the lists hold.
  const all = Array.isArray(pkg?.records) ? pkg.records : []
  const part = (step, text, p = {}) => {
    const r = Number.isInteger(p.index) && p.index >= 0 ? all[p.index] : null
    const record = r && typeof r === 'object' ? { index: p.index, kind: r.kind, code: r.code, rev: r.rev } : undefined
    const at = record ? `records[${p.index}]${p.field ? `${p.outside ? '' : '.body'}.${p.field}` : ''}` : p.field
    report.found.push({ step, ...(p.rule ? { rule: p.rule } : {}), ...(record ? { record } : {}), ...(p.kind ? { kind: p.kind } : {}), ...(p.field ? { field: p.field } : {}), ...(p.outside ? { outside: true } : {}), ...(at ? { at } : {}), ...(p.names !== undefined ? { names: p.names } : {}), says: p.says || text, text })
  }
  const partsOf = (step, found, names) => { for (const n of names) found[n].parts.forEach((p, i) => part(step, found[n].broken[i], p)) }

  if (pkg === null || typeof pkg !== 'object' || Array.isArray(pkg)) { report.reading.push('This is not a package: it is not an object.'); part('reading', report.reading[0]); return stop('reading') }
  if (pkg.schema !== 'LITE-S') { report.reading.push('This does not say it is a LITE Schema package: its schema is not "LITE-S".'); part('reading', report.reading[0], { field: 'schema' }); return stop('reading') }
  if (pkg.schemaVersion !== schemas.version) { report.reading.push(`This package is written to ${typeof pkg.schemaVersion === 'string' ? `LITE Schema ${pkg.schemaVersion}` : 'no stated version of the LITE Schema'}, and the schema files this reader was handed are ${schemas.version}.`); part('reading', report.reading[0], { field: 'schemaVersion' }); return stop('version') }

  // 1. The core: its shape, then its written rules.
  const shape = check(schemas.core, pkg)
  report.core.problems = worded(shape, 'package')
  shape.forEach((p, i) => part('core', report.core.problems[i], { field: p.at, says: p.says }))
  if (report.core.problems.length) return stop('core')
  const records = pkg.records || []
  report.records.carried = records.length
  report.extensions = (pkg.extensions || []).map(e => e.key)
  // An extension of one revision is reported with where it is, so a second payload beside a record is never missed.
  report.revisionExtensions = records.flatMap((r, index) => (Array.isArray(r.extensions) ? r.extensions : []).map(e => ({ index, code: r.code, rev: r.rev, key: e.key })))
  const coreRules = judgeCore(pkg, CORE)
  report.rules = ruleRows(CORE, coreRules, null, words)
  report.core.problems = CORE.flatMap(r => coreRules[r].broken)
  partsOf('core', coreRules, CORE)
  report.core.accepted = report.core.problems.length === 0
  if (!report.core.accepted) { report.rules.push(...ruleRows(RECORD_RULES, null, 'the core refused the package', words)); return stop('core') }

  // 2. Each body against its module.
  const read = []
  // From 0.3.0 a reference that names another workspace is read as that workspace's, and never as a revision carried here.
  const local = pinsAreLocal(schemas.version), own = pkg.issuedFrom?.id
  records.forEach((r, index) => {
    const [mod, cls] = r.kind.split(':')
    // A kind the LITE Schema has and a pack left out is not said to be no kind of the LITE Schema.
    const notOne = schemas.leftOut?.has(r.kind) ? `${r.kind} is not a record kind this pack carries.` : `${r.kind} is not a record kind of LITE Schema ${schemas.version}.`
    if (!schemas.kinds.has(r.kind)) { report.records.problems.push(`records[${index}] (${r.code}): ${notOne}`); part('records', report.records.problems.at(-1), { index, field: 'kind', outside: true, says: notOne }); return }
    report.records.checked++
    const root = schemas.modules[mod]
    for (const p of check(root, r.body, root.$defs[cls])) { report.records.problems.push(`records[${index}] (${r.kind} ${r.code}): ${worded([p], 'body')[0]}`); part('records', report.records.problems.at(-1), { index, field: p.at, says: p.says }) }
    const body = local ? localBody(root, cls, r.body, own) : r.body
    read.push({ index, kind: r.kind, code: r.code, revisionId: r.revisionId, rev: r.rev, predecessor: r.predecessor, body, references: referencesIn(root, cls, body) })
  })
  report.records.accepted = report.records.problems.length === 0

  // 4 (out of order, since it needs nothing from the rules between records). The profile the package claims.
  if (pkg.profile) {
    const profile = typeof pkg.profile.name === 'string' && Object.hasOwn(schemas.profiles, pkg.profile.name) ? schemas.profiles[pkg.profile.name] : null
    if (!profile) { report.profile = { claimed: pkg.profile, known: false, follows: null, rules: [], problems: [`The package claims the ${pkg.profile.name} profile, and the reader was handed no profile of that name.`] }; part('profile', report.profile.problems[0], { field: 'profile.name' }) }
    else {
      const byIndex = new Map(read.map(x => [x.index, x.references]))
      const found = judgeProfile(pkg, profile, i => byIndex.get(i) || [])
      const unknown = notKnownIn(profile, pkg.profile)
      const rows = Object.entries(found).map(([rule, r]) => ({ rule, ...(words?.profileRules?.[rule.split('-').pop()] ? { says: words.profileRules[rule.split('-').pop()] } : {}), result: !r.broken.length && unknown.some(u => u.rule === rule) ? 'not judged' : outcome(r), judged: r.judged, problems: r.broken }))
      report.profile = { claimed: pkg.profile, known: true, follows: false, rules: rows, problems: rows.flatMap(r => r.problems) }
      partsOf('profile', found, Object.keys(found))
      if (profile.core !== schemas.version) { report.profile.problems.push(`The ${profile.name} profile is written to core ${profile.core}, and the schema files are ${schemas.version}.`); part('profile', report.profile.problems.at(-1), { field: 'profile' }) }
      if (unknown.length) {
        report.profile.notJudged = unknown.map(u => u.says)
        for (const u of unknown) { report.profile.problems.push(u.says); part('profile', u.says, { rule: u.rule, kind: u.kind, field: 'profile' }) }
      }
    }
  }
  // A package that breaks a rule the reader does know does not follow the key, whatever else the key asks. One that
  // breaks none follows it only where the reader knows everything the key asks; where it does not, it cannot say.
  const settleProfile = () => {
    if (!report.profile?.known) return
    const { problems, notJudged = [] } = report.profile
    report.profile.follows = !report.accepted || problems.length > notJudged.length ? false : notJudged.length ? null : true
  }

  if (!report.records.accepted) { report.rules.push(...ruleRows(RECORD_RULES, null, 'a body did not pass its module', words)); settleProfile(); return stop('records') }

  // 3. The rules between records.
  const recordRules = judgeRecords(read, schemas.table, schemas.rules)
  report.rules.push(...ruleRows(RECORD_RULES, recordRules, null, words))
  partsOf('rules', recordRules, RECORD_RULES)
  report.rules.sort(byNumber)
  report.accepted = report.rules.every(r => r.result !== 'broken')
  settleProfile()
  if (!report.accepted) report.stoppedAt = 'rules'
  return report
}

/** Every problem a report holds, in the order found. */
export const problemsOf = report => [...report.reading, ...report.core.problems, ...report.records.problems, ...report.rules.filter(r => !CORE_RULES.includes(r.rule)).flatMap(r => r.problems)]

// ---- said in words ---------------------------------------------------------------------------------
const MOST = 20
export function inWords(report) {
  const lines = []
  const list = problems => { problems.slice(0, MOST).forEach(p => lines.push(`    ${p}`)); if (problems.length > MOST) lines.push(`    and ${problems.length - MOST} more`) }
  lines.push(`${report.reader.name} ${report.reader.version}, reading against LITE Schema ${report.knows}`)
  lines.push('')
  if (report.reading.length) { lines.push('Not read:'); list(report.reading) }
  else {
    lines.push(`The core ${report.core.accepted ? 'accepts' : 'refuses'} the package.`)
    list(report.core.problems)
    if (report.core.accepted) {
      lines.push(`Bodies: ${report.records.checked} of ${report.records.carried} checked against their modules. ${report.records.accepted ? 'All pass.' : `${report.records.problems.length} problem(s).`}`)
      list(report.records.problems)
    }
  }
  lines.push('')
  lines.push('Written rules:')
  for (const r of report.rules) {
    lines.push(`  ${r.rule.padEnd(6)} ${r.result.padEnd(16)} ${r.result === 'not reached' ? '' : `(${r.judged} judged) `}${r.says}`)
    if (!CORE_RULES.includes(r.rule)) list(r.problems)
  }
  lines.push('')
  if (!report.profile) lines.push('The package claims no profile.')
  else if (!report.profile.known) lines.push(report.profile.problems[0])
  else {
    const c = report.profile.claimed
    lines.push(`The package claims the ${c.name} profile ${c.version}${c.exchange === undefined ? '' : `, exchange ${c.exchange}`}. ${report.profile.follows === null ? 'This reader cannot say whether it follows it: the key asks for something the reader does not know.' : `It ${report.profile.follows ? 'follows it.' : report.accepted ? 'does not follow it.' : 'does not follow it, since a package that follows a profile is first one the LITE Schema accepts.'}`}`)
    for (const r of report.profile.rules) lines.push(`  ${r.rule.padEnd(6)} ${r.result.padEnd(16)}${r.result === 'not judged' ? '' : ` (${r.judged} judged)`}`.trimEnd())
    list(report.profile.problems)
  }
  if (report.extensions.length) lines.push('', `Extensions kept and not understood: ${report.extensions.join(', ')}`)
  // A revision's extensions, by key: where each is, or how many revisions carry it where there are more than three.
  const onRevisions = new Map()
  for (const e of report.revisionExtensions || []) { if (!onRevisions.has(e.key)) onRevisions.set(e.key, []); onRevisions.get(e.key).push(e) }
  if (onRevisions.size) lines.push('', `Extensions kept on revisions: ${[...onRevisions].map(([k, at]) => `${k} ${at.length > 3 ? `on ${at.length} revisions` : `on ${at.map(e => `records[${e.index}] (${e.code} revision ${e.rev})`).join(', ')}`}`).join('; ')}`)
  lines.push('', report.accepted ? `ACCEPTED by the LITE Schema${!report.profile?.known || report.profile.follows ? '' : report.profile.follows === null ? ', and whether it follows the profile it claims was not judged' : ', and it does not follow the profile it claims'}: found well formed. Whether to trust what it says is a person's judgement.` : `REFUSED at ${report.stoppedAt}.`)
  return lines.join('\n')
}
