# SPA Enhanced Access Application — Kiosk Interview System (Batch 1: Pages 1-8 + Signature)

Replace the existing multi-field-per-page kiosk intake (`/kiosk-intake`) with a frictionless one-question-at-a-time bilingual interview system covering the SPA Enhanced Application pages 1-8, plus digital signature capture — with PDF template admin to be wired up in batch 2.

---

## Architecture Overview

- **New route:** `/kiosk-interview` — the patient-facing one-question-at-a-time interview
- **Replaces:** The existing `/kiosk-intake` remains as-is (not deleted) for backward compat
- **Existing APIs:** Reuse `/api/kiosk/patients`, `/api/kiosk/sessions`, `/api/kiosk/queue`
- **New API:** `/api/kiosk/spa-application` — stores the full SPA Enhanced Application data
- **Schema:** New `KioskSpaApplicationDoc` type in `lib/schema.ts` + `kioskSpaApplications` collection
- **Signature:** Canvas-based pad component, stores base64 data URL in Firestore
- **Admin:** New admin tab on existing kiosk admin page for form templates (stub for batch 2)

---

## UX Flow

### Welcome Screen
- Language selection (English / Espanol) — large touch-friendly buttons
- Estimated time: **"This interview takes approximately 15-20 minutes"**
- Section overview: "You will complete 7 sections" with list
- "Begin" button

### Section Transitions
Between each section, show an interstitial screen:
- Checkmark + "Section X Complete!"
- "Next: [Section Name]" 
- "X of 7 sections remaining"
- Brief pause (auto-advance or tap to continue)

### Low-Literacy / Low-Education Design Principles
Every screen follows these rules to support users with limited reading ability:

- **Icons with every label** — each question has a recognizable icon (e.g. calendar for DOB, house for address, phone for phone number, dollar sign for income). Icons serve as visual anchors so users recognize the question even if they struggle with the text.
- **Simple, short sentences** — questions use 5th-grade reading level or below. No jargon. Example: "What is your name?" not "Please provide your full legal name."
- **Large font sizes** — question text at 24px+, button labels at 20px+, helper text at 16px+
- **High contrast** — dark text on light backgrounds, colored buttons with bold labels
- **One thing per screen** — never ask two questions at once. Each screen = one input.
- **Visual examples / hints** — show placeholder examples in the input (e.g. "Maria Garcia", "01/15/1985", "(919) 555-1234")
- **Color-coded feedback** — green checkmark when a field is valid, gentle red highlight for errors with a plain-language message ("Please enter a number")
- **Progress shown visually** — large colored progress bar + simple fraction ("3 of 7 done") with filled/empty circles, not just text
- **Audio support button** — each question has a speaker icon that reads the question aloud (using browser `SpeechSynthesis` API) in the selected language
- **"Help" button on every screen** — tapping shows a simplified explanation or visual example
- **No abbreviations** — spell out "Social Security Number" not "SSN", "Date of Birth" not "DOB"
- **Picture-assisted choices** — where possible, button group options include small icons (e.g. Male/Female with silhouette icons, housing types with house/apartment icons, transportation with car/bus/walk icons)

### Question Presentation (one at a time)
- **No dropdowns anywhere** — all choice fields use large tappable button groups:
  - **Single-select:** Grid of large buttons with icon + label, selected state highlighted with checkmark + color change
  - **Multi-select:** Grid of toggle buttons, multiple can be active, each shows check when selected
  - **Yes/No:** Two very large buttons side-by-side with thumbs-up/thumbs-down or check/X icons
  - **Text input:** Extra-large input field (min 56px height), placeholder example visible, large clear button
  - **Date input:** Three separate large fields (Month / Day / Year) with number-only keyboard, or large +/- stepper buttons
  - **Currency:** Large numeric keypad on screen (like a calculator), no need to find $ on keyboard
  - **Phone:** Large numeric keypad with auto-formatting
- Large "Next" arrow button (green, right side) / "Back" arrow (gray, left side) — icon + text
- Progress bar showing overall + section progress (visual circles + bar)
- Skip button for optional fields (labeled "Skip / Saltar" with skip-forward icon)

---

## Sections & Fields

### Section 1: Patient Demographic Information (Page 1)
~26 individual question screens:

| # | Field | Input Type |
|---|-------|-----------|
| 1 | First Name | Text (one field, e.g. "Maria") |
| 2 | Last Name | Text (one field, e.g. "Garcia") |
| 3 | Date of Birth | Date picker |
| 4 | Gender | Button group (Male / Female / Other) |
| 5 | SSN | Text + "None" toggle |
| 6 | Citizenship Status | Button group |
| 7 | Tax ID | Text + "None" toggle |
| 8 | Additional ID type | Button group + Expiration Date |
| 9 | Marital Status | Button group |
| 10 | Are you legally married? | Yes/No |
| 11 | Race | Button group |
| 12 | Ethnicity | Button group |
| 13 | Residential Address | Street, Apt, City, Zip (group) |
| 14 | Home Phone | Phone + "No Home Phone" toggle |
| 15 | Cell Phone | Phone + Smartphone? + Text consent |
| 16 | Email | Email + "None" toggle |
| 17 | Mailing Address | Same as residential? toggle, else Street/Apt/City/Zip |
| 18 | Emergency Contact | Name, Relationship, Phone (group) or "None" |
| 19 | NC Residency | Yes/No (permanent resident question) |
| 20 | Application type | Button group (First Time / Renewing / Former Patient) |
| 21 | Medical health insurance? | Button group + conditional: specify/Medicaid ID |
| 22 | Applied for Medicaid/SSD/Medicare last year? | Yes/No + when |
| 23 | Full-time student at 4-yr university? | Yes/No + where |
| 24 | Transportation | Button group + specify if other |
| 25 | Currently pregnant? | Yes/No (show info notice if yes) |

### Section 2: Additional Patient Questions (Page 2)
~12 screens (skip ATC Staff section):

| # | Field | Input Type |
|---|-------|-----------|
| 1 | Seen by primary care provider last year? | Yes/No buttons + where/when/why stopped/future appts |
| 2 | Seen at Wake Med last year? | Yes/No buttons + when/what |
| 3 | Seen at UNC last year? | Yes/No buttons + when/what |
| 4 | Seen at Duke last year? | Yes/No buttons + when/what |
| 5 | PCP policy acknowledgment | Read statement + checkbox "I understand" |
| 6 | Highest level of education | Button group |
| 7 | Internet access? | Yes/No buttons |
| 8 | Printer access? | Yes/No buttons + Okay to email ATC letter? |
| 9 | Video telehealth capability? | Yes/No buttons |
| 10 | Primary language to read | Text + Unable to read? |
| 11 | Primary language to write | Text + Unable to write? |
| 12 | Primary language to speak | Text + Interpreter needed? |

### Section 3: Patient Income Information (Page 3 top)
~12 screens:

| # | Field | Input Type |
|---|-------|-----------|
| 1 | Worked min 10 years in US? | Yes/No |
| 2 | Receiving Social Security Disability? | Yes/No |
| 3 | Receiving Supplemental Security Income? | Yes/No + start date |
| 4 | Current Employment Status | Button group |
| 5 | If full-time, health insurance offered? | Yes/No (conditional) |
| 6 | Employer name + phone | Text fields (conditional if employed) |
| 7 | Description of work | Text (odd jobs/self-employed/second employer) |
| 8 | Income sources | Grid: Employment, Unemployment, Retirement, Social Security, Veteran, Other — $ amounts |
| 9 | Monthly/Yearly totals | Auto-calculated, confirm |
| 10 | Dependent on anyone's taxes? | Yes/No + name/relationship |
| 11 | Currently live with? | Button group |
| 12 | Filed taxes — dependents not in household? | Yes/No + names |

### Section 4: Patient Spouse Information (Page 3 bottom)
Conditional — only if marital status = married. ~9 screens:

| # | Field | Input Type |
|---|-------|-----------|
| 1 | Spouse First Name | Text |
| 2 | Spouse Last Name | Text |
| 3 | Spouse Date of Birth | Date |
| 4 | Spouse Gender | Button group |
| 5 | Spouse SSN | Text + None |
| 6 | Spouse Citizenship Status | Button group |
| 7 | Spouse Tax ID | Text + None |
| 8 | Spouse Contact Information | Button group |
| 9 | Spouse Employment | Button group + employer name/phone (conditional) + health insurance offered? |

### Section 5: Housing Information (Page 4)
~8 screens:

| # | Field | Input Type |
|---|-------|-----------|
| 1 | Household living situation | Button group + Other text |
| 2 | Monthly rent/mortgage | Currency input |
| 3 | Section 8 / subsidized housing? | Yes/No buttons + amount |
| 4 | Food stamps? | Yes/No buttons + amount per month |
| 5 | Food pantries in last 60 days? | Yes/No buttons + where/how often |
| 5b | **Info screen:** "Urban Ministries has a food pantry! Ask a staff member for details." | Read-only info card with food icon — tap Next to continue |
| 6 | Support from family/friends? | Yes/No buttons + describe + child support |
| 7 | Supporter name + relationship | Text fields (conditional) |

### Section 6: Household Information (Page 5)
Dynamic — add up to 4 household members:

| # | Field | Input Type |
|---|-------|-----------|
| 1 | Total household members | Number stepper |
| 2-N | Per member: Relationship, Name, DOB, Insured?, ODC patient/POC, Employment, Income source, Monthly $, Yearly $ | Multi-screen per member |
| last | Total Household Income | Auto-calculated |
| cond | **Low-income follow-ups** (if below threshold): financial assistance?, how covering rent?, behind on bills? | Text/Yes-No |

### Section 7: Attestation — Declaraciones (Pages 6-8)
9 individual attestation screens — each shows one paragraph in Spanish with English translation, patient taps "I Understand / Entiendo" to proceed:

1. **Veracidad de la informacion** — truthfulness of information
2. **Consentimiento de Tratamiento** — consent to treatment
3. **Seguridad de los Ninos** — child safety
4. **Normas clinicas y codigo de conducta** — clinical rules & code of conduct
5. **La confidencialidad** — confidentiality consent
6. **Tarjeta del programa** — program card
7. **Certificacion Anualmente** — annual certification
8. **Participacion en Programas de Asistencia** — patient assistance programs
9. **Tramites adicionales** — additional paperwork requirements

Final screen: patient name confirmation + date + "I have read and understand all policies"

### Digital Signature Capture (Dual Mode: Topaz Hardware + Canvas Fallback)
After attestation, the system attempts to detect a connected **Topaz Systems signature pad** via the SigWeb SDK. If found, it uses the hardware pad; otherwise, it falls back to an on-screen canvas.

**Topaz Hardware Mode (preferred):**
- **SigWeb SDK** — Topaz's local service runs on the kiosk PC (installed separately, listens on `localhost:47289`)
- **SigWebTablet.js** — Topaz's official JS library loaded dynamically, provides API to connect, capture, and retrieve signature image from the pad
- Flow: detect pad -> display "Please sign on the signature pad" with arrow pointing to device -> capture signature -> convert to PNG data URL -> store
- Pad LCD shows signing prompt in selected language
- Clear / Redo button on screen clears the pad

**Canvas Fallback Mode (touchscreen or no hardware pad):**
- On-screen canvas signature pad (reuse pattern from `/sign/nda/[token]`)
- Draw with finger or stylus on kiosk touchscreen
- Clear / Redo button

**Both modes produce:**
- Signature as base64 PNG data URL stored in `KioskSpaApplicationDoc.signatureDataUrl`
- Signature reusable across all generated PDF forms
- "This signature will be stored and used on your application forms"
- Confirmation screen -> submit to queue

**QR Code -> Phone Signature (3rd mode):**
- Kiosk displays a QR code linking to a unique session URL (e.g. `/kiosk-sign/[sessionToken]`)
- Patient scans with their phone -> opens mobile-optimized signature capture page
- Patient signs on their phone's touchscreen -> signature uploads in real-time to their patient profile
- Kiosk screen auto-updates when signature is received (WebSocket or polling)
- Useful when: no Topaz pad available AND patient prefers phone over kiosk touchscreen
- Session token expires after 10 minutes for security

**Admin configuration:**
- Settings toggle on kiosk admin page: "Topaz Signature Pad Enabled" (Yes/No)
- Pad model selection (for LCD display sizing)
- Connection test button to verify SigWeb is running
- "QR Phone Signature" toggle (enable/disable the QR option)

---

## QR Code Document Scanning + AI Review

### Overview
Patients can scan a QR code displayed on the kiosk to open a mobile document capture page on their phone. They photograph required documents (IDs, tax returns, pay stubs, etc.), upload them, and AI vision technology automatically reviews and extracts data for eligibility pre-determination.

### Flow
1. **Kiosk displays QR code** — after interview completion (or when staff requests documents), kiosk shows a QR code linking to `/kiosk-docs/[sessionToken]`
2. **Patient opens on phone** — mobile-optimized camera/upload page with document type selection
3. **Patient takes photos** — guided capture with document type labels (e.g. "Photo ID - Front", "Photo ID - Back", "Tax Return Page 1")
4. **Upload to patient profile** — images stored in Firebase Storage, linked to `KioskSpaApplicationDoc`
5. **AI Vision Review** — upon upload, system sends images to AI vision API (OpenAI GPT-4o Vision or Google Cloud Vision) to:
   - Extract text/data from the document
   - Verify document type matches what was requested
   - Cross-reference extracted data against interview answers (name, DOB, SSN, income)
   - Flag discrepancies for staff review
6. **Pre-determination** — AI evaluates extracted information against program eligibility constraints:
   - Income thresholds (Federal Poverty Level calculations)
   - Residency verification
   - Insurance status confirmation
   - Employment verification
   - Identity confirmation
7. **Results in admin** — staff sees: uploaded documents, AI extraction results, confidence scores, flagged discrepancies, and preliminary eligibility determination (Likely Eligible / Needs Review / Likely Ineligible)

### Document Types Supported
| Document | Purpose | AI Extraction |
|----------|---------|---------------|
| Photo ID (front/back) | Identity verification | Name, DOB, address, expiration |
| Social Security Card | SSN verification | Name, SSN |
| Tax Return (1040) | Income verification | Filing status, AGI, dependents |
| W-2 / Pay Stubs | Employment/income | Employer, wages, dates |
| Bank Statement | Asset verification | Account holder, balances |
| Utility Bill | Residency proof | Name, address, date |
| Insurance Card | Coverage verification | Member name, plan, ID |
| Medicaid/Medicare Letter | Benefits verification | Status, effective dates |

### AI Pre-determination Logic
```
Program Constraints Checked:
- Income <= 200% FPL (based on household size)
- NC resident
- Uninsured or underinsured
- Not eligible for employer-sponsored coverage
- Age/gender specific program requirements
- Document authenticity confidence score
```

### Mobile Capture Page UX
- Large "Take Photo" button with camera icon
- Document type selector (picture-assisted buttons, not dropdown)
- Live camera preview with document outline guide
- Auto-crop and enhance after capture
- Upload progress indicator
- "Done — Return to Kiosk" button when finished
- Works on any smartphone with a camera (no app install required)

### Real-time Sync
- Kiosk shows "Waiting for documents..." with animated indicator
- As each document uploads, kiosk updates to show thumbnails
- WebSocket connection (or Firestore real-time listener) for instant updates
- Staff admin also sees documents appear in real-time

### New Files for QR Features
| File | Purpose |
|------|---------|
| `app/kiosk-sign/[token]/page.tsx` | Mobile phone signature capture page (opened via QR) |
| `app/kiosk-docs/[token]/page.tsx` | Mobile document capture + upload page (opened via QR) |
| `app/api/kiosk/qr-session/route.ts` | POST — generate unique QR session token with expiry |
| `app/api/kiosk/qr-session/[token]/route.ts` | GET (validate token) + POST (upload signature/docs) |
| `app/api/kiosk/ai-review/route.ts` | POST — send uploaded document images to AI vision for extraction + pre-determination |
| `lib/kiosk-ai-document-review.ts` | AI vision integration: document classification, data extraction, eligibility pre-determination |
| `lib/kiosk-eligibility-rules.ts` | Program eligibility constraint definitions (FPL thresholds, residency, insurance rules) |
| `app/kiosk-interview/components/qr-code-display.tsx` | QR code generator + "waiting for response" UI |
| `types/kiosk-documents.ts` | TypeScript types for document uploads, AI review results, eligibility determination |

### Data Model Additions

```typescript
// Added to KioskSpaApplicationDoc or new subcollection
interface KioskUploadedDocument {
  id: string;
  sessionToken: string;
  documentType: string; // "photo_id_front" | "tax_return" | etc.
  storageUrl: string;
  thumbnailUrl: string;
  uploadedAt: Timestamp;
  // AI review results
  aiReview?: {
    status: "pending" | "completed" | "failed";
    extractedData: Record<string, string>; // key-value pairs extracted
    confidence: number; // 0-1
    documentTypeConfirmed: boolean;
    discrepancies: { field: string; expected: string; found: string }[];
    reviewedAt: Timestamp;
  };
}

interface KioskEligibilityDetermination {
  applicationId: string;
  status: "likely_eligible" | "needs_review" | "likely_ineligible";
  factors: {
    name: string; // e.g. "Income below 200% FPL"
    met: boolean;
    details: string;
    source: "interview" | "document" | "both";
  }[];
  overallConfidence: number;
  generatedAt: Timestamp;
  reviewedByStaff: boolean;
  staffOverride?: "approved" | "denied";
}
```

---

## Files to Create/Modify

### New Files
| File | Purpose |
|------|---------|
| `app/kiosk-interview/page.tsx` | Main interview orchestrator — state machine, section routing, progress |
| `app/kiosk-interview/components/question-screen.tsx` | Reusable single-question display component |
| `app/kiosk-interview/components/kiosk-button-group.tsx` | Large tappable button grid with icon + label for single-select and multi-select (replaces all dropdowns) |
| `app/kiosk-interview/components/kiosk-numeric-pad.tsx` | On-screen numeric keypad for currency, phone, and date entry |
| `app/kiosk-interview/components/kiosk-audio-button.tsx` | Speaker button that reads the current question aloud via SpeechSynthesis API |
| `app/kiosk-interview/components/kiosk-help-overlay.tsx` | "Help" overlay with simplified explanation + visual example for current question |
| `app/kiosk-interview/components/section-transition.tsx` | Section completion interstitial |
| `app/kiosk-interview/components/signature-pad.tsx` | Dual-mode signature component — auto-detects Topaz hardware, falls back to canvas |
| `lib/topaz-sigweb.ts` | Topaz SigWeb SDK wrapper — dynamic script loading, connection detection, capture API, PNG export |
| `hooks/use-topaz-signature.ts` | React hook for Topaz pad state (connected/disconnected, capturing, signature data) |
| `app/kiosk-interview/components/attestation-screen.tsx` | Paragraph + "I Understand" attestation |
| `app/kiosk-interview/components/welcome-screen.tsx` | Language select + time estimate + begin |
| `app/kiosk-interview/components/completion-screen.tsx` | Final success + queue number |
| `lib/kiosk-interview-questions.ts` | All questions data (EN/ES bilingual), section definitions, field configs |
| `lib/kiosk-attestation-content.ts` | Full Spanish attestation paragraphs + English translations |
| `types/kiosk-interview.ts` | TypeScript types for interview state, questions, answers |
| `app/api/kiosk/spa-application/route.ts` | POST (create) + GET (list) SPA applications |
| `app/api/kiosk/spa-application/[id]/route.ts` | GET/PATCH/DELETE individual applications |

### Modified Files
| File | Change |
|------|--------|
| `lib/schema.ts` | Add `KioskSpaApplicationDoc` + `kioskSpaApplications` collection + signature field on `KioskPatientDoc` |
| `components/portal/portal-sidebar.tsx` | Update kiosk admin link if needed |
| `app/(portal)/portal/admin/urban-ministries/kiosk/page.tsx` | Add "SPA Applications" tab + "Form Templates" tab (stub for batch 2) |

---

## Data Model Addition (`lib/schema.ts`)

```typescript
interface KioskSpaApplicationDoc {
  id: string;
  patientId: string;
  sessionId: string;
  // Section completion tracking
  completedSections: string[];
  // All form data stored as typed object
  demographics: { /* page 1 fields */ };
  additionalQuestions: { /* page 2 fields */ };
  incomeInfo: { /* page 3 top fields */ };
  spouseInfo?: { /* page 3 bottom fields */ };
  housingInfo: { /* page 4 fields */ };
  householdInfo: { /* page 5 fields */ };
  // Attestation
  attestations: { paragraphId: string; acknowledged: boolean; acknowledgedAt: Timestamp }[];
  // Signature
  signatureDataUrl: string;
  signedAt: Timestamp;
  // Status
  status: "in_progress" | "completed" | "submitted";
  language: "english" | "spanish";
  createdAt: Timestamp;
  updatedAt: Timestamp;
}
```

---

## Implementation Order

1. **Types + Schema** — `types/kiosk-interview.ts`, schema updates
2. **Question data** — `lib/kiosk-interview-questions.ts` (all fields, EN/ES labels, input types, validation rules, conditional logic)
3. **Attestation content** — `lib/kiosk-attestation-content.ts` (9 paragraphs in ES + EN)
4. **UI components** — question-screen, section-transition, welcome, attestation, signature-pad, completion
5. **Main page** — `app/kiosk-interview/page.tsx` state machine orchestrating all sections
6. **API routes** — SPA application CRUD
7. **Admin updates** — SPA Applications tab on kiosk admin page
8. **Build verification**

---

## Admin: Form Template Management

### Overview
Admins can upload, manage, and configure PDF form templates that get auto-populated with patient data collected during the kiosk interview. Templates are stored in Firebase Storage with metadata in Firestore.

### Template Categories

**Always Required (auto-generated for every patient):**
| Template | Pages | Description |
|----------|-------|-------------|
| Medication Authorization Form | 1 | Authorization to apply for medications — prepopulated from demographics + income, requires patient signature + witness |
| UNC Application | 3 | UNC Health system application — prepopulated from demographics, name as "Lastname, Firstname", address auto-filled |
| RightCare Member Agreement | 1 | RightCare program membership — prepopulated from demographics |

**Conditionally Optional (added based on patient situation):**
| Template | Condition | Description |
|----------|-----------|-------------|
| Certification of Support | Patient receives family/friend support (Housing Q6) | Filled out by supporter — prepopulated from demographics |
| Self-Attestation of Odd Jobs | Patient has odd job income (Income Q7) | Self-attestation — prepopulated from demographics + income |
| Self-Employment Income | Patient is self-employed (Income Q4) | Income verification — prepopulated from demographics + income |
| Request for Transcript of Tax Return (4506-T) | Always available, added if needed | IRS form — prepopulated from demographics |
| Employee Verification Form | Patient is employed (Income Q4) | Printed blank for employer to complete after interview |

### Admin UI — Template Management Page
New tab on kiosk admin page (`/portal/admin/urban-ministries/kiosk` -> "Form Templates" tab):

- **Template list** — table showing all templates with: name, category (required/optional), page count, last updated, status (active/inactive)
- **Upload template** — upload a blank PDF, give it a name, set category (required/optional), set trigger condition for optional templates
- **Field mapping editor** — for each template, define which PDF form fields map to which kiosk interview data fields:
  - Left column: PDF field name (extracted from uploaded PDF or manually entered)
  - Right column: dropdown of available patient data fields (e.g. `demographics.firstName`, `demographics.lastName`, `incomeInfo.employmentStatus`)
  - Special mappings: `{{lastName}}, {{firstName}}` format for UNC name field, `{{fullAddress}}` for combined address
- **Preview** — render a preview with sample data to verify field mapping
- **Toggle active/inactive** — disable a template without deleting it
- **Version history** — when a new PDF is uploaded for an existing template, keep the old version archived

### Data Model

```typescript
// New collection: kioskFormTemplates
interface KioskFormTemplateDoc {
  id: string;
  name: string;
  description: string;
  category: "required" | "optional";
  triggerCondition?: string; // e.g. "incomeInfo.employmentStatus === 'self_employed'"
  pageCount: number;
  // PDF storage
  pdfStorageUrl: string; // Firebase Storage URL for blank template
  pdfFileName: string;
  // Field mappings
  fieldMappings: {
    pdfFieldName: string;
    dataPath: string; // dot-notation path into KioskSpaApplicationDoc
    format?: string; // e.g. "lastFirst" for "Garcia, Maria" or "fullAddress"
  }[];
  // Status
  status: "active" | "inactive";
  version: number;
  // Timestamps
  createdAt: Timestamp;
  updatedAt: Timestamp;
  createdBy: string;
}
```

### Seed Templates (pre-staged from `docs/UM_forms/`)
All 15 template PDFs are already in the repo. On first admin page load (or via a "Seed Templates" button), these are registered into Firestore as the default template set:

**Always Required (5 templates):**
| Template Name | Source PDF | Prepopulation |
|--------------|-----------|---------------|
| Medication Authorization Form | `Medication Authorization Form - page 21.pdf` | Demographics + income, requires patient signature + witness |
| UNC Application Page 1 | `UNC form page 1 - page 11.pdf` | Name as "Lastname, Firstname", address from demographics |
| UNC Application Page 2 | `UNC form page 2 - page 12.pdf` | Continued from page 1 data |
| UNC Application Page 3 | `UNC form page 3 - page 13.pdf` | Signature only |
| RightCare Member Agreement | `Right Care Member Agreement - page 16.pdf` | Demographics, paragraph-by-paragraph acknowledgment + signature |

**Conditionally Optional (10 templates):**
| Template Name | Source PDF | Trigger Condition | Prepopulation |
|--------------|-----------|-------------------|---------------|
| PA Enrollment Form | `PA enrollment form - page 9.pdf` | Always available | Demographics |
| Medi Screening | `Medi Screening - page 10.pdf` | Always available | Demographics + medical |
| Check List per Interview | `Check List per interview - page 14.pdf` | Staff use | Staff-completed checklist |
| Staff Application Determination | `Staff Application Determination - page 15.pdf` | Staff use | Staff-completed |
| Certification of Support | `Certification of Support - page 17.pdf` | Receives family/friend support | Supporter info from Housing Q6-Q7 |
| Self-Attestation of No Income | `Self Attsestion of No Income - page 18.pdf` | No reported income | Demographics |
| Self-Attestation of Odd Jobs | `Selt Attestation of Odd Jobs - page 19.pdf` | Has odd job income | Demographics + income description |
| Self-Attestation of Self-Employment | `Self Attestation of self employement- page 20.pdf` | Self-employed | Demographics + income |
| 4506-T Tax Transcript Request | `2025 2506t form - page 22.pdf` | Always available | Demographics (IRS form) |
| Employee Verification Form | `Employee Verification Form - page 23.pdf` | Currently employed | Printed blank for employer |

### Seed Loading Logic
- Templates stored in `public/templates/kiosk/` (copied from `docs/UM_forms/` at build time or manually)
- Admin page has a "Load Default Templates" button that registers all seed templates into `kioskFormTemplates` collection
- Each seed template gets default field mappings pre-configured based on the known PDF structure
- Admins can then edit mappings, upload replacement PDFs, or add new custom templates

### New Files for Template Management
| File | Purpose |
|------|---------|
| `app/(portal)/portal/admin/urban-ministries/kiosk/templates/page.tsx` | Form template CRUD admin page with seed loader |
| `app/api/kiosk/form-templates/route.ts` | GET (list) + POST (create) templates |
| `app/api/kiosk/form-templates/[id]/route.ts` | GET/PATCH/DELETE individual template |
| `app/api/kiosk/generate-forms/route.ts` | POST — given a patient/application ID, generates all populated PDFs |
| `lib/kiosk-pdf-generator.ts` | Utility: loads template PDF, fills fields using jsPDF, returns populated PDF |
| `lib/kiosk-seed-templates.ts` | Seed template definitions — names, source paths, categories, default field mappings |

### Prepopulation Flow
1. Patient completes kiosk interview -> `KioskSpaApplicationDoc` saved
2. Staff reviews application in admin -> clicks "Generate Forms"
3. System fetches all **required** templates + applicable **optional** templates (based on trigger conditions)
4. For each template: load blank PDF from Storage -> fill mapped fields from application data -> produce filled PDF
5. Filled PDFs available for: download, print, or fax
6. Patient signature (captured during interview) is embedded where required

---

## Batch 2 Remaining (deferred — pages 9-23 detail work)
- Detailed page-by-page field mapping for each specific template
- Staff-completed sections (page 15)
- Family member signature flow (page 17)
- Page 16 paragraph-by-paragraph acknowledgment + signature
- Print/fax workflow integration
