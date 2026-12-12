# The LITE Schema

**Draft below version 1.0. It may break. © 2026 ChangeAgents AEC Pty Ltd. CC BY 4.0. LITE Schema 0.3.0, release 1, published 12 December 2026.**

The LITE Schema (LITE-S in its addresses and file names) is the written form of a record about a built asset when it travels between organisations and systems. A file written to it must name who issued it, who it is sent to and the workspace it comes from, and it carries each record as one exact revision. It may also say who wrote a revision, which the LITE Schema does not require. Where a work reference names a Document export, it must give that export's fingerprint; anything else the file cites, such as the package it replaces, may give a fingerprint or leave it out. Nothing in a file is signed below version 1.0: a name in it is what the writer says. The system that sends a file and the system that receives it each keep a data model of their own.

It is a draft below version 1.0: any name, field or rule may change, and a later version may not read a file written to an earlier one. Every example in it is synthetic.

Its pages are at https://w3id.org/bimei/lite-s/. Cite its addresses, never this repository's: a file at `https://w3id.org/bimei/lite-s/<version>/<file>`, a class at `https://w3id.org/bimei/lite-s/<module>/<name>`. A field has no address of its own: its class lists it, and its description, where it has one, is in the LinkML file. A class only an earlier version had keeps its address, which opens a notice that names the version that defined it.

## Versions

| Version | Release | Published | State |
| --- | --- | --- | --- |
| 0.3.0 | 1 | 12 December 2026 | Current |
| 0.2.0 | 1 | 12 December 2026 | History |
| 0.1.0 | 1 | 12 December 2026 | History |

0.3.0 is the current version, the one the LITE platform writes; the others are kept as history, so that a file written to one of them can still be read. From 0.2.0 a record travels as a statement another tool can make in its own terms, with the platform's own fields, where it has any, in one extension beside it; in 0.1.0 a record travels close to the shape the platform holds it in. Each version folder holds its own README, licence and manifest, and a reader that checks a file with no other software.

## Comments

Comments come through the comment form, [Comment on the LITE Schema](https://github.com/BIMe-Initiative/lite-schema/issues/new?template=comment.yml), which needs a GitHub account. It asks for the version and the file, whether the comment is general, technical or editorial, the comment, the change you would make, and whether we may name you.

- Each comment is answered accepted, accepted in part, or not accepted, with a reason.
- Comments are gathered by version of the LITE Schema, and read and answered at each version, not by a deadline.
- A comment on a key goes to DOCie keys on GitHub, https://github.com/docie-keys, through the comment form of the repository that publishes the key, not here. No key is published with the LITE Schema.

## How these files are made

The files are written by a script from the LITE team's repository. A change is made there and released again, never edited here. A change to what a package must hold takes a new version, in a folder of its own; a correction of words is a new release of the same version, whose manifest names the one it replaces. A withdrawn version still answers, with a notice.

## Licence

CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). See `LICENCE.md`. Credit it as: The LITE Schema, by the BIMe Initiative (https://w3id.org/bimei/lite-s/), CC BY 4.0.
