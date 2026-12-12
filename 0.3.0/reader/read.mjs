#!/usr/bin/env node
// Draft below version 1.0. It may break. © 2026 ChangeAgents AEC Pty Ltd. CC BY 4.0. LITE Schema 0.3.0, release 1, published 12 December 2026.
// A second reader for LITE-S packages.
//
// It is handed a folder of schema files and one package file, and says:
//   1. whether the core accepts the package;
//   2. whether each record's body passes its module;
//   3. which written rules (CR-1 onward) it judged, and what each found;
//   4. where the package claims a profile, whether it follows that profile's exchange.
//
// It is plain Node with no dependency. It imports nothing from the application,
// from the scripts that generate the schema, or from any service: only the files
// beside it and Node's own file and path modules. That is the point of it: a
// second tool reads a package without help.
//
// This file finds the files and holds the command line. The reading itself is in
// reader.mjs, which needs nothing of Node's, so a page in a browser runs the same
// reading.
//
//   node reader/read.mjs . <package file> [--json]
//
// run from this version's folder: the dot is the folder that holds the schema files.
//
// It ends with one of four numbers, each one answer:
//   0  the LITE Schema accepts the package, and it follows the key it claims;
//   1  it is refused: by the LITE Schema, or by the key it claims;
//   2  the LITE Schema accepts it, and no key was judged: it claims none, or one
//      the reader was not handed;
//   3  the reader could not do its work: a file it needs is missing, a schema
//      uses something outside the subset of JSON Schema it reads, or the key
//      asks for something the reader does not know.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { READER, CannotRead, OutsideSubset, KEYWORDS, TYPES, FORMATS, RULES, NOTHING_TO_JUDGE, schemasFrom, schemaSet, readPackage, problemsOf, inWords } from './reader.mjs'

export { READER, CannotRead, OutsideSubset, KEYWORDS, TYPES, FORMATS, RULES, NOTHING_TO_JUDGE, schemasFrom, schemaSet, readPackage, problemsOf, inWords }

const readJson = file => { try { return JSON.parse(fs.readFileSync(file, 'utf8')) } catch (e) { throw new CannotRead(`${file} could not be read as JSON: ${e.message}`) } }

/**
 * Read the schema files from a folder. The folder may hold the files side by side, or
 * in core/, modules/ and profiles/. What is looked for, by file name:
 *
 *   one  *core.schema.json     the core
 *   each <module>.schema.json  a module, named by its file
 *   kinds.json                 which classes are record kinds, and, in a pack, which kinds the pack left out
 *   references.json            the reference table (CR-10 to CR-12, CR-14), each field named as a package holds it
 *   rules-in-package.json      the rule entries (CR-13, CR-15 to CR-25), each path as a package holds it
 *   words.json                 optional: each rule's sentence and why a rule had nothing to judge
 *   profiles/*.json            profiles, optional
 */
export function loadSchemas(folder) {
  if (!fs.existsSync(folder) || !fs.statSync(folder).isDirectory()) throw new CannotRead(`${folder} is not a folder.`)
  // A folder that holds a folder for each version (0.1.0/, 0.2.0/) is read as
  // every version it holds, where each keeps its core in a folder named core/. A version folder whose files lie side by
  // side, as the published ones do, is handed over on its own. Each package is read against the version it names. Every version is handed the
  // keys beside them, so a package of an earlier version that claims a key is answered by key rule 1, as written to an
  // earlier version of the key or under its former name, and not taken for a claim to a key the reader lacks.
  const versionDirs = fs.readdirSync(folder).filter(n => /^\d+\.\d+\.\d+$/.test(n) && fs.existsSync(path.join(folder, n, 'core'))).sort()
  if (versionDirs.length) {
    const shared = readProfiles(folder)
    const byVersion = Object.fromEntries(versionDirs.map(v => [v, loadOne(path.join(folder, v), shared)]))
    // A pack holds its key's version at the top, as core/ and modules/, and an earlier version in a folder of its own.
    // The top is read as the version its core names, unless a folder of that version is there already:
    // the version is then read from that folder.
    const top = path.join(folder, 'core')
    const coreFile = fs.existsSync(top) ? fs.readdirSync(top).find(f => /core\.schema\.json$/.test(f)) : null
    const v = coreFile && /\/(\d+\.\d+\.\d+)\//.exec(readJson(path.join(top, coreFile)).$id || '')?.[1]
    if (v && !byVersion[v]) byVersion[v] = loadOne(folder, shared)
    return schemaSet(byVersion)
  }
  return loadOne(folder, readProfiles(folder))
}

function readProfiles(folder) {
  const profiles = []
  const profileDir = path.join(folder, 'profiles')
  if (fs.existsSync(profileDir)) for (const f of fs.readdirSync(profileDir).filter(x => x.endsWith('.json')).sort()) profiles.push(readJson(path.join(profileDir, f)))
  return profiles
}

function loadOne(folder, profiles) {
  const here = [folder, ...['core', 'modules'].map(d => path.join(folder, d)).filter(d => fs.existsSync(d) && fs.statSync(d).isDirectory())]
  const files = here.flatMap(d => fs.readdirSync(d).filter(f => f.endsWith('.json')).map(f => path.join(d, f)))
  const found = name => files.filter(f => path.basename(f) === name)
  const one = name => { const f = found(name); if (f.length !== 1) throw new CannotRead(`The reader needs exactly one ${name} in ${folder}, and found ${f.length}.`); return readJson(f[0]) }

  const schemaFiles = files.filter(f => f.endsWith('.schema.json'))
  const coreFiles = schemaFiles.filter(f => /core\.schema\.json$/.test(path.basename(f)))
  if (coreFiles.length !== 1) throw new CannotRead(`The reader needs exactly one core schema (a file whose name ends core.schema.json) in ${folder}, and found ${coreFiles.length}.`)
  const modules = {}
  for (const f of schemaFiles) if (f !== coreFiles[0]) modules[path.basename(f, '.schema.json')] = readJson(f)

  return schemasFrom({
    core: readJson(coreFiles[0]), coreName: path.basename(coreFiles[0]), modules,
    kinds: one('kinds.json'), table: one('references.json'), rules: one('rules-in-package.json'),
    profiles, words: found('words.json').length === 1 ? readJson(found('words.json')[0]) : null,
  })
}

export function readPackageFile(schemaFolder, packageFile) {
  const schemas = loadSchemas(schemaFolder)
  // A file that is not there was never refused: the reader had nothing to read.
  if (!fs.existsSync(packageFile)) throw new CannotRead(`There is no file at ${packageFile}.`)
  let pkg
  try { pkg = JSON.parse(fs.readFileSync(packageFile, 'utf8')) } catch (e) {
    const report = readPackage(null, schemas)
    report.reading = [`The file could not be read as JSON: ${e.message}`]
    return report
  }
  return readPackage(pkg, schemas)
}

/**
 * The number the command line ends with: 0 accepted and follows its key, 1 refused, 2 accepted with no key judged, and
 * 3 where the key it claims asks for something the reader does not know, so that neither 0 nor 1 would be true.
 */
export const exitCodeOf = report => {
  if (!report.accepted) return 1
  if (!report.profile?.known) return 2
  return report.profile.follows === true ? 0 : report.profile.follows === null ? 3 : 1
}

// ---- run from the command line -----------------------------------------------------------------------
/** What the command says when asked with --help, or handed too little: how to run it, and its four numbers. */
export const USAGE = [
  'Use: node reader/read.mjs <schema folder> <package file> [--json]',
  '',
  'It ends with one of four numbers:',
  '  0  the LITE Schema accepts the package, and it follows the key it claims;',
  '  1  it is refused: by the LITE Schema, or by the key it claims;',
  '  2  the LITE Schema accepts it, and no key was judged: it claims none, or one the reader was not handed;',
  '  3  the reader could not do its work: a file it needs is missing, a schema uses something outside the subset of',
  '     JSON Schema it reads, or the key asks for something the reader does not know.',
].join('\n')
const real = f => { try { return fs.realpathSync(f) } catch { return path.resolve(f) } }
if (process.argv[1] && real(process.argv[1]) === real(fileURLToPath(import.meta.url))) {
  const args = process.argv.slice(2)
  const json = args.includes('--json')
  if (args.includes('--help')) { console.log(USAGE); process.exit(0) }
  const [folder, file] = args.filter(a => a !== '--json')
  if (!folder || !file) { console.error(USAGE); process.exit(3) }
  try {
    const report = readPackageFile(folder, file)
    console.log(json ? JSON.stringify(report, null, 1) : inWords(report))
    process.exitCode = exitCodeOf(report)
  } catch (e) {
    if (e instanceof CannotRead || e instanceof OutsideSubset) { console.error(`The reader could not do its work. ${e.message}`); process.exitCode = 3 } else throw e
  }
}
