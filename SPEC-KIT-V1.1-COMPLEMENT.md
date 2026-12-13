# New Smile Dental Clinic: Spec Kit v1.1 (complement to the first Spec Kit)

**Audience: an AI coding model taking over an existing, working application.**
**Owner's language: Arabic (replies to the owner in Arabic, in simple words). UI language of the app: French.**

## 0. READ THIS FIRST

You are continuing an **existing** Electron + React + TypeScript desktop app for a dental clinic (offline, French UI, Algerian dinars). Version 1 was built from the first Spec Kit (tasks T001 to T097, all implemented) and has been installed in the clinic for a trial. The owner found bugs and asked for changes. This document tells you exactly what to change, what never to touch, and in which order.

**Your job:** complete the tasks T100 to T133 below, **one task at a time**, changing only what each task says. Do not redesign, refactor, rename, reformat, or upgrade anything outside the task. Do not invent requirements.

**How to start**
1. Read `PROGRESS.md` and `AI_HANDOFF.md` in the project root (history and current state).
2. Read this whole file once. Appendix A is the version 1 technical plan; read only the sections a task names.
3. Run `npm run typecheck && npm run lint && npm test -- --run`, report the counts (baseline: 200 tests in 77 files, or the last count in `PROGRESS.md`). If they differ, stop and tell the owner.
4. **Ask the owner which task id to run.** If the owner does not say, start with T100. Never start the next task by yourself.

**How to finish every task**
1. Run the three checks again. The test count must not drop. Never delete or loosen an existing test.
2. Update `PROGRESS.md` and `AI_HANDOFF.md`.
3. Only if everything is green: `git add -A && git commit -m "<TASK-ID>: <short title>"`. Never push.
4. Reply with the final report (format in section 6.16).

**Manual steps.** Printing on a real printer, startup time on the clinic PC, the installer, the USB drive, and disk encryption cannot be done by you. Prepare the exact steps, ask the owner for the result, and leave the task open until you have the evidence.

**Talking to the owner.** The owner is not a programmer. Answer in simple Arabic, short sentences, no jargon. Tell the owner exactly what to click or type when you need something from them.

**Precedence.** Where this file conflicts with Appendix A (version 1 plan), this file wins.

---

# PART 1: CONSTITUTION

## 1. Constitution (non-negotiable rules)

Every task must respect these. Paste them at the top of every model session.

1. **C1 Offline.** No network calls at runtime, no CDN assets, no telemetry. Fonts and libraries are bundled.
2. **C2 French UI.** Every user-visible string comes from `t('key')` backed by `src/renderer/i18n/fr.ts`. Code, comments, and identifiers are English.
3. **C3 Money.** Amounts are integers in Algerian dinars (DA). Never use floats for money. Display only through `formatDA()`.
4. **C4 Dates.** Business days are strings `YYYY-MM-DD` in the Africa/Algiers time zone; times are `HH:mm`; timestamps are ISO-8601 UTC strings. Never compare days as `Date` objects.
5. **C5 Roles.** Permissions are enforced in the main process on every IPC call. Hiding buttons in the UI is not security.
6. **C6 Electron security.** `contextIsolation: true`, `nodeIntegration: false`, `sandbox: true` for the renderer. The preload exposes only the typed `window.api`.
7. **C7 Data access.** The UI never imports Realm. All data goes through repository interfaces in `src/shared/repositories`.
8. **C8 Pure logic.** Business rules live in `src/shared/logic` as pure functions with unit tests. Components contain no business logic.
9. **C9 No hard deletes of money records.** Payments and expenses are cancelled with a reason, never deleted. Every create, update, cancel, and delete on payments, expenses, stock, users, and settings writes an `AuditLog` row.
10. **C10 Free dependencies only.** MIT, Apache-2.0, BSD, or ISC licenses. Adding a dependency needs a one-line justification in the task.
11. **C11 Strict TypeScript.** `strict: true`, no `any`, no `@ts-ignore`, ESLint clean.
12. **C12 Small units.** Files under 250 lines, one React component per file, functions under 40 lines.
13. **C13 Responsive and accessible.** Breakpoints 360 / 768 / 1280 px, touch targets at least 44 px, visible focus states, labels on all inputs.
14. **C14 Design tokens.** Colors, radii, and spacing come from tokens (plan 3.10). No raw hex values in components.
15. **C15 Tests.** Every logic function has unit tests. Every task ends with typecheck, lint, and tests green.
16. **C16 No guessing.** If something is not in the spec or plan, stop and leave a `TODO(spec)` note.

---

# PART 2: CHANGE SPECIFICATION (what to change)

## 6. Continuation kit (Phase 6): changes after the first clinic trial

This file is for a **new AI model taking over an application that already exists**. The files in `specs/001-clinic-app/` stay valid. Where this file conflicts with them, **this file wins**. The goal is to change only what is listed here, without breaking anything that already works, and without the model inventing anything. Section numbers match the original single document.

### 6.1 Starting situation (facts from the previous model's handoff files)

- Tasks T001 to T097 are implemented. Baseline: `typecheck`, `lint`, and `npm test` pass with **200 tests in 77 files**.
- Still open from before: T052 (A5 receipt visual check), T093 (startup under 3 s on the clinic PC), T095 (installer clean install, upgrade keeping data, portable from USB), NFR-1, NFR-2, NFR-5.
- The app was installed on the clinic PC and tried by the owner. Findings are the change requests below (CR and BUG items).
- Source of truth for history: `PROGRESS.md` and `AI_HANDOFF.md` in the project root. The project root path is in those files.
- Known behaviors to keep: Realm is owned by the main process; renderer talks through typed IPC and preload; browser preview uses `browserApi.ts` and needs every new channel too; money is integer DA; days are `YYYY-MM-DD`; all UI text via `t()`.

### 6.2 Session start protocol (every session, in this order)

1. Read `PROGRESS.md`, `AI_HANDOFF.md`, the constitution, and this file. Do **not** read the whole repository.
2. Run `npm run typecheck && npm run lint && npm test -- --run` and write the counts in your first message. They must match the last recorded counts, or you stop and report the difference.
3. Take **one** task from `tasks.md` (6.15). Read only the files that task names.
4. Write or update tests first, then implement.
5. Run the three checks again. Test count must not go down. Any existing test you change must be listed in the commit message with the CR number that justifies it.
6. Update `PROGRESS.md` and `AI_HANDOFF.md`, then commit with the task id.

### 6.3 Guardrails (non-negotiable)

| ID | Rule |
|---|---|
| G1 | Do only the task you were given. No refactors, renames, formatting-only edits, dependency upgrades, or "improvements" outside the task. |
| G2 | Before the first change: `git tag pre-phase6` (run `git init` and commit first if the folder is not a repository), and ask the owner to copy the clinic data folder (`%APPDATA%\New Smile Dental Clinic`) as a backup before installing any new build. |
| G3 | **Protected logic, do not edit** unless a task names it: `src/shared/locum.ts`, `balance.ts`, `numbering.ts`, `overlap.ts`, `allergy.ts`, the backup and restore modules, authentication and lockout code, the repository contract tests, and their tests. Their test files must stay green and unchanged. |
| G4 | **Schema changes are additive only**: new optional fields and new objects. Never rename, retype, or remove a field or object. Bump `schemaVersion` exactly once in this phase (task T113) and test the migration on a copy of a database created by the current version. |
| G5 | **Legacy data must still display.** Old free-text values (gender, appointment reason, expense category, stock category, dosage) stay readable. Use the legacy-safe select of CR-08; never rewrite old records silently. |
| G6 | Permissions are enforced in the main process (C5). When a UI element is hidden, the matching IPC call must also be refused and tested. |
| G7 | Every new IPC channel is added to the typed channel map, the preload, the main handler, **and** `browserApi.ts`. |
| G8 | All new French text goes into `fr.ts`. No hard-coded strings. |
| G9 | No new dependency without the owner's written approval. None is expected in this phase. |
| G10 | If a request is unclear or conflicts with an existing decision, stop and add the question to `docs/QUESTIONS.md`. Do not guess. |
| G11 | Tests use synthetic data only. Never read or modify a real clinic database. Packaged-app tests use an isolated `NEW_SMILE_USER_DATA_DIR`. |
| G12 | Do not claim a task or the application is complete unless its "Done when" condition is demonstrated. Do not mark T052, T093, T095 complete without the manual evidence they ask for. |
| G13 | Never loosen or delete an existing test to make a task pass. |
| G14 | Keep source files under 250 lines and the design tokens rule (no raw hex in components). |

### 6.4 Change register

Each item has an id, a decision, and the area it touches. "Assumption" items were decided on the owner's behalf, and the owner has **confirmed** them (see 6.5).

**Bugs**

| ID | Problem | Required outcome |
|---|---|---|
| BUG-1 | Dashboard stays on "Chargement" for all roles | Root cause found and fixed on an empty database; loading, error (French message plus "Réessayer" button), and empty states all exist; regression tests for owner, locum, reception on an empty database |
| BUG-2 | Financial reports (`/reports`) stay on "Chargement" | Same treatment as BUG-1. Check first whether BUG-1 and BUG-2 share one cause |
| BUG-3 | Patient tabs Soins, Rendez-vous, Documents show "Ce module sera disponible dans une prochaine étape" | Soins was recorded as done (T044), so find out why it shows a placeholder (stale wiring, wrong build, or regression). All three tabs work (CR-14, CR-15) |
| BUG-4 | No way back: no Back control in the app; print pages have no shell | CR-01 |

**Change requests**

| ID | Request | Area |
|---|---|---|
| CR-01 | Back navigation everywhere (section 6.12) | renderer layout, print pages |
| CR-02 | Use pink, light blue, and burgundy with a feminine touch; dental icons (section 6.11) | styles, layout, icons |
| CR-03 | Clinic logo upload in Paramètres, used in app and documents (section 6.14) | settings, print pages |
| CR-04 | Patient `sexe` becomes a dropdown: Homme, Femme, Enfant | patients |
| CR-05 | Button to delete a treatment plan (grouping only) | treatments |
| CR-06 | Prescription `posologie` chosen from an owner-managed list | prescriptions, settings |
| CR-07 | Prescription shows medication `forme`, owner name only, and patient age | prescription print |
| CR-08 | Legacy-safe dropdown component and enumerations (section 6.8) | shared UI |
| CR-09 | Appointment `motif` dropdown | appointments |
| CR-10 | Expenses: optional description, category dropdown, remove supplier field | expenses |
| CR-11 | Stock category dropdown | stock |
| CR-12 | Odontogramme with realistic teeth and automatic state from treatments (section 6.10) | patient page |
| CR-13 | Permission changes for reception and locum (section 6.6) | permissions, nav, services |
| CR-14 | Patient tab Rendez-vous | patient page |
| CR-15 | Patient tab Documents (files stored inside the database) | patient page, schema |
| CR-16 | Finish earlier open work: T052, T093, T095, NFR-5, plus the user guide update | verification |

### 6.5 Assumptions made on the owner's behalf (confirmed by the owner)

A1 reception dashboard shows no money figures. A2 only the owner closes the day. A3 reception keeps the read-only Impayés list and patient balance. A4 reception can record stock entries (`in`) and exits (`out`); adjustments stay owner-only. A5 locum can read the prescription history of any patient but edit only their own prescriptions. A6 deleting a plan keeps its treatments and does not change balances. A7 prescriptions show the owner's title, name, and professional id only. A8 locum cannot cancel payments or close the day. A9 documents: owner and locum add, owner deletes, reception reads. A10 the posology list starts empty (no medical content is invented).

### 6.6 Permissions v2 (replaces the block in plan 3.7)

```ts
export type Role = 'owner' | 'locum' | 'reception';
const ALL: Role[] = ['owner', 'locum', 'reception'];
export const PERMISSIONS = {
  'patients.read': ALL, 'patients.write': ALL, 'patients.delete': ['owner'],
  'users.manage': ['owner'], 'settings.manage': ['owner'], 'backup.manage': ['owner'],
  'appointments.read': ALL, 'appointments.write': ALL,           // locum: own dentistId only (service)
  'treatments.read': ALL, 'treatments.write': ['owner', 'locum'],  // locum: own only (service)
  'catalog.manage': ['owner'],
  'payments.read': ALL,                                            // locum: own dentistId only (service)
  'payments.create': ['owner', 'locum'],                           // CHANGED: reception removed, locum added (own patients/treatments only)
  'payments.cancel': ['owner'],
  'cash.read': ['owner'], 'cash.close': ['owner'],                  // CHANGED: reception removed
  'expenses.manage': ['owner'], 'reports.read': ['owner'],
  'stock.read': ALL,
  'stock.item.write': ['owner', 'reception'],                      // NEW: add or edit a product
  'stock.in': ['owner', 'reception'],                              // CHANGED: reception added
  'stock.out': ['owner', 'locum', 'reception'],                    // CHANGED: reception added
  'stock.adjust': ['owner'],
  'rx.read': ['owner', 'locum'],                                   // CHANGED: reception removed; locum reads all history
  'rx.write': ['owner', 'locum'], 'rx.delete': ['owner'],          // locum edits only own (service)
  'rx.catalog': ['owner', 'locum'],                                // medications and templates
  'rx.posology': ['owner'],                                        // NEW: manage the posology list
  'cards.generate': ALL,
  'documents.read': ALL, 'documents.write': ['owner', 'locum'], 'documents.delete': ['owner'],  // NEW
  'locum.viewOwn': ['owner', 'locum'], 'locum.viewAll': ['owner'], 'locum.payout': ['owner'],
  'dashboard.read': ALL,                                           // content by role (service)
  'notifications.read': ALL,
} as const satisfies Record<string, readonly Role[]>;
```

Rules that follow:

- Reception: no Paiements creation, no Caisse du jour (route, nav item, IPC), no Ordonnances (nav item, patient tab, IPC `rx:*`, print route). Reception keeps patients, appointments, cards, stock writes, Impayés (read), payments list (read).
- Locum: `payments:create` forces `dentistId` to the locum's own id and refuses treatments of another dentist. The locum gets a Paiements entry in the navigation but no Caisse du jour.
- The exhaustive permission test of T006 must be updated to this block and must assert every role against every permission.
- Dashboard content by role: owner everything; locum only own figures and own share; reception appointments, waiting room, new patients, low stock, with **no money values**.

### 6.7 Data model additions (schema version +1, additive only)

Bump `schemaVersion` once. Add:

```ts
// Embedded object extended:
PrescriptionItem: { ..., form: 'string?' }              // snapshot of the medication form at prescription time

// Existing object extended:
TreatmentCatalog: { ..., toothEffect: 'string?' }       // none|filled|root_canal|extracted|crown|implant|prosthesis

// New objects:
PosologyOption: { _id: 'string', label: 'string', sortOrder: { type: 'int', default: 0 }, isActive: { type: 'bool', default: true } }
PatientDocument: { _id: 'string', patientId: { type: 'string', indexed: true }, title: 'string', fileName: 'string',
                   mimeType: 'string', sizeBytes: 'int', day: 'string', notes: 'string?', createdBy: 'string', createdAt: 'string' }
PatientDocumentFile: { _id: 'string' /* same id as the document */, data: 'data' }
```

Migration rules: for each existing `TreatmentCatalog` item set `toothEffect` from the default table in 6.10 using its category, anything unknown becomes `none`; for each existing prescription item fill `form` from the `Medication` with the same name if it exists, else leave null. Do not touch any other field. Branding (logo) uses the existing `Setting` object with key `branding`, so it needs no schema change. Documents are stored as binary **inside the database** (not as loose files) so the existing backup and restore already include them. Maximum 10 MB per document.

### 6.8 Enumerations and the legacy-safe select (CR-04, CR-08, CR-09, CR-10, CR-11)

Create `src/shared/enums.ts` with codes and French labels from `fr.ts`:

| Enum | Code -> French label |
|---|---|
| `gender` | `male` Homme, `female` Femme, `child` Enfant |
| `appointmentReason` | `new_care` Nouveau soin, `extraction` Extraction, `follow_up` Suivi, `check` Contrôle, `finishing` Finition |
| `expenseCategory` | `salary` Salaire, `waste` Déchets, `rent` Location, `bills` Factures, `taxes` Impôts, `insurance` Assurance, `prosthetist` Prothésiste, `counters` Comptoirs, `other` Autre |
| `stockCategory` | `consumable` Consommable, `equipment` Matériel, `supply` Fourniture, `other` Autre |

First inspect how each field is stored today (labels or codes) and keep the existing field types. New records store the **code**. `enumLabel(enum, value)` returns the French label for a code, or the raw stored text for a legacy value. `LegacySelect` is a dropdown that shows the new options and, when editing a record whose value is not in the list, also shows that old value as a disabled extra option so saving does not erase it.

Specific behavior:

- Expenses: `description` becomes optional (zod, form, service, tests). Remove the supplier field from the form, the zod schema, and the list. Keep the database field untouched. Reports group by code, and legacy categories appear under their own text.
- The R9 note in the plan that said lab invoices are entered in category Laboratoire now reads: category **Prothésiste**.
- Appointment reason is a required choice; legacy text stays displayed in the calendar and the card.

### 6.9 Prescriptions (CR-06, CR-07)

- **Posology list:** a screen in Paramètres (owner only) to add, edit, reorder, deactivate options (`PosologyOption`). In the prescription editor, `dosage` is a dropdown of active options, no free text. If the list is empty, the editor shows "Aucune posologie configurée. Demandez au propriétaire de la créer." and the owner sees a shortcut to the posology screen. Existing prescriptions keep their old dosage text.
- **Forme:** when a medication is added, copy `Medication.form` into the item's `form`. Print as `Name (Forme)` when `form` is present, otherwise `Name`.
- **Header:** show only the owner (title, full name, professional id). The owner is the active user with role `owner`; if there are several, the oldest by `createdAt`. The issuing dentist is no longer printed. `Prescription.dentistId` is still stored.
- **Patient line:** `Prénom Nom, 34 ans` using `ageFromBirthDate(birthDate, prescription.day)`. Under 1 year show months (`8 mois`). No birth date means no age is printed.
- The one-page A5 rule with 8 medications must still hold after these changes.

### 6.10 Odontogramme (CR-12)

**Shapes.** Replace the current tooth drawing with anatomical side-view tooth shapes (crown and roots), drawn as original SVG inside the project (no copied assets, no new dependency). Families chosen from the FDI digit: permanent teeth 1-2 incisor, 3 canine, 4-5 premolar, 6-8 molar; primary teeth (51-85) 1-2 incisor, 3 canine, 4-5 primary molar. Upper teeth have roots up, lower teeth have roots down; right and left are mirrored. Typical root counts: upper incisor, canine 1; upper premolar 1 to 2; upper molar 3; lower incisor, canine, premolar 1; lower molar 2. Layout: upper arch 18 to 11 and 21 to 28, lower arch 48 to 41 and 31 to 38; primary teeth in a separate row shown for patients under 13 or when a primary tooth has a record, with a toggle.

**Visual states.** `healthy`, `caries` (dark spot), `filled` (colored patch on the crown), `root_canal` (colored line in the root), `crown` (cap color on the crown), `missing` (faded dashed outline), `implant` (screw shape in place of roots), `prosthesis` (pink overlay). Overlays: `planned` (dashed ring) and `in_progress` (pulsing dot, none under reduced motion). Clicking a tooth opens a side panel with its treatment history and a manual state control. A legend is always visible.

**Automatic derivation** (pure function `deriveOdontogram`, in `src/shared/logic/odontogram.ts`, with tests):

1. Build events per tooth: each **done** treatment adds one event for **every** tooth in `treatment.teeth`, with effect from its catalog item's `toothEffect`; each manual state saved in `Patient.odontogram` adds an event with its `updatedAt`.
2. Sort events by `(day, createdAt)`; for manual events use the date part of `updatedAt` as day and `updatedAt` as createdAt.
3. Apply in order: effect `none` changes nothing; `filled`, `root_canal`, `crown`, `implant`, `prosthesis` set that state; `extracted` sets `missing`; a manual state sets that state.
4. A **planned** or **in_progress** treatment never changes the state; it only adds the overlay for that tooth.
5. The last applied event wins. Teeth with no events are `healthy`.

Test vectors:

| # | Events on tooth 16 | Result |
|---|---|---|
| 1 | none | healthy |
| 2 | filling done 2026-01-10 | filled |
| 3 | filling done 2026-01-10, extraction done 2026-03-01 | missing |
| 4 | extraction done 2026-03-01, implant done 2026-06-01 | implant |
| 5 | filling planned | healthy + planned overlay |
| 6 | root canal in progress | healthy + in_progress overlay |
| 7 | manual caries 2026-02-01, filling done 2026-03-01 | filled |
| 8 | filling done 2026-03-01, manual caries 2026-04-01 | caries |
| 9 | bridge (effect crown) done on teeth 14, 15, 16 | each of 14, 15, 16 is crown |
| 10 | consultation (effect none) done | healthy |
| 11 | two events same day, later `createdAt` is extraction | missing |

**Default `toothEffect` by catalog category** (used by the migration and the seed; the owner can change it in the catalog screen, which gains a "Effet sur la dent" column): Consultation none; Détartrage none; Soins conservateurs (Obturation) filled; Dévitalisation (Endodontie) root_canal; Extraction extracted; Chirurgie none; Couronne crown; Bridge crown; Prothèse amovible prosthesis; Prothèse complète prosthesis; Orthodontie none; Blanchiment none; Implantologie implant; Pédodontie none. After the upgrade the owner should review this column once.

### 6.11 Design refresh (CR-02)

Only appearance changes: no route, layout structure, data, or behavior changes. Use the existing tokens (plan 3.10); add tokens only for gradients and shadows.

| Area | Specification |
|---|---|
| Background | `--bg` with a very soft vertical gradient to `--sky-50` |
| Sidebar | white to `--sky-50` gradient; item icon in a rounded chip; hover `--pink-100`; active item `--burgundy-700` background with white text and a small pink marker |
| Topbar | white, logo and clinic name on the left, then Back control, search, notification bell, avatar circle in `--pink-300` with the user's initials |
| Page header | soft banner `--pink-100` to `--sky-50`, burgundy title, a decorative dental illustration icon on the right (`aria-hidden`) |
| Buttons | primary burgundy; secondary soft pink background with burgundy text; tertiary sky outline; danger red |
| Cards | radius 16 px, soft shadow, white or `--sky-50`; KPI cards get a colored icon chip and a colored left accent |
| Tables | header on `--pink-100`, hover row `--sky-50`, status badges in soft tints |
| Empty states | a dental icon and one friendly French sentence |
| Login | split layout: logo, soft circles in pink and sky, a smile icon, burgundy primary button |
| Motion | hover lift and 150 to 200 ms transitions; disabled under `prefers-reduced-motion` |

Rules: pink is used for backgrounds, chips, and accents, **never for body text on white** (contrast). Text contrast at least 4.5:1. Icons next to a label are `aria-hidden`; icon-only buttons have an `aria-label`.

**Icons.** Use lucide-react for general icons and a small **custom SVG dental set** in `components/icons/dental/` drawn in the project: `ToothIcon`, `ToothCrownIcon`, `ImplantIcon`, `ToothbrushIcon`, `DentalMirrorIcon`, `BracesIcon`, `SmileIcon`. Verify that each lucide icon name exists in the installed version; use a fallback if not.

| Module | Icon |
|---|---|
| Tableau de bord | `LayoutDashboard` |
| Patients | `UserRound` |
| Rendez-vous | `CalendarHeart` |
| Soins | `ToothIcon` |
| Paiements | `Wallet` |
| Part du remplaçant | `Percent` |
| Dépenses | `Receipt` |
| Stock | `Package` |
| Ordonnances | `Pill` |
| Cartes de RDV | `Ticket` |
| Rapports | `BarChart3` |
| Paramètres | `Settings` |
| Notifications | `Bell` |

Dashboard greeting: "Bonjour, {nom}" with `SmileIcon`.

### 6.12 Back navigation (CR-01)

- `BackButton` (icon `ArrowLeft`, label "Retour"): calls `navigate(-1)` when the router history has an earlier entry, otherwise goes to a fallback route given as a prop (the module's list page). Shown in the Topbar on every route except `/`. Keyboard shortcut `Alt+Left`.
- Print routes have no shell, so add `PrintToolbar` with "Retour" and "Imprimer" (and "PDF" where it already exists). It has the class `no-print` and is hidden in `@media print`. It is also hidden when the URL contains `?capture=1` or `?pdf=1`, which the hidden print windows for PDF and PNG must add, so the toolbar never appears in a PDF or PNG.
- In the hidden print windows no Back control is needed.

### 6.13 Patient tabs (BUG-3, CR-14, CR-15)

- **Soins:** list and form already specified in T044 and T045; make it show in the tab and keep the plan delete control (CR-05): trash icon in the plan header, a confirm dialog "Supprimer ce plan ? Les soins resteront dans le dossier.", channel `plans:delete` with permission `treatments.write`; it clears `planId` on linked treatments, removes the plan, writes an audit entry with the number of treatments unlinked; prices and balance do not change.
- **Rendez-vous:** list of the patient's appointments split into "À venir" and "Passés", status badge, reason via `enumLabel`, a "Nouveau rendez-vous" button with the patient preselected, and a link to that day in the calendar.
- **Documents:** channels `documents:list` (metadata only), `documents:add`, `documents:open` (returns bytes), `documents:delete`. Accepted types: PNG, JPEG, WebP, PDF; maximum 10 MB; reject others with a French message. UI: a list with title, file name, date, size, "Ouvrir" (images in a viewer, PDF through the system viewer or an embedded frame), "Supprimer" for the owner only with confirmation. Audit add and delete. In browser preview keep files in memory with a 2 MB limit and say so in the UI message.

### 6.14 Clinic logo (CR-03)

- In Paramètres (owner only): choose an image (PNG, JPEG, WebP, SVG; input up to 2 MB), downscale in the renderer to at most 512 x 512 px and store as a data URL in `Setting` key `branding` (target under 300 KB). A "Supprimer le logo" button restores the default bundled mark.
- Show the logo in the sidebar or topbar, the login screen, and the headers of the receipt, prescription, and appointment card, keeping the A5 and card layouts within their pages.
- The logo is included in backups automatically because it lives in the database.

---

# PART 3: TASKS

### 6.15 Phase 6 tasks (one per session, in order)

Same format as `specs/001-clinic-app/tasks.md`. **[STRONG]** tasks go to a stronger model once. Task ids continue after T097. Section references (6.x) point to `spec.md` in this folder; plan references (3.x) point to `specs/001-clinic-app/plan.md`.

**Stage A: baseline and bugs**

- **T100 Baseline.** *Read:* G2, 6.2. *Do:* create the `pre-phase6` git tag, record the three check results and test counts in `PROGRESS.md`, create `docs/QUESTIONS.md` and `docs/CHANGELOG-phase6.md`, and generate a **fixture database file created by the current app version** (synthetic patients, treatments, payments, a prescription, an expense) in `tests/fixtures/` for migration tests. *Done when:* counts are recorded and the fixture opens with the current code.
- **T101 [STRONG] BUG-1 and BUG-2: endless "Chargement".** *Read:* BUG-1, BUG-2; dashboard and reports services, handlers, preload, and the pages. *Do:* reproduce in the **packaged app** with an isolated empty profile and in browser preview; read the console and log output; find the root cause (suspects: a rejected or never-sent IPC call, null settings, no locum user, an exception in aggregation on empty data, a channel missing from the preload or the packaged build); fix the cause; add loading, French error with "Réessayer", and empty states to both pages; write the cause in `PROGRESS.md`. *Done when:* dashboard and reports render on an empty database for owner, locum, and reception in the packaged executable, and regression tests cover those three roles on an empty database.
- **T102 BUG-3 Soins tab.** *Read:* BUG-3, T044, T045, patient page tabs. *Do:* find why the Soins tab shows the placeholder although T044 was recorded as done; fix the wiring only. *Done when:* the Soins tab shows the existing treatment list and form for a patient, and a test fails if any patient tab renders the placeholder text (the test is completed after T117 and T118).

**Stage B: permissions**

- **T103 [STRONG] Permissions v2.** *Read:* 6.6, spec sections for payments, cash, stock, prescriptions. *Do:* replace `permissions.ts` with the 6.6 block; update the exhaustive permission test; change services and IPC handlers: `payments:create` for owner and locum, locum forced to own `dentistId` and refused for another dentist's treatment; `cash:*` owner only; `rx:*` denied to reception; stock channels split into `stock.item.write`, `in`, `out`, `adjust`; locum may read prescription history of any patient. *Done when:* new tests prove each changed rule in both directions (allowed and refused) and **all other existing tests pass unchanged**.
- **T104 Navigation, guards, dashboard by role.** *Do:* sidebar items and route guards from the matrix; patient page hides the Ordonnances tab and the add-payment button for reception; locum sees Paiements but not Caisse du jour; reception dashboard shows no money values (A1). *Done when:* a component test per role lists exactly the allowed sidebar items and tabs.
- **T105 Reception stock UI.** *Do:* product form and "Mouvement" dialog available to reception for entrée and sortie; the Ajustement option only for the owner. *Done when:* tests show reception cannot submit an adjustment (UI and IPC).
- **T106 Locum payments and prescription history UI.** *Do:* payment form and list for the locum (dentist fixed to self, only own treatments selectable); prescription history tab shows all of the patient's prescriptions to the locum, edit actions only on their own. *Done when:* a service test and a component test cover both.

**Stage C: navigation**

- **T107 Back navigation.** *Read:* 6.12. *Do:* `BackButton`, `PrintToolbar`, the `?capture=1` and `?pdf=1` parameters added where `print.ts` loads the hidden windows, `Alt+Left`. *Done when:* tests cover fallback navigation and that the toolbar is absent in capture and PDF mode, and a manual print of a receipt returns to the previous page with the button.

**Stage D: dropdowns and small forms**

- **T108 Enumerations.** *Read:* 6.8. *Do:* `enums.ts`, `enumLabel`, `LegacySelect`, French keys. *Done when:* tests cover a code, a legacy value, and the disabled legacy option on edit.
- **T109 Gender (CR-04).** *Do:* dropdown in the patient form, labels in list and page. *Done when:* a legacy gender value still displays and is kept on save.
- **T110 Delete a plan (CR-05).** *Read:* 6.13 first bullet. *Do:* `plans:delete` through all layers (G7) and the UI control. *Done when:* tests show treatments remain, balance is unchanged, audit entry exists, and permission is `treatments.write`.
- **T111 Appointment reason (CR-09).** *Do:* dropdown in the appointment form, `enumLabel` in calendar, waiting room, appointment tab, and card; service accepts a code or an unchanged legacy value. *Done when:* an old appointment with free text still displays and can be edited without losing it.
- **T112 Expenses (CR-10).** *Do:* optional description, category dropdown, supplier removed from form, zod, list; reports tolerate legacy categories. *Done when:* an expense without description saves, the supplier field is gone, and the monthly report still totals old and new expenses together.
- **T113 [STRONG] Schema upgrade.** *Read:* 6.7, G4. *Do:* add the new fields and objects, bump `schemaVersion` once, write the migration (catalog `toothEffect` from category defaults, prescription item `form` from medication), update `seed.ts` and the browser-preview store, keep repository contract tests passing for both implementations. *Done when:* opening the T100 fixture with the new code migrates it without data loss (test compares record counts and key fields before and after).
- **T114 Stock category (CR-11).** *Do:* dropdown and display with `enumLabel`. *Done when:* legacy categories still display.

**Stage E: prescriptions, tabs, logo**

- **T115 Posology list (CR-06).** *Read:* 6.9. *Do:* owner screen in Paramètres, channels with permission `rx.posology`, dropdown in the prescription editor, empty-list message. *Done when:* a locum cannot manage the list, the dropdown shows only active options, and an old prescription keeps its text.
- **T116 Prescription print (CR-07).** *Do:* medication form, owner-only header, patient age on the prescription day, in the print page and the PDF. *Done when:* tests cover age for 34 years, 8 months, and no birth date, owner choice among several owners, and the output still fits one A5 page with 8 medications.
- **T117 Rendez-vous tab (CR-14).** *Read:* 6.13. *Done when:* upcoming and past lists render, the new-appointment button preselects the patient, and the placeholder test covers this tab.
- **T118 Documents tab (CR-15).** *Read:* 6.13, 6.7. *Do:* channels, UI, size and type checks, audit, browser-preview fallback. *Done when:* a PNG and a PDF can be added, opened, and (as owner) deleted; an 11 MB file and a `.exe` are refused; a backup then restore keeps the documents.
- **T119 Logo (CR-03).** *Read:* 6.14. *Do:* settings upload, downscale, storage, and use in the shell, login, receipt, prescription, and card headers. *Done when:* removing the logo restores the default mark and the A5 prescription still fits one page.

**Stage F: odontogram**

- **T120 Odontogram logic and catalog effect.** *Read:* 6.10. *Do:* `odontogram.ts` with `deriveOdontogram`, the 11 test vectors, the "Effet sur la dent" column in the catalog screen. *Done when:* all vectors pass and the owner can change an effect.
- **T121 Tooth shapes.** *Do:* SVG components for the tooth families, mirrored and upper/lower variants, all visual states and overlays, the legend. *Done when:* a test renders all 32 permanent teeth with the right shape family per FDI number, and each state has a visible style.
- **T122 Odontogram integration.** *Do:* replace the old drawing on the patient page, wire `deriveOdontogram` to the patient's treatments and manual states, tooth side panel with history and manual state, primary-teeth row and toggle. *Done when:* adding a done filling on tooth 16 changes it to filled without any manual action, and a later done extraction changes it to missing.

**Stage G: design refresh**

- **T123 Dental icons.** *Read:* 6.11. *Do:* the custom SVG icon set and the module icon mapping, with a gallery page for review only in development. *Done when:* each icon renders at 16, 24, and 48 px and has no raw hex.
- **T124 Shell restyle.** *Do:* background, sidebar, topbar, avatar, page header banner, using tokens only. *Done when:* the three brand colors are visible on every route and no route or behavior changed (all tests unchanged).
- **T125 Dashboard and cards restyle.** *Do:* KPI cards with icon chips and accents, greeting, empty states, chart colors from tokens. *Done when:* screenshots at 360, 768, and 1280 px are attached to `PROGRESS.md`.
- **T126 Forms, tables, buttons, login restyle.** *Do:* apply button variants, table headers, badges, and the login split layout. *Done when:* a grep finds no raw hex in components and the contrast check of T127 has no failures.
- **T127 Visual QA.** *Do:* contrast at 4.5:1 for text, keyboard focus visible, reduced-motion respected, responsive checklist redone for all routes. *Done when:* the checklists in `docs/` are updated with pass or issue per route.

**Stage H: finish earlier open work**

- **T128 T052 receipt A5.** *Do:* with the logo in place, print a receipt on the real printer or PDF and inspect it. *Done when:* one A5 page, and evidence noted. If a human check is needed, ask the owner and do not mark it done.
- **T129 NFR-5.** *Do:* the same for a prescription with 8 medications. *Done when:* one A5 page with logo, form, age, and owner header.
- **T130 T093 startup.** *Do:* measure startup on the clinic PC (ask the owner for the numbers) and, if above 3 s, report the top causes with measurements before changing anything. *Done when:* numbers are recorded; optimization only if the owner asks.
- **T131 T095 installer.** *Do:* with the owner, test clean install, upgrade over the previous version keeping data (use the T100 backup), and portable from a USB drive. *Done when:* each result is written down. A failure is reported, not worked around.
- **T132 User guide update.** *Do:* update `docs/guide-utilisateur.md` for the new roles, back button, posology list, documents, logo, odontogram, and add the owner's first-day checklist (hours, catalog prices, posology list, catalog tooth effects).
- **T133 Acceptance run v2.** *Do:* walk the scenarios of 6.17 and the old ones S1 to S6, update `docs/acceptance-checklist.md`. *Done when:* each line is pass or an explicit issue.

---

# PART 4: PROMPTS, ACCEPTANCE SCENARIOS, ROLLBACK, DEFINITION OF DONE

### 6.16 Prompts for the new model

**Kickoff (once per session)**

```
You are taking over an existing, working Electron + React + TypeScript desktop app (New Smile Dental Clinic).
It is already installed in a real clinic for trials. Change ONLY what the task below says.
Do not refactor, rename, reformat, upgrade dependencies, or touch protected files (guardrails G1 to G14).
If anything is unclear or conflicts with an existing decision, stop and write the question in docs/QUESTIONS.md.

First, do this and show me the results before changing anything:
1. Read PROGRESS.md, AI_HANDOFF.md, the constitution and specs/002-v1.1-changes/spec.md.
2. Run: npm run typecheck && npm run lint && npm test -- --run
3. Report the test counts. They must equal the last recorded counts; if not, stop.

TASK:
<paste one task from tasks.md>

RELEVANT EXCERPTS:
<paste only the sections the task names>

FILES (full content):
<paste only the files the task will touch>

Work test-first. Do not delete or loosen existing tests; if a CR requires changing one, say which and why.
```

**Final report (the model must end every task with this)**

```
Task: <id>
Files changed: <list>
Tests added or changed: <list, with the CR that justifies each change>
Commands and results: typecheck / lint / tests (counts before and after)
Not done or uncertain: <list>
Questions added to docs/QUESTIONS.md: <list>
PROGRESS.md and AI_HANDOFF.md updated: yes/no
```

**Repair and review prompts:** reuse 5.3 and 5.4 from `specs/001-clinic-app/prompts.md`, and add to the review checklist: protected files untouched (G3), schema changes additive (G4), legacy values still display (G5), every new channel present in preload and `browserApi.ts` (G7), reception and locum permissions refused in the main process (G6).

### 6.17 New acceptance scenarios (added to spec 2.3)

| # | Scenario |
|---|---|
| S7 | *Given* a receptionist, *when* they try to create a payment, *then* there is no button and the IPC call returns `FORBIDDEN`. |
| S8 | *Given* a locum, *when* they add a payment for their own treatment, *then* it is saved with their id; *when* they try a treatment of another dentist, *then* it is refused. |
| S9 | *Given* a receptionist, *when* they open Caisse du jour or Ordonnances, *then* they see "Accès refusé" and the matching IPC calls are refused. |
| S10 | *Given* a receptionist, *when* they add a product and record an entrée and a sortie, *then* quantities update; an ajustement is refused. |
| S11 | *Given* an empty database, *when* each role opens the dashboard (and the owner the reports), *then* the pages render without staying on "Chargement". |
| S12 | *Given* any print page, *when* the user clicks Retour, *then* they return to the previous page; PDF and PNG outputs do not contain the toolbar. |
| S13 | *Given* a prescription, *then* each medication shows its forme, dosage was chosen from the owner's list, only the owner's name is in the header, the patient's age is next to the name, and 8 medications fit on one A5 page. |
| S14 | *Given* a done filling on tooth 16, *then* 16 shows filled; *when* an extraction is later done, *then* it shows missing. |
| S15 | *Given* a treatment plan with 3 treatments, *when* the plan is deleted, *then* the 3 treatments remain and the patient balance is unchanged. |
| S16 | *Given* a database created before the upgrade, *when* the new version opens it, *then* all old data is present and old free-text values still display. |
| S17 | *Given* a document and a logo, *when* a backup is made and restored on a clean profile, *then* both are present. |
| S18 | *Then* the pink, light blue, and burgundy colors are visibly used, and text contrast is at least 4.5:1. |

### 6.18 Safety net and rollback

- Before installing any new build on the clinic PC, copy `%APPDATA%\New Smile Dental Clinic` and make a backup from Paramètres.
- If an upgrade misbehaves: reinstall the previous installer, restore the copied data folder, and tell the model which task caused it. The `pre-phase6` tag lets you return the source to the same point.
- Keep trial data fake until the owner confirms disk encryption (BitLocker or Device encryption) and an encrypted place for backups.

### 6.19 Definition of done (adds to 5.6)

- [ ] Existing tests unchanged and green; the test count has not dropped
- [ ] Only the files named by the task were touched; protected files untouched
- [ ] New IPC channels exist in preload and in `browserApi.ts`
- [ ] Schema changes are additive and covered by the fixture migration test
- [ ] Legacy values still display
- [ ] `PROGRESS.md` and `AI_HANDOFF.md` updated; final report posted
- [ ] No claim of completion without the evidence the task asks for

---

# APPENDIX A: Version 1 technical plan (reference; read only the sections a task names)

## 3. Plan (how to build it)

> Version 1 plan. Where `specs/002-v1.1-changes/spec.md` conflicts with this file, 002 wins. Notably: the permission block in 3.7 is replaced by the block in 6.6, and the R9 note about "Laboratoire" now reads "Prothésiste".

### 3.1 Decisions (do not revisit)

| ID | Decision |
|---|---|
| D-1 | Desktop shell: Electron, scaffolded with `electron-vite` (react-ts template) |
| D-2 | UI: React 18, TypeScript, Tailwind CSS, lucide-react icons, react-hook-form + zod, TanStack Query, Zustand (session only), react-router `HashRouter`, date-fns, Chart.js via react-chartjs-2, `qrcode` |
| D-3 | Database: Realm JS, opened only in the main process. First do the spike T004. If Realm cannot run in the packaged Electron app, fall back to `better-sqlite3` behind the same repository interfaces; no UI code changes |
| D-4 | Repository pattern. A `MemoryRepository` implementation serves tests and browser preview |
| D-5 | Passwords hashed with `bcryptjs` (pure JS, no native build) |
| D-6 | Tests with Vitest (+ React Testing Library for a few components) |
| D-7 | No database encryption in v1; rely on Windows BitLocker. Backups are plain Realm files, so keep them in a safe place |
| D-8 | Money is integer DA. Business days are `YYYY-MM-DD` strings |
| D-9 | PDF and PNG output: a hidden `BrowserWindow` loads a print route, then `printToPDF` or `capturePage`. No extra PDF library |
| D-10 | Packaging: `electron-builder`, NSIS installer plus portable build, unsigned (Windows SmartScreen warns once) |
| D-11 | Browser preview: `npm run dev:web` runs the renderer in a normal browser with `window.api` replaced by an in-memory implementation persisted to `localStorage`. This is the "HTML first" path: UI work needs no Electron |

### 3.2 Layers

```
Renderer (React, no Node)          Main process (Node, owns the database)
  pages / components                 ipc handlers: session + role check + zod validation
  TanStack Query hooks               services: use shared/logic, run transactions
  i18n fr.ts                         repositories: Realm implementation
        |                            backup, notifications, print windows
        |  window.api (typed, via preload contextBridge)
        +------------------------------>
shared/ (pure TypeScript, imported by both sides):
  types, zod schemas, permissions, logic/*, repository interfaces
```

### 3.3 Folder structure

```
new-smile/
  electron.vite.config.ts  package.json  tsconfig.json  vitest.config.ts
  src/
    shared/
      types.ts  permissions.ts  money.ts  dates.ts  schemas/*.ts
      logic/ locum.ts balance.ts overlap.ts allergy.ts stock.ts kpi.ts numbering.ts
      repositories/ index.ts (interfaces)  memory/*.ts (in-memory impl)
    main/
      index.ts  window.ts  session.ts  ipc/*.ts  services/*.ts
      db/ schemas.ts  realm.ts  repositories/*.ts  seed.ts
      backup.ts  notifier.ts  print.ts
    preload/index.ts
    renderer/
      main.tsx  App.tsx  routes.tsx
      api/ client.ts  browserApi.ts (dev:web)
      i18n/ fr.ts  t.ts
      styles/ tokens.css  index.css  print.css
      components/ ui/*  layout/*  charts/*
      features/ auth patients appointments treatments payments locum expenses stock
                prescriptions cards dashboard notifications settings
      print/ ReceiptPage.tsx  PrescriptionPage.tsx  CardPage.tsx
  tests/ (mirrors src/shared)
```

### 3.4 Data model (Realm schemas, `src/main/db/schemas.ts`)

Ids are string UUIDs (`crypto.randomUUID()`). Relations are plain string foreign keys (no Realm links) so repositories stay simple. Money fields are `int`.

```ts
import type Realm from 'realm';
type S = Realm.ObjectSchema;

export const UserSchema: S = { name: 'User', primaryKey: '_id', properties: {
  _id: 'string', username: { type: 'string', indexed: true }, passwordHash: 'string',
  fullName: 'string', role: 'string' /* owner|locum|reception */,
  isActive: { type: 'bool', default: true }, failedAttempts: { type: 'int', default: 0 },
  lockedUntil: 'string?', doctorTitle: 'string?', professionalId: 'string?', createdAt: 'string' } };

export const PatientSchema: S = { name: 'Patient', primaryKey: '_id', properties: {
  _id: 'string', fileNumber: { type: 'string', indexed: true }, firstName: 'string', lastName: 'string',
  birthDate: 'string?', gender: 'string?', phone: { type: 'string', indexed: true }, address: 'string?',
  profession: 'string?', allergies: 'string[]', chronicDiseases: 'string?', medicalAlerts: 'string?',
  notes: 'string?', odontogram: 'string?' /* JSON */, status: { type: 'string', default: 'active' },
  createdAt: 'string' } };

export const AppointmentSchema: S = { name: 'Appointment', primaryKey: '_id', properties: {
  _id: 'string', patientId: { type: 'string', indexed: true }, dentistId: 'string',
  day: { type: 'string', indexed: true }, startTime: 'string', durationMin: 'int',
  reason: 'string?', notes: 'string?', status: { type: 'string', default: 'planned' },
  createdBy: 'string', createdAt: 'string' } };

export const TreatmentCatalogSchema: S = { name: 'TreatmentCatalog', primaryKey: '_id', properties: {
  _id: 'string', name: 'string', category: 'string', defaultPrice: 'int',
  isProsthesis: { type: 'bool', default: false }, isActive: { type: 'bool', default: true } } };

export const TreatmentSchema: S = { name: 'Treatment', primaryKey: '_id', properties: {
  _id: 'string', patientId: { type: 'string', indexed: true }, dentistId: 'string', catalogId: 'string',
  name: 'string' /* snapshot */, day: { type: 'string', indexed: true }, teeth: 'string[]', price: 'int',
  status: { type: 'string', default: 'planned' }, notes: 'string?', planId: 'string?',
  isProsthesis: { type: 'bool', default: false }, labName: 'string?', labCost: { type: 'int', default: 0 },
  labSentDay: 'string?', labReceivedDay: 'string?', labStatus: 'string?',
  createdBy: 'string', createdAt: 'string' } };

export const PaymentSchema: S = { name: 'Payment', primaryKey: '_id', properties: {
  _id: 'string', receiptNumber: { type: 'string', indexed: true }, patientId: { type: 'string', indexed: true },
  treatmentId: { type: 'string?', indexed: true }, dentistId: 'string', amount: 'int',
  method: 'string' /* cash|cheque|transfer|card */, day: { type: 'string', indexed: true },
  status: { type: 'string', default: 'valid' }, cancelReason: 'string?', notes: 'string?',
  createdBy: 'string', createdAt: 'string' } };

export const ExpenseSchema: S = { name: 'Expense', primaryKey: '_id', properties: {
  _id: 'string', day: { type: 'string', indexed: true }, amount: 'int', category: 'string',
  description: 'string', supplier: 'string?', method: 'string', recurringDay: 'int?',
  attachmentPath: 'string?', status: { type: 'string', default: 'valid' }, cancelReason: 'string?',
  createdBy: 'string', createdAt: 'string' } };

export const SupplierSchema: S = { name: 'Supplier', primaryKey: '_id', properties: {
  _id: 'string', name: 'string', phone: 'string?', notes: 'string?' } };

export const StockItemSchema: S = { name: 'StockItem', primaryKey: '_id', properties: {
  _id: 'string', name: 'string', category: 'string', unit: 'string', quantity: { type: 'int', default: 0 },
  minQuantity: { type: 'int', default: 0 }, purchasePrice: { type: 'int', default: 0 },
  supplierId: 'string?', expiryDay: 'string?', isActive: { type: 'bool', default: true } } };

export const StockMovementSchema: S = { name: 'StockMovement', primaryKey: '_id', properties: {
  _id: 'string', itemId: { type: 'string', indexed: true }, type: 'string' /* in|out|adjust */,
  delta: 'int' /* signed */, day: 'string', reason: 'string?', userId: 'string', createdAt: 'string' } };

export const MedicationSchema: S = { name: 'Medication', primaryKey: '_id', properties: {
  _id: 'string', name: 'string', form: 'string?', defaultDosage: 'string?', isActive: { type: 'bool', default: true } } };

export const PrescriptionItemSchema: S = { name: 'PrescriptionItem', embedded: true, properties: {
  medicationName: 'string', dosage: 'string', duration: 'string?', instructions: 'string?' } };

export const PrescriptionTemplateSchema: S = { name: 'PrescriptionTemplate', primaryKey: '_id', properties: {
  _id: 'string', name: 'string', items: 'PrescriptionItem[]', createdBy: 'string' } };

export const PrescriptionSchema: S = { name: 'Prescription', primaryKey: '_id', properties: {
  _id: 'string', number: { type: 'string', indexed: true }, patientId: { type: 'string', indexed: true },
  dentistId: 'string', day: 'string', items: 'PrescriptionItem[]', notes: 'string?',
  createdBy: 'string', createdAt: 'string' } };

export const LocumPayoutSchema: S = { name: 'LocumPayout', primaryKey: '_id', properties: {
  _id: 'string', locumId: 'string', day: 'string', amount: 'int', note: 'string?', createdBy: 'string' } };

export const DayClosureSchema: S = { name: 'DayClosure', primaryKey: '_id', properties: {
  _id: 'string', day: { type: 'string', indexed: true }, cashTotal: 'int', byMethodJson: 'string',
  locumShare: 'int', closedBy: 'string', closedAt: 'string' } };

export const NotificationSchema: S = { name: 'Notification', primaryKey: '_id', properties: {
  _id: 'string', dedupeKey: { type: 'string', indexed: true }, target: 'string' /* all|owner|locum|reception */,
  type: 'string', title: 'string', message: 'string', link: 'string?', readBy: 'string[]', createdAt: 'string' } };

export const AuditLogSchema: S = { name: 'AuditLog', primaryKey: '_id', properties: {
  _id: 'string', userId: 'string', action: 'string', entity: 'string', entityId: 'string?',
  details: 'string?', createdAt: 'string' } };

export const SettingSchema: S = { name: 'Setting', primaryKey: 'key', properties: { key: 'string', value: 'string' /* JSON */ } };
export const CounterSchema: S = { name: 'Counter', primaryKey: 'key', properties: { key: 'string', value: 'int' } };
```

Default settings (JSON in `Setting`): `clinic` (name, address, phone), `hours` (days, open, close), `locumRatio` `{num:1, den:3}`, `idleMinutes` 30, `reminderMinutes` 15, `expiryWarnDays` 30, `appointmentSlotMin` 15, `cardFooter`, `backupDir`.

### 3.5 Repository interfaces (`src/shared/repositories/index.ts`)

```ts
export interface Repo<T extends { _id: string }, C = Omit<T, '_id'>> {
  get(id: string): Promise<T | null>;
  list(): Promise<T[]>;
  create(input: C): Promise<T>;
  update(id: string, patch: Partial<C>): Promise<T>;
}
export interface Repos {
  users: Repo<User> & { byUsername(u: string): Promise<User | null> };
  patients: Repo<Patient> & { search(q: string, limit: number): Promise<Patient[]>; hasRecords(id: string): Promise<boolean>; remove(id: string): Promise<void> };
  appointments: Repo<Appointment> & { range(from: string, to: string, dentistId?: string): Promise<Appointment[]>; byPatient(id: string): Promise<Appointment[]> };
  catalog: Repo<TreatmentCatalog>;
  treatments: Repo<Treatment> & { byPatient(id: string): Promise<Treatment[]>; byIds(ids: string[]): Promise<Treatment[]> };
  payments: Repo<Payment> & { byDay(day: string): Promise<Payment[]>; byPatient(id: string): Promise<Payment[]>; byTreatments(ids: string[]): Promise<Payment[]>; range(from: string, to: string): Promise<Payment[]> };
  expenses: Repo<Expense> & { range(from: string, to: string): Promise<Expense[]> };
  suppliers: Repo<Supplier>;
  stockItems: Repo<StockItem>;
  stockMovements: Repo<StockMovement> & { byItem(id: string): Promise<StockMovement[]> };
  medications: Repo<Medication>;
  templates: Repo<PrescriptionTemplate>;
  prescriptions: Repo<Prescription> & { byPatient(id: string): Promise<Prescription[]> };
  payouts: Repo<LocumPayout> & { range(from: string, to: string, locumId: string): Promise<LocumPayout[]> };
  closures: Repo<DayClosure> & { byDay(day: string): Promise<DayClosure | null> };
  notifications: Repo<Notification> & { byDedupeKey(k: string): Promise<Notification | null> };
  audit: { add(entry: Omit<AuditLog, '_id'>): Promise<void>; list(limit: number): Promise<AuditLog[]> };
  settings: { get<T>(key: string): Promise<T | null>; set(key: string, value: unknown): Promise<void> };
  counters: { next(key: string): Promise<number> };
  transaction<T>(fn: () => Promise<T>): Promise<T>;
}
```

The Realm implementation wraps `transaction` in `realm.write`. The memory implementation just runs the function.

### 3.6 IPC contract

Every call returns an envelope: `{ ok: true, data } | { ok: false, error: { code, message } }`. Error codes: `UNAUTHENTICATED`, `FORBIDDEN`, `VALIDATION`, `NOT_FOUND`, `CONFLICT`, `LOCKED`, `INTERNAL`.

Handler pattern (`src/main/ipc/handle.ts`), used by every channel:

```ts
handle('payments:create', 'payments.create', CreatePaymentSchema, async (ctx, input) => { /* service call */ });
// 1. session exists (unless the channel is public: auth:login, auth:setup)
// 2. PERMISSIONS[perm] includes session.role, else FORBIDDEN
// 3. zod parse, else VALIDATION with field errors
// 4. run, catch known errors, anything else becomes INTERNAL (log it, hide details)
```

Channels (name = `entity:action`):

| Group | Channels |
|---|---|
| auth | `auth:setup` `auth:login` `auth:logout` `auth:me` |
| users | `users:list` `users:create` `users:update` `users:resetPassword` |
| patients | `patients:search` `patients:get` `patients:create` `patients:update` `patients:archive` `patients:delete` `patients:balance` |
| appointments | `appointments:range` `appointments:get` `appointments:create` `appointments:update` `appointments:setStatus` `waiting:today` |
| treatments | `catalog:list` `catalog:save` `treatments:byPatient` `treatments:save` |
| payments | `payments:create` `payments:cancel` `payments:byDay` `payments:byPatient` `payments:receipt` `cash:day` `cash:close` `unpaid:list` |
| locum | `locum:day` `locum:range` `locum:payouts` `locum:addPayout` |
| expenses | `expenses:list` `expenses:create` `expenses:cancel` `expenses:summary` |
| stock | `stock:items` `stock:saveItem` `stock:move` `stock:movements` `suppliers:list` `suppliers:save` |
| prescriptions | `rx:list` `rx:get` `rx:create` `rx:templates` `rx:saveTemplate` `rx:medications` `rx:saveMedication` |
| cards | `cards:data` |
| dashboard | `dashboard:kpis` `dashboard:series` |
| notifications | `notifications:list` `notifications:markRead` (event `notification:new` pushed to renderer) |
| settings and backup | `settings:get` `settings:set` `backup:export` `backup:restore` `backup:now` |
| print | `print:pdf` `print:png` |

The preload exposes `window.api.invoke(channel, input)` typed by a `ChannelMap` interface in `shared/types.ts` (channel -> input and output types), and `window.api.on('notification:new', cb)`.

### 3.7 Permissions (`src/shared/permissions.ts`)

> **Superseded by the block in `specs/002-v1.1-changes/spec.md`, section 6.6.** Kept here for history.

```ts
export type Role = 'owner' | 'locum' | 'reception';
const ALL: Role[] = ['owner', 'locum', 'reception'];
export const PERMISSIONS = {
  'patients.read': ALL, 'patients.write': ALL, 'patients.delete': ['owner'],
  'users.manage': ['owner'], 'settings.manage': ['owner'], 'backup.manage': ['owner'],
  'appointments.read': ALL, 'appointments.write': ALL,        // locum: own dentistId only (service)
  'treatments.read': ALL, 'treatments.write': ['owner', 'locum'], // locum: own only (service)
  'catalog.manage': ['owner'],
  'payments.read': ALL,                                         // locum: own dentistId only (service)
  'payments.create': ['owner', 'reception'], 'payments.cancel': ['owner'],
  'cash.read': ['owner', 'reception'], 'cash.close': ['owner', 'reception'],
  'expenses.manage': ['owner'], 'reports.read': ['owner'],
  'stock.read': ALL, 'stock.out': ['owner', 'locum'], 'stock.in': ['owner'], 'stock.adjust': ['owner'],
  'rx.read': ALL, 'rx.write': ['owner', 'locum'], 'rx.delete': ['owner'], 'rx.catalog': ['owner', 'locum'],
  'cards.generate': ALL,
  'locum.viewOwn': ['owner', 'locum'], 'locum.viewAll': ['owner'], 'locum.payout': ['owner'],
  'dashboard.read': ALL,                                        // content depends on role (service)
  'notifications.read': ALL,
} as const satisfies Record<string, readonly Role[]>;
export type Permission = keyof typeof PERMISSIONS;
export const can = (role: Role, p: Permission) => (PERMISSIONS[p] as readonly Role[]).includes(role);
```

### 3.8 Business rules (pure functions in `src/shared/logic`)

**R1 Locum day (`locum.ts`)**

```ts
export interface PaymentLite { id: string; treatmentId: string | null; dentistId: string; amount: number; day: string; createdAt: string; status: 'valid' | 'cancelled' }
export interface TreatmentLite { id: string; isProsthesis: boolean; labCost: number }
export interface LocumDay { day: string; collected: number; labDeducted: number; base: number; share: number; perPayment: { paymentId: string; amount: number; labDeducted: number }[] }

export function computeLocumDay(i: { day: string; locumId: string; payments: PaymentLite[]; treatments: TreatmentLite[]; ratio: { num: number; den: number } }): LocumDay
```

Algorithm:
1. Keep payments with `status === 'valid'` and `dentistId === locumId`. The caller passes, besides the day's payments, **all valid payments of every prosthesis treatment touched that day** (any day).
2. For each prosthesis treatment with `labCost > 0`: sort its payments by `(day, createdAt, id)`; keep a running `cum`; for each payment `deduction = min(cum + amount, labCost) - min(cum, labCost)`, then `cum += amount`.
3. For payments whose `day` equals the requested day: `collected = sum(amount)`, `labDeducted = sum(deduction)`, `base = collected - labDeducted`, `share = Math.round(base * num / den)`.
4. Payments with no treatment or a non-prosthesis treatment have deduction 0.

Test vectors (lab cost 8 000 DA unless stated; ratio 1/3):

| # | Payments (day order) | Day computed | collected | labDeducted | base | share |
|---|---|---|---:|---:|---:|---:|
| 1 | none | any | 0 | 0 | 0 | 0 |
| 2 | 9 000 (no prosthesis) | same day | 9 000 | 0 | 9 000 | 3 000 |
| 3 | p1 5 000 | day of p1 | 5 000 | 5 000 | 0 | 0 |
| 4 | p1 5 000, p2 10 000 | day of p2 | 10 000 | 3 000 | 7 000 | 2 333 |
| 5 | p1 5 000, p2 10 000, p3 4 000 | day of p3 | 4 000 | 0 | 4 000 | 1 333 |
| 6 | p1 5 000 cancelled, p2 10 000 | day of p2 | 10 000 | 8 000 | 2 000 | 667 |
| 7 | p1 5 000 and p2 6 000 on the same day | that day | 11 000 | 8 000 | 3 000 | 1 000 |
| 8 | payment whose `dentistId` is the owner | any | 0 | 0 | 0 | 0 |

**R2 Patient balance (`balance.ts`):** `balance = sum(price of treatments with status in_progress or done) - sum(amount of valid payments)`. Positive means the patient owes. Negative is a credit. Planned treatments do not count.

**R3 Numbering (`numbering.ts`):** receipts `RC-{year}-{n padded to 6}`, prescriptions `OR-{year}-{n padded to 6}`, patient files `NS-{n padded to 6}`. The counter key is `receipt-{year}`, `rx-{year}`, `patient`. The counter is incremented inside the same transaction that creates the record. Year comes from the record's `day`.

**R4 Day closure:** closing stores `cashTotal`, per-method totals, and the locum share for that day. After closure, payment create or cancel for that day requires role `owner` and an audit entry with action `edit_closed_day`.

**R5 Stock:** `item.quantity` is updated in the same transaction as the movement. An `out` that would make quantity negative is rejected with `VALIDATION`. `adjust` stores the signed difference.

**R6 Overlap (`overlap.ts`):** appointment intervals are `[start, start + durationMin)` on the same `day` and the same `dentistId`, ignoring `cancelled` and `no_show`. Two intervals overlap if `aStart < bEnd && bStart < aEnd`.

**R7 Allergy match (`allergy.ts`):** normalize both strings (lowercase, strip accents with `normalize('NFD')`, trim). A match is when either contains the other and the shorter one has at least 3 characters.

**R8 Notification dedupe:** every generated notification has `dedupeKey = type + ':' + entityId + ':' + day`. Do not create a second notification with the same key.

**R9 KPI definitions (`kpi.ts`):**

| KPI | Definition |
|---|---|
| collected(period) | sum of valid payments in the period |
| expenses(period) | sum of valid expenses in the period |
| locumShare(period) | sum of daily `share` from R1 over the period |
| netResult(period) | collected − locumShare − expenses (lab invoices are entered as expenses in category Prothésiste; originally "Laboratoire") |
| unpaidTotal | sum of positive patient balances |
| noShowRate | no_show / (done + no_show) appointments in the period |

**R10 Age:** computed from `birthDate` and today's date, never stored.

### 3.9 i18n and formatting

- `fr.ts` is a nested object; `t('patients.title')` returns the French string, and a missing key returns the key itself in dev and throws in tests.
- Key groups: `common`, `auth`, `nav`, `patients`, `appointments`, `treatments`, `payments`, `locum`, `expenses`, `stock`, `rx`, `cards`, `dashboard`, `notifications`, `settings`, `errors`, `status`.
- `formatDA(n)` -> `Intl.NumberFormat('fr-DZ', { style: 'currency', currency: 'DZD', maximumFractionDigits: 0 })`. `formatDay('2026-11-30')` -> `30/11/2026`.
- Status labels come from `status.*` keys, never inline.

### 3.10 Design tokens and components

`src/renderer/styles/tokens.css` and the Tailwind theme extension use these names:

| Token | Value | Use |
|---|---|---|
| `--sky-50` | `#E6F4FA` | page tint, selected rows |
| `--sky-300` | `#7EC8E3` | primary accents, chart color 1 |
| `--sky-600` | `#2A9DC8` | links, focus ring |
| `--pink-100` | `#FCE4EC` | soft badges, hover tint |
| `--pink-300` | `#F4A9C0` | secondary accents, chart color 2 |
| `--burgundy-700` | `#800020` | primary buttons, headings, sidebar |
| `--burgundy-800` | `#66001A` | button hover |
| `--bg` | `#F7FBFD` | app background |
| `--text` | `#2B2B33` | body text |
| `--success` / `--warning` / `--danger` | `#2E9E6B` / `#E08A1E` / `#C62828` | states |

Radius 12px for cards and 8px for inputs; soft shadow `0 2px 8px rgb(0 0 0 / 0.06)`; font stack `Inter, system-ui, sans-serif` bundled locally.

Shared components in `components/ui`: `Button`, `IconButton`, `Card`, `KpiCard`, `Badge`, `FormField`, `Input`, `Select`, `Textarea`, `DataTable` (sorting, paging, mobile card layout), `Modal`, `Drawer`, `ConfirmDialog`, `Tabs`, `SearchInput`, `EmptyState`, `Toast`, `Spinner`. Layout: `AppShell` with a sidebar (collapses under 768 px into a bottom sheet menu), `Topbar` with search, notification bell, and user menu.

### 3.11 Routes

| Path | Screen | Roles |
|---|---|---|
| `/login`, `/setup` | Login, first-run wizard | public |
| `/` | Dashboard (content by role) | all |
| `/patients`, `/patients/:id` | List, patient page with tabs | all |
| `/appointments` | Calendar and Salle d'attente | all |
| `/treatments` | Treatments and plans | owner, locum (reception read) |
| `/payments` | Payments, Caisse du jour, Impayés | owner, reception (locum read own) |
| `/locum` | Ma part / Part du remplaçant | owner, locum |
| `/expenses` | Dépenses | owner |
| `/stock` | Stock, mouvements, fournisseurs | all (writes by permission) |
| `/prescriptions` | Ordonnances, modèles, médicaments | all (writes by permission) |
| `/cards` | Cartes de rendez-vous | all |
| `/reports` | Rapports financiers | owner |
| `/notifications` | Notification center | all |
| `/settings` | Paramètres, utilisateurs, sauvegarde | owner |
| `/print/receipt/:id`, `/print/rx/:id`, `/print/card` | Print-only pages (no shell) | by permission |

### 3.12 Printing and cards

- Print pages use `print.css`: receipt and prescription `@page { size: A5; margin: 10mm }`; single appointment card `@page { size: 90mm 55mm; margin: 0 }`; multi-appointment card `@page { size: A6; margin: 6mm }`.
- In Electron, `print:pdf` opens a hidden window on the print route, waits for `did-finish-load`, calls `printToPDF({ pageSize })`, and saves through a save dialog. `print:png` uses `capturePage` on the card window at 2x scale.
- Header block (all documents): logo (bundled SVG), `clinic.name`, address, phone; prescription also shows the dentist's `doctorTitle` and `professionalId`, and an empty box for stamp and signature.
- QR content: plain text `New Smile | {patient} | {day} {time} | {dentist}`.
- WhatsApp reminder text (editable template in settings): `Bonjour {patient}, rappel de votre rendez-vous au cabinet New Smile le {date} à {time}. Merci de confirmer.`

### 3.13 Notifications engine (`main/notifier.ts`)

Runs at startup, every minute (appointment reminders), every 15 minutes (stock, expiry, recurring expenses, unpaid balances), and after relevant mutations. It creates `Notification` rows (R8 dedupe), pushes `notification:new` to the renderer, and shows an OS notification through Electron's `Notification` if the window is not focused.

| Trigger | Target | Message key |
|---|---|---|
| appointment created, changed, cancelled | dentist's role and owner | `notifications.appt.*` |
| appointment starts in `reminderMinutes` | the dentist | `notifications.appt.soon` |
| status set to `waiting` | the dentist | `notifications.patientWaiting` |
| payment created | owner | `notifications.payment.new` |
| quantity <= minimum | owner | `notifications.stock.low` |
| expiry within `expiryWarnDays` | owner | `notifications.stock.expiring` |
| lab status set to `received` | owner and dentist | `notifications.lab.received` |
| recurring expense day reached | owner | `notifications.expense.due` |
| balance > 0 for more than 30 days | owner | `notifications.unpaid` |

### 3.14 Backup and restore (`main/backup.ts`)

- Database file lives in `app.getPath('userData')/db/newsmile.realm`.
- `backup:now` and `backup:export` call `realm.writeCopyTo(path)`; file name `newsmile-YYYYMMDD-HHmm.realm`. Automatic backup at startup and on quit into `backupDir`, keeping the 14 newest.
- `backup:restore` validates the chosen file by opening it read-only, closes the live Realm, copies the file over, then `app.relaunch(); app.exit(0)`. The owner must confirm in a dialog.

### 3.15 Scripts and quality gates

`package.json` scripts: `dev` (Electron), `dev:web` (browser preview), `build`, `typecheck` (`tsc --noEmit`), `lint`, `test` (`vitest run`), `dist` (`electron-builder`). A task is done only when `typecheck`, `lint`, and `test` pass.

---

# APPENDIX B: Version 1 specification (reference, including the original acceptance scenarios S1 to S6)

## 2. Specification (what to build)

> Version 1 specification. Where `specs/002-v1.1-changes/spec.md` conflicts with this file, 002 wins.

### 2.1 Product

New Smile Dental Clinic is a single-computer desktop application that runs one dental clinic: patients, appointments, treatments, payments, expenses, stock, prescriptions, appointment cards, a dashboard, notifications, and the daily share of the substitute dentist. It works fully offline, in French, in Algerian dinars.

### 2.2 Actors

| Role code | French label | Summary |
|---|---|---|
| `owner` | Propriétaire | Everything |
| `locum` | Dentiste remplaçant | Treats patients, issues prescriptions, sees only their own share |
| `reception` | Réceptionniste | Patients, appointments, payments, cards; no expenses or reports |

There is one clinic, one computer, and exactly one locum dentist.

### 2.3 User stories and acceptance scenarios

Priority: P1 = first release, P2 = second, P3 = later.

**US1 (P1) Login and roles**
- FR-1.1 First launch shows a setup wizard: clinic name, address, phone, owner full name, username, password (min 8 characters).
- FR-1.2 Login screen in French. Five wrong passwords lock the account for 5 minutes.
- FR-1.3 Automatic logout after 30 minutes idle (setting).
- FR-1.4 The owner can create, deactivate, and reset passwords for users, and assign a role.
- Scenario: *Given* a receptionist is logged in, *when* they open the expenses route, *then* they see "Accès refusé" and any IPC call to expenses returns `FORBIDDEN`.
- Scenario: *Given* a user fails login 5 times, *when* they try a 6th time within 5 minutes, *then* login is refused with a message showing the remaining time.

**US2 (P1) Patients**
- FR-2.1 Fields: first name, last name, birth date, gender, phone, address, profession, allergies (list), chronic diseases, medical alerts, notes, status (active or archived).
- FR-2.2 File number is generated automatically as `NS-000001`, incrementing.
- FR-2.3 Search by name, phone, or file number, debounced 200 ms, results as you type.
- FR-2.4 Patient page has tabs: Informations, Soins, Rendez-vous, Paiements, Ordonnances, Documents.
- FR-2.5 A patient with medical alerts or allergies shows a red badge on every screen that names the patient.
- FR-2.6 Only the owner can delete a patient, and only if the patient has no treatments, payments, appointments, or prescriptions; otherwise archive.
- FR-2.7 Balance shown on the patient page (see rule R2 in the plan).
- Scenario: *Given* a patient with allergy "Pénicilline", *when* any user opens the patient, *then* a badge "Allergie" is visible in the header.

**US3 (P1) Appointments**
- FR-3.1 Day, week, and month calendar views.
- FR-3.2 Appointment fields: patient, dentist, day, start time, duration (minutes), reason, notes.
- FR-3.3 Statuses: `planned` (Planifié), `confirmed` (Confirmé), `waiting` (En salle d'attente), `in_progress` (En cours), `done` (Terminé), `cancelled` (Annulé), `no_show` (Absent).
- FR-3.4 Overlap check: two appointments for the same dentist that overlap show a warning and need a confirmation click to save.
- FR-3.5 Working hours and days off are settings; times outside working hours cannot be chosen.
- FR-3.6 "Salle d'attente" view lists today's patients with status `waiting`.
- FR-3.7 From a `done` appointment, one click opens the treatment form and then the payment form for that patient.
- Scenario: *Given* Dr. A has 10:00 to 10:30, *when* reception creates 10:15 for Dr. A, *then* a conflict warning appears and saving needs confirmation.

**US4 (P1) Treatments**
- FR-4.1 Catalog (owner edits): name, category, default price in DA, `isProsthesis` flag, active flag.
- FR-4.2 Treatment record: patient, dentist, day, tooth numbers (FDI), catalog item, price (editable), status `planned`, `in_progress`, or `done`, notes.
- FR-4.3 If `isProsthesis`: required fields lab name and lab cost (DA, integer, greater than 0), plus optional sent day, received day, and lab status (`to_send`, `sent`, `received`, `fitted`).
- FR-4.4 Treatment plan: a group of treatments with a total estimate.
- FR-4.5 Locum can create and edit only their own treatments; reception can only view.
- Scenario: *Given* a catalog item flagged prosthesis, *when* a treatment is saved without lab cost, *then* the form shows "Frais de laboratoire obligatoires".

**US5 (P1) Payments and daily cash**
- FR-5.1 Payment fields: patient, optional linked treatment, dentist (taken from the treatment when linked), amount (DA integer), method (`cash`, `cheque`, `transfer`, `card`), day, notes.
- FR-5.2 Partial payments (installments) on the same treatment are allowed.
- FR-5.3 Receipt number `RC-2026-000001`, one counter per year, generated in the same transaction as the payment.
- FR-5.4 Printable receipt (A5) with clinic header.
- FR-5.5 Cancelling a payment needs a reason; it stays in the list as "Annulé" and is excluded from every total.
- FR-5.6 "Caisse du jour": totals by method for a chosen day, and "Clôturer la journée" which stores a snapshot. After closing, only the owner can cancel or add payments for that day, and the action is audited.
- FR-5.7 List of patients with a positive balance ("Impayés").

**US6 (P1) Locum share (Part du remplaçant)**
- FR-6.1 For each day, the locum share is one third of the base, where base = cash collected that day from the locum's patients, minus the lab cost deducted that day.
- FR-6.2 Lab cost for a prosthesis case is deducted entirely from the first payment collected for that treatment. If that payment is smaller than the lab cost, the remainder is deducted from the next payments, until the lab cost is fully covered. The base never goes below zero.
- FR-6.3 The share is computed on money actually collected (cash basis).
- FR-6.4 The locum sees a page "Ma part" with day detail, weekly total, monthly total, and payouts made to them. The owner sees the same for any day and can record payouts (`LocumPayout`).
- FR-6.5 The ratio (default 1/3) is a setting, editable only by the owner.
- Scenario: *Given* lab cost 8 000 DA and a first payment of 5 000 DA, *when* the day is computed, *then* collected 5 000, lab deducted 5 000, base 0, share 0. *And when* a second payment of 10 000 DA comes on a later day, *then* lab deducted 3 000, base 7 000, share 2 333.

**US7 (P2) Expenses.** Date, amount, category (Loyer, Électricité/Eau, Internet/Téléphone, Salaires, Matériel, Consommables, Maintenance, Laboratoire, Marketing, Autres), description, supplier, method, optional recurrence (monthly day), attachment path. Owner only. Cancelled with a reason, never deleted. Monthly totals by category.

**US8 (P2) Stock.** Items (name, category, unit, quantity, minimum quantity, purchase price, supplier, expiry day), movements (`in`, `out`, `adjust`), suppliers. Alerts when quantity is at or below minimum, and when expiry is within 30 days (setting). Owner and locum can record `out`; only the owner records `in` and `adjust`. Inventory report with total stock value.

**US9 (P2) Prescriptions (Ordonnances).** Created from a patient or a finished treatment. Sequential number `OR-2026-000001`. Items: medication name, dosage, duration, instructions; free notes. Medication catalog and reusable templates are written by the dentist; the app ships no dosages. Allergy warning when a medication name matches a patient allergy (case-insensitive contains). Print A5/A4 with clinic and dentist header, export PDF. Owner and locum create; reception views and prints.

**US10 (P2) Appointment cards (Cartes de rendez-vous).** Generated from an appointment or a list of upcoming appointments of one patient: clinic logo and name, patient, dentist, day, date, time, reason, address, phone, editable footer line, optional QR code. Output: print, PDF, PNG. Includes a copyable WhatsApp reminder text. Allowed for all roles.

**US11 (P2) Dashboard.** KPI cards: collected today, week, month; expenses this month; net result; new patients this month; today's appointments (done/remaining); total unpaid balances; locum share this month; low-stock count. Charts: 12-month collected vs expenses (line), daily collected this month (bars), treatments by category (doughnut), expenses by category (doughnut), new patients per month (bars), no-show rate. Period filter: today, this week, this month, this year, custom. Reception sees a reduced daily dashboard; locum sees only their own figures.

**US12 (P2) Notifications.** In-app bell with unread count and toasts, plus OS notifications. Events: appointment created, changed, or cancelled; appointment starting in 15 minutes; patient moved to waiting room (notifies dentist); new payment (notifies owner); low stock; expiring item; prosthesis received from lab; recurring expense due; overdue patient balance. Each notification targets a role or `all`.

**US13 (P1) Settings and backup.** Clinic data, hours, catalog, locum ratio, currency label (DA), idle timeout, doctor professional info for prescriptions, backup folder. Manual export and restore of the database file; automatic daily backup on app start and on quit, keeping the last 14.

**US14 (P3) Odontogramme.** Visual FDI chart per patient with a state per tooth (healthy, cavity, filled, crown, missing, root canal, implant) saved in the patient record.

### 2.4 Non-functional requirements

| ID | Requirement |
|---|---|
| NFR-1 | Start in under 3 seconds; screens render in under 1 second with 5 000 patients and 50 000 payments |
| NFR-2 | Works with no internet, on Windows 10 and 11, 4 GB RAM |
| NFR-3 | Responsive at 360, 768, and 1280 px widths |
| NFR-4 | Money totals are exact (integers) and identical in dashboard, cash, and reports |
| NFR-5 | Printed documents fit one A5 page for a prescription of up to 8 medications |
| NFR-6 | Free and open-source tooling end to end |

### 2.5 Out of scope (version 1)

Multi-computer sync, online booking, SMS or WhatsApp API sending, insurance claims, X-ray viewer, Arabic UI, database encryption (see decision D-7), multiple locum dentists.

### 2.6 Glossary (use these French labels in the UI)

| English | French UI label |
|---|---|
| Patient / file | Patient / Dossier |
| Appointment | Rendez-vous |
| Waiting room | Salle d'attente |
| Treatment | Soin / Acte |
| Treatment plan | Plan de traitement |
| Prosthesis | Prothèse |
| Lab cost | Frais de laboratoire |
| Payment | Paiement |
| Receipt | Reçu |
| Daily cash | Caisse du jour |
| Close the day | Clôturer la journée |
| Unpaid | Impayés |
| Expense | Dépense |
| Stock | Stock |
| Supplier | Fournisseur |
| Prescription | Ordonnance |
| Appointment card | Carte de rendez-vous |
| Locum share | Part du remplaçant |
| Dashboard | Tableau de bord |
| Settings | Paramètres |
| Backup / restore | Sauvegarde / Restauration |
