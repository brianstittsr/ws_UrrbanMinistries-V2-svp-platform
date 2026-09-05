---
title: "Product Brief: Urban Ministries Automation Platform"
status: "draft"
created: "2026-05-08"
updated: "2026-05-08"
inputs: ["Urban-Ministries-V2-Audio_05_01_2026_11_01_27.txt", "whiteboard analysis", "brainstorming session - Indigenous Wisdom", "Urban Ministries website research"]
---

# Product Brief: Urban Ministries Automation Platform

## Executive Summary

The Urban Ministries Automation Platform is a control center solution that transforms how the Open Door Clinic serves Wake County's uninsured population. Facing a 70% staff reduction in registration (from 6 to 1), the clinic cannot maintain manual paperwork processes, phone-based patient communication, and Excel-driven reporting while serving 917 patients—90% of whom don't speak English and many cannot read or write. This platform automates intake through multi-modal kiosks (English, Spanish, pictures, voice), implements closed-loop referral tracking, and streamlines client communications—reducing administrative burden while improving patient experience. Built on the existing SVP-Platform foundation with migrated components from the open-door-clinic project, this solution is designed as a replicable model that other non-profits providing community resources can adopt.

## The Problem

Urban Ministries' Open Door Clinic is in crisis mode. The medical director is transitioning to volunteer status, grant funding has been lost, and the board is demanding sustainable models. The registration department has collapsed from 6 staff to 1, yet the patient population remains at 917 (targeting 500). The clinic's processes are entirely person-dependent: staff make phone calls to patients, volunteers scan documents, eligibility renewal reminders aren't sent, and referral processing is bottlenecked—some referrals simply aren't being processed.

The patient population presents unique challenges: 90% are non-English speakers, many have elementary-level literacy, and the average age is 50+. Current intake requires paperwork that these patients cannot complete independently. The clinic uses Athena EMR for records but relies on manual Excel manipulation for reporting to the Office of Rural Health, Association of Free Clinics, and grant providers. Every report requires extracting data from Athena, filtering in Excel, manually deduplicating, and re-entering into external portals—a process that's neither fast nor scalable.

The cost of status quo: Patients fall through cracks, referrals go untracked, staff burnout accelerates, and the clinic cannot demonstrate impact to secure future funding. The "meet people where they are" principle is impossible when the system requires patients to meet the clinic where it is.

## The Solution

The Urban Ministries Automation Platform serves as a central control center that orchestrates healthcare and food resource access through three core workflows:

**Kiosk Intake:** A touchscreen kiosk in the clinic lobby supports English, Spanish, picture-based navigation, and voice input/output. Patients complete intake independently or with volunteer guidance, eliminating staff-dependent phone calls and document scanning. The system captures structured data while honoring oral traditions—patients tell their health journey narrative, and the system transcribes and extracts required information.

**Closed-Loop Referral Tracking:** When providers refer patients to external services (dental, physical therapy, behavioral health), the system tracks the referral from initiation to completion. Automated follow-up alerts ensure no patient falls through cracks. Relationship stewards receive notifications when human intervention is needed, combining digital efficiency with the indigenous wisdom emphasis on human connection.

**Client Communications Workflow:** Automated renewal reminders, appointment confirmations, and health education messages reach patients in their preferred language and format (text, voice, visual). The system integrates with existing tools—Athena EMR, Doximity for HIPAA-compliant messaging, Office 365 for document generation—eliminating manual data entry and ensuring consistent communication.

## What Makes This Different

**Cultural Intelligence:** Unlike generic healthcare automation tools, this platform is built on indigenous wisdom principles: community-designed (not top-down), relationship-first (technology serves connection, doesn't replace it), and holistic (well-being indicators beyond medical metrics). The "meet people where they are" principle drives every design decision—language, literacy, cultural context are features, not afterthoughts.

**Replicable Model:** This isn't a custom solution for one clinic—it's designed as a template other non-profits can adopt. The 63 free clinics across North Carolina face similar challenges. By building on SVP-Platform with configurable workflows, the solution scales to community resource providers beyond healthcare.

**Integration Over Replacement:** Rather than replacing existing systems (Athena, Doximity, Office 365), the platform integrates with them through APIs and headless browser automation. This respects the clinic's current investments while eliminating manual friction points.

**Migrated Wisdom:** By migrating components from the existing open-door-clinic project, the solution captures requirements and insights from previous iterations—avoiding reinvention and honoring past work.

## Who This Serves

**Primary Users: Patients** (917 current, targeting 500)
- 90% non-English speakers, many with low literacy
- Age 50+ majority, uninsured adults at or below 250% federal poverty level
- Need: Accessible intake, clear communication, respectful treatment that honors their capabilities

**Secondary Users: Clinic Staff** (registration reduced from 6 to 1)
- Need: Automated workflows, reduced manual data entry, efficient reporting
- Success: Spend time on complex cases, not routine paperwork

**Volunteers & Interns**
- Need: Clear guidance, training support, meaningful work
- Success: Focus on patient support, not administrative tasks

**Clinic Directors & Board**
- Need: Data for strategic planning, grant reporting, impact demonstration
- Success: Real-time dashboards, automated reports, clear metrics

**Future Users: Other Non-Profits**
- Community resource providers (food banks, shelters, social services)
- Need: Configurable automation platform adapted to their context
- Success: Reduced administrative burden, improved client experience

## Success Criteria

**6-Month Milestones:**
- 50% reduction in manual paperwork processing time
- 90% referral completion rate (vs current unknown baseline)
- 30% increase in patient satisfaction with intake process
- Zero missed renewal reminders
- Automated reporting to all external portals (Office of Rural Health, Association of Free Clinics, grant providers)

**Demonstration Readiness (1-hour target):**
- Kiosk intake functional with English/Spanish/picture modes
- Referral tracking workflow end-to-end
- Client communications automated (renewal reminders, appointment confirmations)
- Urban Ministries branding deployed (V+ branding removed)
- Integration with Athena EMR demonstrated

**Long-Term Vision:**
- 3+ non-profits adopt the platform within 12 months
- Platform becomes standard model for North Carolina's 63 free clinics
- Data insights inform policy and funding decisions at state level

## Scope

**In Scope (MVP for 1-hour demo):**
- Kiosk intake with multi-modal input (English, Spanish, pictures, voice)
- Closed-loop referral tracking with automated follow-up
- Client communications workflow (renewal reminders, appointment confirmations)
- Migration of open-door-clinic basic form components to SVP-Platform
- Enhanced care form structure with workflow decision logic
- Urban Ministries branding (logo, colors, "Compassion. Dignity. Care." messaging)
- Backend section for Urban Ministries workflow management
- Integration with Athena EMR (read-only for demo)

**Out of Scope (MVP):**
- Full Athena EMR write integration
- Doximity integration
- Office 365 document generation
- Enhanced form complete implementation (structure only for demo)
- Volunteer management workflows
- Food pantry workflows
- Shelter workflows
- Multi-tenant architecture for other non-profits
- Advanced analytics dashboards

**Future Phases:**
- Full enhanced care form with all decision logic
- Volunteer and intern management
- Food pantry and shelter workflows
- Multi-tenant deployment for other organizations
- Advanced analytics and predictive insights
- Mobile app for patients

## Vision

The Urban Ministries Automation Platform becomes the standard operating system for community resource providers across North Carolina. Within 2-3 years, the platform serves 20+ non-profits—free clinics, food banks, shelters, social service organizations—each configured to their specific context but sharing core automation principles: meet people where they are, honor cultural wisdom, combine technology with human connection.

The platform generates unprecedented data on community needs—real-time insights into hunger, health insecurity, housing instability—that inform policy decisions and funding allocations. Legislators see dots on maps representing actual people asking for help, not abstract statistics. Non-profits demonstrate impact with automated reports, not manual Excel manipulations.

Most importantly, patients experience dignity and respect. A Spanish-speaking grandmother with low literacy walks into a clinic, touches a screen in her language, tells her story, and receives care—without shame, without barriers, without needing a translator. The technology disappears; the human connection remains.

This is what "renewing lives, restoring hope" looks like in the digital age.
