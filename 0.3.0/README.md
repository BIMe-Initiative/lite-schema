# LITE Schema 0.3.0

**Draft below version 1.0. It may break. © 2026 ChangeAgents AEC Pty Ltd. CC BY 4.0. LITE Schema 0.3.0, release 2, published 12 December 2026.**

**This is the current version,** the one the LITE platform writes. The earlier versions are kept beside it as history, so that a file written to one of them can still be read.

The LITE Schema (LITE-S in its addresses and file names) is the written form of a record about a built asset when it travels between organisations and systems. A file written to it must name who issued it, who it is sent to and the workspace it comes from, and it carries each record as one exact revision. It may also say who wrote a revision, which the LITE Schema does not require. Where a work reference names a Document export, it must give that export's fingerprint; anything else the file cites, such as the package it replaces, may give a fingerprint or leave it out. Nothing in a file is signed below version 1.0: a name in it is what the writer says. The system that sends a file and the system that receives it each keep a data model of their own.

**Every example here is synthetic.** The people, organisations, buildings and products in the worked packages and the conformance cases are invented, and so is every name they are given: any match with a real one is chance. No test or inspection they describe took place.

## Before you read

- **It is a draft below version 1.0.** Any name, field or rule may change, and a later version may not read a file written to this one. Version 1.0 will be the first that is never rewritten.
- **The licence is CC BY 4.0** (https://creativecommons.org/licenses/by/4.0/). Anybody may copy, share and adapt these files for any purpose, commercial too, with credit, a link to the licence, and a note of any change. `LICENCE.md` gives the line for credit.
- **Addresses.** A file of this version is at `https://w3id.org/bimei/lite-s/0.3.0/<file>`. A class has one address with no version, `https://w3id.org/bimei/lite-s/<module>/<name>`, such as `https://w3id.org/bimei/lite-s/need/Requirement`. A field has no address of its own: its class lists it, and its description, where it has one, is in the LinkML file. A class only an earlier version had keeps its address, which opens a notice that names the version that defined it. Cite these addresses, never the host's.
- **Most fields carry no description yet.** 38 of the 217 classes of the modules have a sentence of their own, and 507 of their 1,309 fields. None of the 802 fields without one has a label in `words.json`, and 200 have a mapping to the BIM Dictionary in the LinkML (`exact_mappings`, `close_mappings`, `related_mappings`). Where such a field names another record, `references.json` says what it points at. A field with none of these has only its name, and the class it stands in. For some classes and fields the LinkML also names a term outside the dictionary they are related to, with the reason in `outside_note`.
- **The classes inside a record.** Another 171 of the 217 classes, each for what one field of a record holds, say only that their shape was read from the records the LITE platform holds. Each of them may carry other keys, so a field name misspelt in one is not refused. The remaining 8 are named `Anything`, one in each module, and stand for any value.
- **A record in two parts.** A record travels as its statement, its body, which another tool can make in its own terms, each field named for what it holds; and the platform's own part, where the record has one, in one extension of the revision under the key `lite-p:record`, which another reader keeps and need not read. Joined again, the two give back the record as the platform holds it. Some things in a body still rest on the LITE platform and are not published here: the rules whose version an Edition must give as `compileRules`, the catalogue an Edition's `kind` is taken from, and how the text behind a fingerprint of the platform's own making, such as `basisHash` or `listHash`, is written out. Another tool can carry such a fingerprint, and cannot work it out.
- **Two names for one field.** `references.json` gives each field of a statement that names another record or an Asset Unit, as a package holds it (`inPackage`, and `part` where it is one part of a reference) and as the LITE platform holds it (`path`); `rules-in-package.json` gives every path as a package holds it, and as the platform does under `inApplication`. A field that travels only in the platform's part is in neither, and no rule rests on it.
- **Asset Units.** A Trace link's Asset Unit end, and the `subjectAssetUnit` of an Accountable Claim and of a Finding, give the unit's lasting identifier, the one that survives a copy, and only for a unit the package carries; rule CR-33 checks the last two. The work an Information Packet cites gives the identifier its sender stated. Inside a record's body, any other field still names a unit by the writing system's own identifier, and nothing checks that the package carries that unit.
- **A code is never a name.** A code such as CL-0001 (an Accountable Claim) is a record's code inside the one workspace that wrote it, and means nothing outside it. Its first letters are the LITE platform's habit for the kind, CL for an Accountable Claim, and nothing checks them: a record's kind is its `kind`.
- **Dates and times.** Where the JSON Schema gives a field as a date and time, it is written in one form, such as 2026-11-03T09:30:00Z: the date, a capital T, the hour 00 to 23, the minute and the second each 00 to 59, an optional fraction of a second, and Z or an offset such as +10:00. There is no 60th second. A field given as a date, or a date and time, takes the date alone, or the date and a time in that form. Some fields that speak of a time are given as plain text, such as a Purpose's `effectiveFrom`, and nothing checks how it is written.
- **One version.** A package of this version gives `schemaVersion` as 0.3.0 and nothing else. A package of another version is read against that version's files.
- **Another workspace.** A reference that names a workspace other than the package's own (`issuedFrom.id`) names a revision of that workspace. It is never matched to a revision the package carries, even where the identifiers are the same.
- **What a description says, and what is checked.** A description may say what a writer always does, such as "at least one" or "always given". Where neither the JSON Schema nor a rule between records holds it, nothing here checks it: an Information Gate Verdict with none of its four checks is accepted, and so is a Handover Acknowledgement that names no Asset Unit. The Declaration module says a supported or contradicted Claim cites at least one Evidence Reference. The schema does not check that, nor that a Claim's `basis` holds the evidence and the results the Claim cites. A key can.
- **What a release changes.** These are the LITE team's own files of this version, made ready for a reader outside the team. The draft line is added, and the core is imported from beside each module. The team's notes to itself are taken out, and some sentences are reworded so that they are clear, and true of the files here. In the worked packages and the conformance cases, a name or an identifier that read as a real one, or held a code of the team's work, is replaced by an invented one, and a draft protocol that quoted a real country's law is taken out. How the LITE team tried each reference against the LITE platform, and what the platform answered, is left out of `references.json` and `rules-in-package.json`. What belongs to a key is left out of `words.json` and `conformance/`. Nothing a package must hold is changed.
## What is here

| File | What it is |
| --- | --- |
| `MANIFEST.json` | Every file of this version but itself and the version's page, `index.html`, with its size and sha-256; the release and the date, and, from a second release on, what it replaces. `writtenFrom` names a commit of the LITE team's own repository, which is not public, so that the team can trace a file to it |
| `core.linkml.yaml`, `core.schema.json` | The core: what a package is made of, whatever modules it uses |
| `<module>.linkml.yaml`, `<module>.schema.json` | The 8 modules, one per family of record kinds: acceptance, change, checks, declaration, delivery, need, plan, shared. The JSON Schema decides what a file must hold. It is generated from the LinkML, as the section below says |
| `kinds.json` | Which classes are record kinds, and the kind each is written as in a package |
| `references.json` | For each record kind, which fields name another record or an Asset Unit, and which kinds of record they may name. Not in it, though the JSON Schema gives each as a reference: `fromVerdict` of Asset Role Holding and `targetAssetUnit` of Trace Link. No rule checks the kind of thing they name |
| `rules-in-package.json` | The entries the rules between records are read from, with every word an entry uses defined under `words` |
| `words.json` | The sentence for each rule, a plain name for each record kind and a label for each field of a record kind |
| `examples/` | 24 worked packages: the worked examples of 0.1.0, written again at 0.3.0, each passing the core, its modules and every rule; `EXAMPLES.md` says what each shows |
| `conformance/` | 73 cases for a tool to be tested against: `cases.json` gives each case's expected verdict, the one line that says what it shows, and its twin where it has one. A file in `fail/` is broken in one way; its twin in `pass/` is the same package without the break, and is accepted |
| `reader/` | A reader that shares no code with the LITE platform, which has a check of its own: plain Node, no dependency. It checks a package from the files of this folder alone |

## The rules a schema cannot state

The LITE Schema numbers its rules in one run, CR-1 to CR-33. The core's are written out in full here:

| Rule | What it says |
| --- | --- |
| CR-1 | No two actors in a package share an id |
| CR-2 | Whoever a package names (its issuer, its recipients, the writer of each revision, whom an actor acts for) is an actor it carries. Nobody acts for themselves |
| CR-3 | An Asset Unit is carried once |
| CR-4 | A revision is carried once |
| CR-5 | A record or a work reference is only about an Asset Unit the package carries |
| CR-6 | A first revision names no predecessor, and a later one names one. Where the predecessor is carried too, it is the same record and the number before |
| CR-7 | An extension key is used once |
| CR-8 | A view does not show a moment later than it was issued. A message carries no `asOf` |
| CR-9 | No two actors in a package carry one workspace code |
| CR-26 | Where a work reference names the record that relies on it, that revision is carried, under that code |
| CR-27 | Where a work reference names the record that relies on it, that record states the same work: one entry of its cited work gives the reference's Asset Unit, workspace, Edition, Document export and fingerprint. Judged from LITE Schema 0.3.0, where CR-26 holds for the reference |
| CR-28 | A record is carried at each revision number once: two revisions of one code never share a number. Judged from LITE Schema 0.3.0 |
| CR-29 | An extension key is used once among the extensions of one revision. Judged from LITE Schema 0.3.0 |
| CR-30 | An Asset Unit is not its own parent: its `partOf` never gives its own `guid`. Judged from LITE Schema 0.3.0 |
| CR-31 | A work reference is carried once: no two give the same Asset Unit, workspace, Edition, Document export and fingerprint for the same relying revision. Judged from LITE Schema 0.3.0 |
| CR-32 | Where a work reference cites work of the package's own workspace, and the package carries a record under its Edition code or its Document export code, that record is an Edition, or a Document export. A code of another workspace names no record the package carries. Judged from LITE Schema 0.3.0 |
| CR-33 | An Accountable Claim's or a Finding's subject Asset Unit is a unit the package carries, named by its guid: `subjectAssetUnit` gives the lasting identifier of a unit under `assetUnits`. Judged from LITE Schema 0.3.0 |

CR-10 to CR-12 and CR-14 are read from `references.json`; CR-13 and CR-15 to CR-25 from `rules-in-package.json`. Each rule's sentence is in `words.json`.

## How to check a package

With Node 18 or later, from this folder:

```
node reader/read.mjs . examples/declaration-1-accountable-claim.json
```

It says whether the core accepts the package, whether each record's body passes its module, which rules hold, and which extensions it kept and does not understand: it lists `lite-s:notice`, the draft line. It ends with one of four numbers: 0 when the LITE Schema accepts the package and it follows the key it claims; 1 when it is refused, by the LITE Schema or by the key it claims; 2 when the LITE Schema accepts it and no key was judged, because it claims none or one the reader was not handed; and 3 when the reader could not do its work, such as a file it needs that is missing, or a key that asks for something this reader does not know: use the reader that comes with the key. No key is published with the LITE Schema, so a package the LITE Schema accepts ends with 2 here.

**The JSON Schema decides.** Where the LinkML and the JSON Schema could be read to differ, the JSON Schema here is what a file must hold. The LITE team generates it from the LinkML with a generator of its own, not with LinkML's `gen-json-schema`. It writes JSON Schema draft 2020-12; it closes a class, `additionalProperties: false`, so a field the class does not name is refused, unless the LinkML opens it with `extra_slots`; and a `format` it writes is a check a reader makes, not a note. LinkML's `gen-json-schema` writes a different schema from the same LinkML: an earlier draft, and on some fields a different verdict.

With any JSON Schema validator (draft 2020-12): check the whole file against `core.schema.json`; then, for each entry of `records`, read its `kind`, such as `need:Requirement`, and check its `body` against that class under `$defs` in `need.schema.json`. That covers the shapes. The rules between records need the reader, or a program of your own written from the tables above.

The reader judges whether a file is well formed. Whether to believe what it says is a person's judgement.

## Keys

A key is a named selection of LITE Schema record kinds for one purpose, with tighter rules and a version of its own. It never loosens the LITE Schema: a package that follows a key is first a package the LITE Schema accepts. A key is made of exchanges, and for each it says which record kinds a package carries at least once (`requires`), which it may also carry (`allows`), which every exchange may carry (`common`), and, for a record kind, the fields whose every reference must be to a revision the same package carries (`complete`). A package names the key it follows in its header, in the field `profile`, which keeps its older name in the files: the key's name, its version and the exchange.

**No key is published with the LITE Schema.** Keys are published apart from it by those who own them, through repositories of their own. One conformance case claims a key the reader does not know, to show it is then judged against the LITE Schema alone.

## Versions and releases

- **A change to what a package must hold takes a new version**, in a folder of its own beside this one. This version's address keeps answering.
- **A correction of words only** replaces the files at this address as a new release of this version. Its manifest names the one it replaces by sha-256, and a line is added below.
- **A withdrawn version still answers**, with a notice in its manifest and on the landing page. Withdrawing is a notice, never a recall: the licence lets anybody keep a copy.

Releases of this version:

- Release 1, published 12 December 2026. Manifest sha-256 `46490041b7bea5f9f1e77c2374cd2d1d23318349ccd63291319fa6267d870217`.
- Release 2, published 12 December 2026. This release.

## Two licences

These files carry the Creative Commons Attribution 4.0 International licence (CC BY 4.0, https://creativecommons.org/licenses/by/4.0/). The LITE Concept and Record Map is a separate work under its own licence, the Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International licence (CC BY-NC-SA 4.0, https://creativecommons.org/licenses/by-nc-sa/4.0/); anything derived from the map stays under the map's licence. The licence here covers the LITE Schema. It does not cover the LITE platform, its code, or the LITE framework papers. This says which licence applies and is not legal advice.

## Comments

Anyone with a GitHub account can comment through the comment form, https://github.com/BIMe-Initiative/lite-schema/issues/new?template=comment.yml, naming this version and the file. Each comment is answered accepted, accepted in part, or not accepted, with a reason. Comments are gathered by version of the LITE Schema, and read and answered at each version, not by a deadline. A comment on a key goes to the repository that publishes the key, not here.

The comments that help most say what could not be followed without asking, and whether a second program written from these files alone reaches the same verdicts as the reader.
