# New Smile Dental Clinic — handoff and progress

Last updated: 2026-12-04

## Purpose and sources

The user requested the offline desktop clinic-management application described in the attached requirements, built by following the attached Spec Kit. This local file is the continuation record for the next AI.

- Requirements: `C:\Users\Bogara Compter\Downloads\New Smile Dental Clinic ملف المتطلبات (Requirements).pdf`
- Build rules and task plan: `C:\Users\Bogara Compter\Downloads\New Smile Dental Clinic Spec Kit for Low-Cost AI Models.pdf`
- Active project: `C:\Users\Bogara Compter\Documents\ChatGPT\New smile dental clinic manager`

Complete one numbered Spec Kit task at a time. Keep the UI in French via `t()`, money as integer DA, business days as `YYYY-MM-DD`, and all Realm access in the main process. Mark a task `[x]` only after `npm run typecheck`, `npm run lint`, and `npm test` pass and the task's “Done when” condition is satisfied. Do not claim the app is finished before T097.

## Current state

- **Current task:** T093 — packaged startup measurement; T095 — verify final Windows installer/portable runtime. Both remain open until acceptance checks are complete.
- **Last completed tasks:** T097 — Acceptance checklist; T096 — French user guide; T094 — French copy review; T092 — Accessibility review; T091 — Responsive review at 360, 768 and 1280 px; T090 — Odontogramme; T088 — Operating-system notifications (Windows desktop notification manually observed by the user); T087 — Notification center UI; T086 — Notifications engine and deduplication; T084 — Financial reports and CSV export; T083 — Dashboard charts; T082 — KPI cards and period selection; T081 — role-filtered dashboard service; T080 — KPI and chart-series logic; T078 — appointment card generator and output. T052 still has a pending visual receipt print-preview check.
- **Last verification:** `npm run typecheck`, `npm run lint`, and full `npm test -- --run` (**200 tests across 77 files**) pass. The NFR-4 test now compares the dashboard, monthly report, and summed cash days on one synthetic dataset. NSIS setup and portable x64 files exist under `release/`. A visible portable launch from the local release folder with a new `NEW_SMILE_USER_DATA_DIR` opened Realm, loaded the renderer, reached window readiness, and made a startup backup; physical USB start and installer upgrade remain untested. The first-run screenshot automation timed out. `manage-bde -status C:` was denied without administrator rights; app Realm files are unencrypted, so this is a production data blocker until BitLocker and private encrypted backup media are confirmed. NFR-1, NFR-2 and NFR-5 remain open. See `docs/acceptance-checklist.md` and `docs/performance-baseline.md`.
- **Realm schema:** version **2** adds `TreatmentPlan`; no-op migration adds the object type.
- **Repository state:** all files are untracked; `master` has no commits. Do not commit unless Git author configuration becomes available.
- **Runtime constraint:** offline only. No runtime web requests, CDN assets or telemetry.
- **Architecture:** Electron main process owns Realm; renderer is React with no Node access; typed IPC/preload only. Services in `src/shared/services/` receive `Repos` + `UserSummary`, validate with Zod, check permissions, wrap writes in `repos.transaction`, and audit money/user/stock/settings changes.
- **Preview mode:** `npm run dev:web` and the browser preview use `src/renderer/api/browserApi.ts` with memory repositories/localStorage. New IPC channels must also be added there.
- **User verification (2026-12-03):** user confirmed the browser preview works and separately confirmed that a Windows desktop notification appeared during the T088 manual test.
- **Rules:** strict TypeScript/no `any`; files under 250 lines; design tokens only; French UI strings through `t()`; no hard deletes of money records; owner/locum/reception permission matrix enforced in the main process.

## Task checklist (Spec Kit order)

Legend: `[ ]` not started · `[~]` in progress · `[x]` acceptance condition completed.

### Phase 0 — Setup

- [x] **T001** Scaffold Electron/Vite React TypeScript app, dependencies, strict TS, aliases and scripts.
- [x] **T002** Tooling: ESLint, Prettier, Vitest, Tailwind, ignore rules and sample test.
- [x] **T003** Electron security: isolated/sandboxed renderer, typed preload API and CSP.
- [x] **T004 [STRONG]** Realm packaged-app spike; Realm works in the packaged Windows app.
- [x] **T005** Shared types, money and date utilities.
- [x] **T006** Permission matrix and exhaustive role/permission tests.
- [x] **T007** French translations and interpolation helper.
- [x] **T008 [P]** Design tokens, Tailwind theme, bundled font and base/print styles.

### Phase 1 — Data layer

- [x] **T010** Repository interfaces and Zod schemas.
- [x] **T011** Memory repositories and reusable repository contract tests.
- [x] **T012 [STRONG]** Database schemas and Realm setup.
- [x] **T013 [STRONG]** Realm repository implementations.
- [x] **T014** Idempotent default settings and treatment catalog seed.
- [x] **T015** IPC core, session, errors and audit helper.
- [x] **T016** Browser preview API backed by memory repositories/localStorage.

### Phase 2 — Authentication and shell

- [x] **T020 [STRONG]** Authentication, password hashing, lockout and idle timeout.
- [x] **T021** User management service and audit.
- [x] **T022 [P]** UI primitives.
- [x] **T023 [P]** Complex UI primitives and interaction tests.
- [x] **T024** App shell, role routes and session store.
- [x] **T025** French login and setup screens.
- [x] **T026** User administration screen.

### Phase 3 — Core modules (P1)

- [x] **T030** Patient service.
- [x] **T031** Patient list.
- [x] **T032** Patient create/edit form.
- [x] **T033** Patient profile and tabs.
- [x] **T035** Appointment overlap logic.
- [x] **T036** Appointment service and permissions.
- [x] **T037** Day calendar.
- [x] **T038 [P]** Week/month calendar.
- [x] **T039** Appointment form and conflict confirmation.
- [x] **T040** Waiting room and status actions.
- [x] **T042** Treatment catalog.
  - `src/shared/services/catalog.ts`: `listCatalog` and owner-only `saveCatalogItem`, integer nonnegative price validation, audit rows.
  - IPC `catalog:list` / `catalog:save`; browser preview operations; `/settings/catalog` route and Settings link.
  - `CatalogPage.tsx`, `CatalogFormDialog.tsx`, `catalogForm.ts`; French keys and CSS.
  - Tests: `tests/catalog-service.test.ts`, `tests/catalog-form.test.ts`.
- [x] **T043** Treatment service and prosthesis validation.
  - `src/shared/schemas/treatments.ts`: `treatmentByPatientInputSchema`, strict `treatmentSaveInputSchema`.
  - `src/shared/services/treatments.ts`: `listTreatmentsByPatient`, `saveTreatment`.
  - Prosthesis is determined by the catalog flag. Prosthesis saves require a nonblank lab name and integer `labCost > 0`; missing cost raises `VALIDATION` with `Frais de laboratoire obligatoires`. Non-prosthesis records clear lab fields.
  - Name and price default from the catalog but may be overridden; price is a nonnegative integer (catalog defaults are seeded at 0).
  - Locum may create/edit only treatments whose `dentistId` is their own; reception is read-only. Writes are transactional and audited.
  - IPC `treatments:byPatient` / `treatments:save`; browser preview operations.
  - Tests: `tests/treatment-service.test.ts` (5 tests).
- [x] **T044** Treatment UI and FDI picker.
  - `src/shared/fdi.ts`: 32 permanent + 20 primary valid FDI codes; `FdiToothPicker.tsx` renders chips 11–48 and 51–85.
  - `treatmentForm.ts` validates prosthesis lab cost before IPC and omits catalog-default price; `TreatmentFormDialog.tsx` shows the prosthesis section, lab status/dates; `TreatmentsTab.tsx` lists/adds/edits inside the patient “Soins” tab.
  - Add/edit gated by `treatments.write`; French keys and CSS added.
  - Tests: `tests/fdi.test.ts`, `tests/treatment-form.test.ts`. Done when satisfied: saving a prosthesis without lab cost shows `Frais de laboratoire obligatoires`.
- [x] **T045** Treatment plans.
  - `TreatmentPlan { _id, patientId, name, notes, createdBy, createdAt }` added to types, Realm schema v2, memory/Realm repositories and repository contract tests.
  - `src/shared/services/plans.ts`: `listPlansByPatient` returns summaries with `total`, `treatmentCount` and per-status counts; `savePlan` validates name/patient, prevents moving a plan across patients, audits writes. `planTotal` is pure.
  - Plan totals are always computed from linked treatment prices, so the total equals the sum. Treatment saves validate that `planId` belongs to the same patient.
  - IPC `plans:byPatient` / `plans:save`; browser preview operations. UI: plan cards with devis estimatif and status badges, plan form, plan selector in the treatment form, plan column in the treatment table.
  - Tests: `tests/treatment-plan-service.test.ts` (4 tests). Done when satisfied: plan total equals the sum of its treatment prices.
- [x] **T047** Balance and numbering logic.
  - `src/shared/balance.ts`: `chargedTotal` (in_progress/done only), `paidTotal` (valid payments only), `patientBalance` (may be negative for a credit).
  - `src/shared/numbering.ts`: `RC-2026-000001` / `OR-2026-000001` / `NS-000001` formats, six-digit padding, `receipt-{year}` / `rx-{year}` / `patient` counter keys, and `year` derived from the record day.
  - Patient service now uses `patientFileNumber` and `patientBalance`.
  - Tests: `tests/balance.test.ts` (3), `tests/numbering.test.ts` (4). Done when satisfied: planned treatment not counted, negative credit balance, and receipt formatting with year rollover.
- [x] **T048** Payment service, receipts and closed-day rules.
  - `src/shared/services/payments.ts`: `createPayment`, `cancelPayment`, `listPaymentsByDay`, `listPaymentsByPatient`.
  - Receipt numbers come from the yearly `receipt-{year}` counter incremented inside the same `repos.transaction` as the payment row.
  - Linked payments always take `dentistId` from the treatment; unlinked payments accept an optional dentist from input and require one.
  - Cancel is owner-only with a required nonblank reason; cancelled rows stay, are never deleted, and are excluded from paid totals.
  - Closed-day rule: after closure only the owner may create/cancel that day's payments, and an `edit_closed_day` audit row is written alongside the normal `create`/`cancel` audit.
  - Locum list results are filtered to their own `dentistId`; reception is read-only.
  - IPC `payments:create` / `payments:cancel` / `payments:byDay` / `payments:byPatient`; browser preview operations; preload allowlist updated.
  - Tests: `tests/payment-service.test.ts` (6 tests) covering numbering, cancel reason, closed-day audit and locum filtering.
- [x] **T049** Payment UI.
  - Replaced the `/payments` placeholder with a role-aware global payments page and a reusable payment history panel.
  - The payment list supports date, method, status and patient/receipt search filters; it sorts newest first and renders cancelled rows struck through.
  - The patient profile “Paiements” tab now shows that patient's payment history and opens the payment form with the patient preselected.
  - Payment creation uses the existing validated service/IPC; linked treatments determine the dentist and unlinked payments provide a dentist selector.
  - Owner-only cancellation uses the required-reason dialog. Saving or cancelling within a patient profile refreshes the patient balance immediately.
  - Added French translations, responsive styling, list presentation tests and a component test for the balance refresh.
  - Verification: `npm run typecheck`, `npm run lint`, and `npm test` passed (**110 tests across 41 files**).
- [x] **T050** Daily cash and day closure.
  - Added `cash:day` and `cash:close` services/channels, strict day validation, owner/reception permission checks, browser preview wiring and a daily cash screen.
  - The screen shows valid totals by payment method, total collected, the day's valid and cancelled payments, and the existing closure state. Closing stores one `DayClosure` snapshot and audit row transactionally; repeat closure conflicts.
  - Tests verify cancelled payments are excluded, the valid total equals the sum by method, the closure snapshot is persisted, and locum access is denied.
  - Verification: `npm run typecheck`, `npm run lint`, and `npm test` passed (**113 tests across 42 files**).
  - Closure `locumShare` now uses the exact R1 computation and configured `locumRatio`; tests cover a lab-cost payment snapshot.
- [x] **T051 [P]** Unpaid-patient list.
  - Added `unpaid:list` service, strict undefined input validation, IPC/preload and browser preview support; owner/reception access uses `cash.read`.
  - Added an “Impayés” page sorted by descending positive balance, with links to the patient’s payment tab.
  - Tests confirm fully paid and credit balances are excluded and reception receives only positive balances; locum is denied access.
  - Verification: `npm run typecheck`, `npm run lint`, and `npm test` passed (**115 tests across 43 files**).
- [~] **T052** A5 receipt print page.
  - Added a role-checked `/print/receipt/:id` page and `payments:receipt` lookup returning payment, patient and clinic header data; locums can only open their own receipts.
  - The receipt shows clinic identity/contact, patient/file number, receipt number, business day, amount in DA digits and payment method. Added a bundled clinic logo and print action.
  - Print CSS specifies a single A5 portrait page with 10 mm margins and a bounded 190 mm print area. Receipt lookup and ownership tests pass.
  - `npm run typecheck`, `npm run lint`, and `npm test` passed (**117 tests across 44 files**).
  - **Still required:** visually inspect the browser print preview to verify the rendered receipt fits one A5 page. The computer-use helper stopped because it could not determine the current browser URL, so no preview was inspected.
- [x] **T054 [STRONG]** Locum share calculation and all specified vectors.
  - Added pure `src/shared/locum.ts` implementing R1: valid own payments, chronological per-prosthesis cumulative lab deductions, daily base and `Math.round` share.
  - Tests cover all eight R1 vectors plus `1000 / 3 = 333` (**9 tests**).
- [x] **T055** Locum share service.
  - Added `locum:day` and `locum:range`; owner can view any locum, locum can request only their own id, reception is denied.
  - Loads the target locum's payments, touched prosthesis treatments and all linked installments, then calls `computeLocumDay` per active day and sums results.
  - IPC, preload and browser preview channels added. Repository test reproduces R1 vector 4.
  - Verification: `npm run typecheck`, `npm run lint`, and `npm test` passed (**129 tests across 46 files**).
- [x] **T056** Locum “Ma part” page.
  - Added owner locum selection and a selected-day payment table with receipt reference, collection and per-payment lab deduction.
  - Displays day/week/month collection, lab deduction and share totals, payouts received and due balance; owner can choose a locum while a locum can only see their own data.
  - Uses `locum:day`/`locum:range` business logic and French translations. Week/month boundary tests included.
  - Verification: `npm run typecheck`, `npm run lint`, `npm test` passed (**133 tests across 48 files**).
- [x] **T057** Owner view and locum payouts.
  - Added owner-only payout service, strict input schema, transactional persistence and audit record; UI captures date, positive integer DA and optional note.
  - Payout totals and due balance refresh after save. Service tests cover permission denial, invalid amount, unknown locum and audited payout.
  - Verification: `npm run typecheck`, `npm run lint`, `npm test` passed (**133 tests across 48 files**).
- [x] **T059** Settings service and screens.
  - Added owner-only settings service and IPC for clinic identity, open weekdays/hours, locum ratio, currency label, idle timeout and backup folder; writes are transactional and audited.
  - Added validation for paired/ordered working hours, bounded locum ratio, currency length and idle timeout. Owner settings screen edits these values in French; user management now edits clinician title and professional ID.
  - Added browser preview API equivalents and service tests for defaults, permissions, persistence, audit and invalid values.
  - Verification: `npm run typecheck`, `npm run lint`, `npm test` passed (**135 tests across 49 files**).
- [x] **T060 [STRONG]** Backup, restore, startup/quit backups and retention.
  - Added automatic Realm copies after seeding at startup and before quit, owner-triggered backup, and automatic pruning to the newest 14 Realm backup files.
  - Added owner-only restore through a native file picker; validates the selected Realm and schema version, creates a pre-restore safety copy, replaces the database, records a restore audit event and relaunches the app. Failed restore attempts reinstate the safety copy.
  - Settings page exposes manual backup/restore with destructive confirmation and status text; backup operations use the configured folder.
  - Tests create/restore a Realm copy, verify restored data and audit event, and exercise 14-file retention. All quality checks passed; production build passed.
- [x] **T062** Expense service.
  - Added owner-only service/IPC/browser preview actions to create expenses, list a date range with valid total and totals by category, and cancel with a required reason while retaining the cancelled row.
  - Validates integer positive DA, dates, category, description, payment method, recurring day and attachment path. Create/cancel writes are transactional and audited; cancelled expenses are excluded from totals.
  - Tests cover role restrictions, validation, totals/category grouping, soft cancellation and audit. `npm run typecheck`, `npm run lint`, and `npm test` passed (**140 tests across 51 files**).
- [x] **T063** Expense UI.
  - Replaced `/expenses` placeholder with month selection, valid monthly total, totals by category, expense table with retained cancellation rows, create dialog and reason-required cancel flow.
  - The entry form captures day, integer DA, category, description, supplier, method, monthly recurrence day and optional attachment path. Added French labels, responsive layout, validated form helper and leap-year month-range tests.
  - Verification: typecheck, lint, full tests passed (**143 tests across 52 files**); Electron production build passed.
- [x] **T065** Stock rules.
  - Added pure shared rules for signed stock in/out/adjust deltas, rejecting negative resulting quantities and unsafe integer operations.
  - Added inventory valuation over active items and low-stock/expired/expiring lists with an inclusive configurable-day boundary.
  - Boundary tests cover signed movement rules, exactly-minimum stock, expired/today/last-warning-day dates, inactive items, and integer overflow. Typecheck, lint and all tests passed (**146 tests across 53 files**).
- [x] **T066** Stock service and supplier service.
  - Added stock read/list, owner-only item create/update, owner-only supplier create/update, and role-filtered movement services with typed IPC and browser preview.
  - Locum may record outflows; owner may record all movement types. Quantity updates reject direct edits and go through a movement; initial nonzero quantity creates an audited stock-in movement. Stock changes and audit rows are transactional.
  - Tests cover supplier/item writes, initial movement, inventory totals, locum outflow, denied receipts, invalid direction/underflow, audit and exhaustive permission matrix. Typecheck, lint, full tests (**149 tests/54 files**) and production build passed.
- [x] **T067** Stock item UI.
  - Replaced the `/stock` placeholder with an inventory table, current inventory value, low-stock/expired/expiring alerts, and owner-only item create/edit forms.
  - Shows quantities, minimums, purchase prices, supplier, expiry and active status. Initial quantity is entered only when creating; edits retain the saved quantity to require movements for stock changes.
  - Form helper validates integer quantities/prices and optional supplier/date. Added French labels, responsive layout, focused tests. Typecheck, lint, full suite (**151 tests across 55 files**) and production build passed.
- [x] **T068** Stock movements and suppliers UI.
  - Added owner/locum stock movement form, role-specific movement choices, movement history by item, and an owner supplier manager with create/update and item supplier selection.
  - Added typed `stock:movements` service/channel and French labels. Tests cover signed movement payloads, supplier validation/persistence, movement history, and service permissions.
  - Typecheck, lint, full tests (**153 tests across 56 files**) and production build passed.
- [x] **T069** Inventory report and CSV export.
  - Added stock report service with per-item supplier/value/expiry/low-stock data and active category totals. Added report screen with category, supplier and alert filters.
  - CSV export uses UTF-8 BOM, semicolon separators, escaped/quoted fields, formula-safe text values, and current filtered rows.
  - Tests cover aggregation and quoting/formula-safe export. Typecheck, lint, full test suite (**154 tests across 57 files**) and production build passed.

### Phase 4 — Second-priority modules (P2)

- [x] **T062** Expense service.
- [x] **T063** Expense UI.
- [x] **T065** Stock rules.
- [x] **T066** Stock service and supplier service.
- [x] **T067** Stock item UI.
- [x] **T068** Stock movements and suppliers UI.
- [x] **T069** Inventory report and CSV export.
- [x] **T071** Allergy matching logic.
  - Added `src/shared/allergy.ts`: NFD/diacritic normalization, case-insensitive substring matching between medication names and patient allergy labels, empty input handling, and original-label preservation for warnings.
  - Added `tests/allergy.test.ts` covering accents/case, substring matches, blank values, unrelated medications and preserved display labels.
  - Verification after T071: `npm run typecheck`, `npm run lint`, and `npm test` passed (**157 tests across 58 files**).
- [x] **T072** Prescription service.
  - Added owner/locum prescription create/update and all-role patient history services. New prescriptions receive annual `OR-YYYY-000001` numbers in the same transaction as record and audit writes; updates preserve number, patient, creator and creation timestamp. Locums can write only under their own dentist ID; reception is read-only.
  - Added medication and prescription-template list/save services for owner/locum catalog managers. Inputs are validated, duplicate names are rejected, records are deactivated or updated instead of deleted, and writes are transactional/audited.
  - Added typed IPC channels, preload allowlist entries, and equivalent browser preview API operations. Tests cover numbering/year rollover, updates, sorting, role enforcement, patient validation, duplicate catalog entries, template access and audit events.
  - Verification: typecheck, lint, full tests (**160 tests across 59 files**) and production build passed.
- [x] **T073** Medication catalog and templates UI.
  - Replaced the `/prescriptions` placeholder with a French medication/template page. All roles can read; owner and locum can create and edit medication entries, deactivate old entries, and create/update prescription templates with medicine, dosage, duration and instructions.
  - Added form validation/normalization and focused tests for required template fields and optional values; added responsive styles, French copy and role-aware actions.
  - Verification: typecheck, lint, full tests (**162 tests across 60 files**) and production build passed.
- [x] **T074** Prescription editor and allergy warning.
  - Replaced the patient profile prescription placeholder with date-sorted prescription history and owner/locum create/edit dialogs. Editors choose active catalog medicines or a saved template, set dosage/duration/instructions and preserve prescription number and record history during updates.
  - Added live allergy warnings through `findAllergyMatches`, showing each original patient allergy label beside its matching medicine before save. Reception can view history only; locums are limited to their own dentist identity.
  - Added prescription form normalization and tests for trimming, null optional fields and required values. Verification: typecheck, lint, full tests (**164 tests across 61 files**) and production build passed.
- [x] **T075** A5 prescription printing/PDF.
  - Added `prescriptions:print` to retrieve a prescription with safe patient, clinic and clinician details; locums are restricted to their own prescriptions.
  - Added `prescriptions:printPdf`: Electron opens a hidden print-route window, waits for prescription content and fonts, calls `webContents.printToPDF` at A5 dimensions, then saves via a PDF file dialog. Browser preview falls back to its native `window.print()` flow.
  - The print page includes clinic logo/contact, patient/file number, dentist title/professional ID, OR number/date, medication directions, notes, and separate stamp/signature boxes. Print CSS uses A5 portrait, 10 mm margins, and a compact layout intended for eight medications; the print-service test fixture now carries eight rows.
  - Typecheck and lint pass; the full suite passes (**166 tests across 62 files**); production build passes. These checks cover typed IPC, role checks, eight-item print data, and Electron build integration.
  - User manually tested printing and confirmed the prescription opened on one A5 page. This satisfies the page-count acceptance check; implementation validations above pass.
- [x] **T072** Prescription service.
- [x] **T073** Medication catalog and templates UI.
- [x] **T074** Prescription editor and allergy warning.
- [x] **T075** A5 prescription printing/PDF.
- [x] **T077** Appointment-card data service.
  - Added `cards:data` with appointment selection and all upcoming appointments for that patient's selected appointment. Results include safe patient, dentist and clinic details, are chronologically sorted, and exclude cancelled appointments. Locums only receive their own appointment records; mixed patient/dentist selections are rejected.
  - Added strict Zod validation, typed IPC/preload registration, and browser-preview service wiring.
  - Tests cover a single card and an upcoming multi-card selection with cancelled appointments excluded. Verification: typecheck and lint pass; full suite passes (**168 tests across 63 files**).
- [x] **T078** Cards, QR, print/PDF/PNG and copyable reminder.
  - Added `/cards` patient/date/appointment generator. Patients can also open it directly from their profile; `/print/card/:id` renders the card.
  - Added compact offline QR encoding for patient file number and selected appointment date/time, settings-managed reminder template variables, and copyable French reminder text.
  - Added exact 90 × 55 mm single-card and A6 multiple-appointment layouts, browser print, and Electron hidden-window PDF/PNG file exports with native save dialogs. Browser preview supports print and reminder copy; PNG export is desktop-only.
  - Tests cover reminder patient/date/time text, QR dimensions/capacity, and both print formats. `npm run typecheck`, `npm run lint`, full suite (**172 tests across 64 files**) and production build pass.
- [x] **T080** KPI and chart-series logic.
  - Added R9 calculations for collected payments, valid expenses, daily locum shares, net result, positive patient balances, and no-show rate, plus 12-month, daily and category series helpers.
  - Tests use fixed hand-calculated values, including cancellation cases and Algiers business-day handling. Verification passed with 175 tests across 65 files.
- [x] **T081** Role-filtered dashboard service.
  - Added typed `dashboard:kpis` and `dashboard:series` IPC operations, Zod period validation, main-process permission checks, and browser-preview wiring.
  - Owner receives clinic-wide KPIs and full series; locums receive only their own collections, appointments, treatments and R1 share; reception receives today's figures only, with owner-only expense and finance fields omitted. Reception date requests are forced to today's business date; requested ranges are capped at 366 days.
  - Verification: typecheck, lint, 179 tests across 66 files, and production build pass.
- [x] **T082** KPI cards and period selection.
  - Replaced the home route placeholder with a French dashboard and role-appropriate KPI cards. Owner sees selected-period finance, locum share, net result, new patients, today's appointments, unpaid balances, no-show rate, and low-stock count; locums see their own collections/share and patient/appointment metrics; reception sees today's reduced figures.
  - Added today/week/month/year/custom period choices, custom date inputs, Algiers business-date range calculations, and refetch-on-change. Reception stays on today's figures.
  - A component test confirms changing the selected range makes another IPC request and updates the displayed KPI. Verification: typecheck, lint, 182 tests across 68 files, and production build pass.
- [x] **T083** Dashboard charts.
  - Added Chart.js wrappers for the 12-month collected/expenses line, daily collections bars, treatment and expense category doughnuts, and monthly new-patient bars. Colors read the design tokens; charts use French titles/dataset labels and show an empty state when all values are zero.
  - The dashboard refetches chart series with KPI data when the selected range changes. Owner-only series stay hidden for locums and reception.
  - Tests cover all five chart types, translated labels, empty data and reduced-role visibility. Verification: typecheck, lint, 184 tests across 69 files, and production build pass.
- [x] **T084** Financial reports and CSV export.
  - Added owner-only `reports:monthly`, returning a 12-row year report (collected, expenses, locum share and net) with annual totals. Added the `/reports` year selector, readable table and UTF-8 semicolon-delimited CSV export.
  - Tests compare a report month with `dashboard:kpis` for identical dates and confirm cancelled expenses are excluded; tests also cover owner-only access and CSV headers/totals. Verification: typecheck, lint, 185 tests across 70 files, and production build pass.
- [x] **T086** Notifications engine and deduplication.
  - Added a clock-injected engine with startup scan, minute appointment reminders, and 15-minute stock/expiry/recurring expense/overdue balance/prosthesis checks. Appointment, payment, waiting-room, stock and expense mutations also trigger relevant notifications.
  - Every record uses R8 `type:entityId:day` dedupe; new notifications emit `notification:new` only to the active role-matching session. OS notifications remain for T088.
  - Tests cover the exact 15-minute case, second-run dedupe and role target. Verification: typecheck, lint, 187 tests across 71 files, and production build pass.
- [x] **T087** Notification center UI.
  - Added role-filtered notification list and per-user read operation, unread count on the shell bell, `/notifications` center and toasts for new events. Marking an item read updates that user's badge count.
  - Tests prove owner-target notifications are neither listed nor readable by reception. Verification: typecheck, lint, 189 tests across 72 files, and production build pass.
- [x] **T088** Operating-system notifications.
  - Electron emits a native OS notification for supported Windows sessions when the window is unfocused, and suppresses it while focused or when the notification target does not match the signed-in role.
  - Unit tests verify focus, support and role-target conditions. Typecheck, lint, 191 tests across 73 files, and production build pass.
  - User confirmed the browser preview works and reported that a Windows desktop notification appeared during the manual test on 2026-12-03. The manual OS-delivery acceptance is complete.
- [x] **T090 [P]** Odontogramme.
  - Added an interactive FDI chart for all 32 permanent and 20 temporary teeth, arranged by jaw and quadrant, with the seven Spec Kit states, labels, state legend and keyboard-accessible tooth buttons.
  - Saves the versioned state map in `Patient.odontogram` through the authorized `patients:update` API; the profile refreshes from the saved record so changes return when revisiting/reloading the patient. Added French labels and responsive horizontal scrolling on narrow screens.
  - Tests verify serialization/restore and the rendered FDI chart with saved status. Verification: typecheck, lint, 193 tests across 74 files, and production build pass.

### Phase 5 — Polish and delivery

- [x] **T091** Responsive review at 360, 768 and 1280 px.
  - Added `docs/responsive-checklist.md` with every app route and viewport result. The first-run setup page passed width checks at all three requested sizes and a visual review at 360 px.
  - Reviewed and improved shared responsive rules: mobile navigation drawer and stacked data-table cards; card-table overflow at tablet width; wrapping user, patient-list and waiting-room headers; a scroll container around the day calendar; and month-grid columns that fit tablet/mobile widths. Form grids collapse below 768 px; reports and FDI chart have internal scroll wrappers.
  - Verification after responsive fixes: typecheck, lint, 193 tests across 74 files, and production build pass.
  - Completed with the user-supplied temporary owner session. `docs/responsive-checklist.md` records every route at all three widths. Fixed the 768 px payment-filter overflow, corrected mobile-menu CSS specificity, bounded day-calendar scrolling, and fit the month calendar columns to tablet width. Print routes had no saved fixtures, so their empty/error frames were checked for page overflow; generated print-content clipping still needs a data-backed review.
- [x] **T092** Accessibility review.
  - Added a skip-to-content link that keeps HashRouter routing intact; improved shared modal focus management, tab keyboard navigation, and field-error announcements. `docs/accessibility-checklist.md` records the manual keyboard checks and scope limitations.
  - Verification: typecheck, lint, 193 tests across 74 files, and production build pass.
- [~] **T093** Performance seed and measurements.
  - Added an isolated temporary-Realm benchmark for 5,000 patients and 50,000 synthetic payments. Optimized the patient initial page/search, date-bounded payment reads, dashboard analytics/balance aggregation, and daily-series aggregation.
  - Added server-side payment paging (50 per page), preserving search by receipt/patient, filters, totals, and locum scope; the global Payments screen no longer fetches an unbounded result set.
  - Isolated benchmark: dashboard KPIs 975 ms; series 514 ms; patient initial page 10 ms; payment page 53 ms; receipt/patient search 3/9 ms; current-month payment range 193 ms; positive-balance list for 5,000 patients 959 ms. Full-suite run passed but showed contention (KPI 1,369 ms, series 1,197 ms); see `docs/performance-baseline.md`.
  - Added `NEW_SMILE_USER_DATA_DIR` override to isolate Electron/Realm profiles, startup error reporting and stage traces for app-ready, Realm, renderer load and window readiness. Moved the automatic startup backup until after the first window is ready, while retaining the backup and quit-time wait behavior.
  - Limited packaged files to `out/**`, `node_modules/**`, and `package.json`; final `app.asar` is about 59.7 MB and excludes `tmp`, `tests`, and `src`.
  - Verification: typecheck, lint, full suite **198 tests across 76 files**, and `npm run dist` pass. Launch acceptance does not pass yet.
  - After T094–T097, an isolated packaged launch succeeded when run outside the restricted command sandbox. The trace reached `main-entry`, Realm open, renderer load, `window-ready-to-show`, and a completed startup backup. Measured `main-entry` to first ready window was 2.99 s in one run and 3.61 s in a subsequent run; cold process-to-window was approximately 5.8 s on the first run. The portable wrapper remained alive without a window or startup log after 12 s. See `docs/performance-baseline.md`.
  - Remaining acceptance: inspect the first-run UI, verify <3 s on target hardware, validate Windows 11/4 GB offline operation and A5 output. Do not use the standard clinic profile for diagnostics.
- [x] **T094** French copy and no-hardcoded-UI-string review.
  - Audited all **550** keys in `src/renderer/i18n/fr.ts`; added the missing shared `common.from` and `common.to` labels.
  - AST scan across renderer TS/TSX found **0** missing static `t()` keys and **0** lettered JSX text nodes outside translations. Key-by-key inventory and scan result: `docs/french-copy-review.md`.
  - Verification: `npm run typecheck`, `npm run lint`, `npm test -- --run` (**198 tests across 76 files**) and `git diff --check` pass.
- [~] **T095 [STRONG]** Windows NSIS installer and portable build.
  - Configured the “New Smile Dental Clinic” product name and icon, per-user NSIS installer, and portable x64 target. `npm run dist` produced `release/New Smile Dental Clinic-0.1.0-Setup.exe` and `release/New Smile Dental Clinic-0.1.0-Portable.exe`.
  - The current unpacked EXE icon was set with the cached `rcedit-x64.exe`, then both installers were regenerated from that patched directory with `npx electron-builder --prepackaged release/win-unpacked`. A normal edit-enabled rebuild on this host could not extract `winCodeSign` because its archive contains macOS symbolic links and Windows denied creating them; the production config keeps executable editing enabled.
  - Portable startup now passes with an isolated profile from the local release directory. Pending: fresh install, upgrade data persistence, and actual USB-media launch.
- [x] **T096** French user guide.
  - Created `docs/guide-utilisateur.md` in French with first-day setup, owner/reception/locum procedures, backups, and screenshot placeholders.
- [x] **T097** Acceptance run against all scenarios and non-functional requirements.
  - `docs/acceptance-checklist.md` lists all six Spec Kit scenarios and all six NFR rows with a pass or a concrete issue. Six scenarios pass; NFR-1, NFR-2, NFR-5 remain open. NFR-4 cross-screen parity was added and verified in `tests/financial-report.test.ts`.
  - Added `tests/patient-alert-badge.test.ts` to cover the visible red allergy badge in the patient header.
  - Latest verification: `npm run typecheck`, `npm run lint`, and `npm test -- --run` (**200 tests across 77 files**) pass.

## Next action

1. Complete T095 with install/upgrade tests on a disposable Windows profile and launch from a physical USB drive, then inspect the setup screen. Do not upgrade the existing user's app/data in place without their explicit go-ahead.
2. Before using real records, obtain administrator confirmation that the clinic PC and backup drive are encrypted; the app stores Realm files unencrypted by design per the Spec Kit. Then close NFR-1/2/5 and visually inspect A5 receipt and prescription output. See `docs/acceptance-checklist.md`.

## Decisions and unresolved questions

- **Decided T042:** catalog service lives in `src/shared/services/catalog.ts` so IPC and browser preview share it.
- **Decided T043:** the catalog's `isProsthesis` flag is authoritative for a treatment; the submitted flag is not trusted. Non-prosthesis treatments always store `labName: null`, `labCost: 0`, and null lab dates/status. Treatment price allows 0 because seeded catalog prices are 0.
- **Decided T044:** the FDI picker uses shared utility `src/shared/fdi.ts`; treatment UI lives in the patient profile “Soins” tab, and the waiting-room shortcut reaches it via `/patients/:id?tab=care`.
- **Decided T045 (user):** minimal `TreatmentPlan` entity `{ patientId, name, notes, createdBy, createdAt }`; plan totals are always computed from linked treatment prices, never stored; plan writes use the same permissions as treatments (owner/locum write, reception read).
- **Decided T048:** unlinked payments accept an optional `dentistId` from input and require one; linked payments always take `dentistId` from the treatment. After a day closure, only the owner may create/cancel that day's payments and an `edit_closed_day` audit row is added.
- `TODO(spec):` default opening/closing hours are not specified. Seeded settings contain null hours; until configured, appointments are temporarily permitted (user clarification) and the day calendar displays a full-day range. Configured clinic days use French weekday names.
- **Known earlier gap (T040):** the waiting-room completion shortcuts point to treatment/payment tabs that are wired in T044/T049.
