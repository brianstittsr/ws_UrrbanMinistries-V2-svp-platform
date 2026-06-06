# Urban Ministries Automation Platform

A modern **Next.js 14+** application serving as a **healthcare and food resource control center** for Urban Ministries of Wake County.

## Overview

Urban Ministries Automation Platform helps the Open Door Clinic serve uninsured adults by automating intake, referral tracking, and client communications—reducing administrative burden while improving patient experience.

This platform unifies:
- **Kiosk Intake** - Multi-modal patient intake (English, Spanish, pictures, voice)
- **Referral Tracking** - Closed-loop referral management with automated follow-up
- **Client Communications** - Automated renewal reminders and appointment confirmations
- **Workflow Management** - Admin dashboard for managing care workflows

## Tech Stack

- **Framework:** Next.js 14+ (App Router)
- **UI Components:** shadcn/ui
- **Styling:** Tailwind CSS
- **Icons:** Lucide React
- **State Management:** Zustand
- **Data Fetching:** TanStack React Query
- **Database:** Firebase Firestore
- **Authentication:** Firebase Auth + NextAuth.js
- **Storage:** Firebase Storage

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn

### Installation

```bash
# Install dependencies
npm install

# Copy environment variables
cp .env.example .env.local

# Run development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the application.

## Project Structure

```
urban-ministries-platform/
├── app/
│   ├── (marketing)/          # Public marketing pages
│   │   ├── page.tsx          # Homepage
│   │   ├── about/
│   │   ├── contact/
│   │   └── ...
│   ├── (portal)/             # Authenticated portal
│   │   └── portal/
│   │       ├── command-center/
│   │       ├── patients/
│   │       ├── referrals/
│   │       ├── communications/
│   │       ├── documents/
│   │       ├── kiosk-admin/
│   │       └── urban-ministries/
│   ├── kiosk-interview/      # Kiosk patient intake
│   ├── kiosk-intake/         # Legacy intake redirect
│   ├── api/                  # API routes
│   │   └── kiosk/            # Kiosk API endpoints
│   ├── layout.tsx
│   └── globals.css
├── components/
│   ├── ui/                   # shadcn/ui components
│   ├── marketing/            # Marketing page components
│   ├── portal/               # Portal components
│   ├── kiosk/                # Kiosk-specific components
│   └── shared/               # Shared components
├── lib/                      # Utilities
│   ├── kiosk-interview-questions.ts
│   ├── date-utils.ts
│   └── ...
├── hooks/                    # Custom React hooks
│   ├── use-kiosk-persistence.ts
│   ├── use-speech-recognition.ts
│   └── ...
├── types/                    # TypeScript types
│   └── kiosk-interview.ts
└── public/                   # Static assets
```

## Key Features

### Kiosk Intake
- **Multi-Modal Input** - English, Spanish, picture-based navigation, voice input/output
- **Auto-Save** - Draft saving for incomplete applications
- **Document Upload** - Secure file handling with drag-and-drop
- **Validation** - Real-time eligibility checks and form validation

### Referral Tracking
- **Closed-Loop Management** - Track referrals from initiation to completion
- **Automated Follow-up** - Alerts when human intervention needed
- **Status Dashboard** - Real-time referral status tracking
- **Provider Integration** - Integration with external healthcare providers

### Client Communications
- **Automated Reminders** - Renewal reminders and appointment confirmations
- **Template System** - Reusable message templates
- **Multi-Channel** - Email, SMS, and in-app notifications
- **Personalization** - Dynamic content based on patient data

## Environment Variables

Create a `.env.local` file with:

```env
# Firebase
NEXT_PUBLIC_FIREBASE_API_KEY="..."
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN="..."
NEXT_PUBLIC_FIREBASE_PROJECT_ID="..."
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET="..."
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID="..."
NEXT_PUBLIC_FIREBASE_APP_ID="..."

# Authentication
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-secret-key"

# AI Services
OPENAI_API_KEY="sk-..."

# Accessibility (UserWay)
NEXT_PUBLIC_USERWAY_ACCOUNT_ID="your-userway-account-id"
```

## Development

```bash
# Run development server
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Run linting
npm run lint
```

## Deployment

Deploy to Vercel:

```bash
npx vercel
```

Or use the Vercel Dashboard for automatic deployments from GitHub.

## Roadmap

### Phase 1 (Current)
- [x] Marketing website
- [x] Portal layout and navigation
- [x] Command Center dashboard
- [x] Kiosk interview system with multi-modal input
- [x] Referral tracking system
- [x] Patient intake automation

### Phase 2 (Next)
- [ ] Authentication with NextAuth.js
- [ ] Database integration with Firestore
- [ ] Electronic health record (EHR) integration
- [ ] Automated eligibility verification

### Phase 3 (Future)
- [ ] AI-powered care recommendations
- [ ] Resource matching engine
- [ ] Community partner integration
- [ ] Advanced analytics and reporting

## License

Proprietary - Urban Ministries of Wake County

## Contact

- Website: [urbanmin.org](https://www.urbanmin.org/)
- Email: info@urbanmin.org
