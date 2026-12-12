# LITE Schema 0.2.0 – worked examples for the modules

**Draft below version 1.0. It may break. © 2026 ChangeAgents AEC Pty Ltd. CC BY 4.0. LITE Schema 0.2.0, release 1, published 12 December 2026.**

These are the worked examples of LITE Schema 0.1.0, written again at 0.2.0 as the LITE platform writes it: each record travels as its statement, with the platform's own part, where it has one, in one extension of its revision, under the key `lite-p:record`. The records, the counts and the notes below are 0.1.0's.

Each file is a whole core package: one record of a module, as the application's own rule accepts it, with the records
it points at one step out. Every package passes the core, each body passes its module, and none breaks a rule CR-1 to CR-26. The records are the synthetic samples' own.

| Module | File | The record | From | Records carried | Kinds carried | Revision references |
|---|---|---|---|---|---|---|
| Shared records | `shared-1-party.json` | Party PT-0013 | worked-contract-function | 2 | Party | 0 |
| Shared records | `shared-2-asset-role-holding.json` | Asset Role Holding RH-0003 | Larkspur Court | 2 | Asset Role Holding, Party | 0 |
| Shared records | `shared-3-party-relationship.json` | Party Relationship PR-0001 | Larkspur Court | 3 | Party, Party Relationship | 0 |
| Need | `need-1-purpose.json` | Purpose PI-003 | Fenwick University campus | 3 | Outcome, Party, Purpose | 0 |
| Need | `need-2-decision-record.json` | Decision Record DK-0002 | Fenwick University campus | 6 | Decision Record, Information Gate Verdict, Information Requirement, Party, Purpose, Verification Result | 5 |
| Need | `need-3-requirement.json` | Requirement RQ-0001 | Larkspur Court | 2 | Party, Requirement | 0 |
| Plan | `plan-1-information-agreement.json` | Information Agreement AG-0001 | Fenwick University campus | 4 | Information Agreement, Information Requirement, Party | 1 |
| Plan | `plan-2-verification-plan.json` | Verification Plan VP-0002 | Larkspur Court | 8 | Evidence Reference, Party, Requirement, Verification Plan | 8 |
| Delivery | `delivery-1-information-deliverable.json` | Information Deliverable DL-0001 | Larkspur Court | 3 | Information Deliverable, Party | 0 |
| Delivery | `delivery-2-information-packet.json` | Information Packet IP-0002 | Larkspur Court | 2 | Information Packet, Party | 0 |
| Delivery | `delivery-3-gate-submission.json` | Gate Submission GS-0002 | Larkspur Court | 4 | Gate Submission, Information Gate Verdict, Information Packet, Party | 0 |
| Checks | `checks-1-product-declaration.json` | Product Declaration DC-0001 | worked-evidence-window | 2 | Party, Product Declaration | 0 |
| Checks | `checks-2-installed-item-assertion.json` | Installed Item Assertion IJ-0001 | worked-installed-product | 5 | Deliverable Definition, Installed Item Assertion, Party, Product Declaration, Requirement | 3 |
| Checks | `checks-3-product-join-review.json` | Product Join Review JV-0001 | worked-larkspur-cb17 | 3 | Installed Item Assertion, Party, Product Join Review | 4 |
| Declaration | `declaration-1-accountable-claim.json` | Accountable Claim CL-0002 | Fenwick University campus | 3 | Accountable Claim, Outcome, Party | 1 |
| Declaration | `declaration-2-claim-dependency.json` | Claim Dependency CD-0001 | worked-claim | 4 | Accountable Claim, Claim Dependency, Party | 8 |
| Declaration | `declaration-3-claim-dependency-replaces.json` | Claim Dependency CD-0001 | worked-claim-replaces | 4 | Accountable Claim, Claim Dependency, Party | 7 |
| Acceptance and custody | `acceptance-1-receiving-review.json` | Receiving Review RR-0001 | Fenwick University campus | 3 | Information Deliverable, Party, Receiving Review | 1 |
| Acceptance and custody | `acceptance-2-handover-acknowledgement.json` | Handover Acknowledgement HA-0001 | Larkspur Court | 7 | Evidence Reference, Handover Acknowledgement, Information Deliverable, Information Gate Verdict, Party, Party Relationship | 5 |
| Acceptance and custody | `acceptance-3-information-gate-verdict.json` | Information Gate Verdict GV-0002 | Larkspur Court | 2 | Information Gate Verdict, Party | 0 |
| Change | `change-1-configuration-baseline.json` | Configuration Baseline BL-0001 | Larkspur Court | 12, and 45 more it points at are not carried | Configuration Baseline, Party, Party Relationship | 60 |
| Change | `change-2-asset-change.json` | Asset Change CH-0001 | Larkspur Court | 4 | Asset Change, Configuration Baseline, Party, Party Relationship | 61 |
| Change | `change-3-impact-review.json` | Impact Review IV-0002 | Larkspur Court | 12, and 57 more it points at are not carried | Impact Review, Party, Party Relationship | 72 |

## What the samples do not hold, and how a module example says so

These notes are about the module examples in the table above. `message.json` is the core's own example, of a message: it carries two Asset Units, and its record names who wrote its revision.

- **Who wrote a revision.** The writer is the Party the writer's signed-in identity was bound to when the revision
  was written. The samples' rows were written by a seeding script and carry no such Party, so no revision
  here names a writer. Nobody is named in their place.
- **Asset Units.** None of these packages carries an Asset Unit, and no record in them says which it is about.
  The bodies name units by the application's own unit id.
- **Who it was sent to.** The samples record no sending. Each package is a view of the record on the date of its
  latest revision, addressed to another Party of the workspace.
- **Identifiers in the worked examples.** Where a record comes from a test fixture, its revision identifiers are given
  the form the application mints, in the travelling copy only.

## How a record is chosen

For each module, the first three of its record kinds that a sample holds. For each kind, the latest revision the rule
accepts whose package points at the most kinds of record, then the smallest. Larkspur Court is looked in first, then
the campus, then the others. Where a module's kinds run out before two examples, a second record of a kind already
shown is taken, and the Declaration module also shows a link by which one person's Claim replaces another's.
A record that points at more than 30 others is carried with the 11 smallest, and the listing says how
many are left out, of the kinds the version has: a package need not carry all a record points at, and the rules judge what is carried. A
Configuration Baseline is taken as saved, since its rule judges a write against the workspace at that moment.
