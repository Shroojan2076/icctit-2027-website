# ICCTIT 2027 — International Conference on Consumer Technologies and Innovation Transfer
### Hosted by Vishwakarma Institute of Technology (VIT), Pune
### Hosted by Vishwakarma Institute of Technology, Pune

**Dates**: 29–31 July 2027 | **Venue**: VIT Pune (Bibwewadi Campus)

---

## 1. Project Overview & Architectural Highlights

This repository contains the full-stack web application for the **International Conference on Consumer Technologies and Innovation Transfer (ICCTIT 2027)**. The project features an editorial academic conference UI/UX built around the ICCTIT 2027 conference, paired with a custom **100% Pure Vanilla CSS Design System** (Zero Tailwind CSS, Zero CSS Frameworks).

### Key Architectural Pillars:
1. **Zero Tailwind & Pure Vanilla CSS Design System**: Built with modern CSS Custom Properties (`client/src/styles/tokens.css`), fluid `clamp()` typography, intrinsic responsive CSS Grid / Flexbox layouts, and modular BEM stylesheets.
2. **Authoritative IEEE Academic UI/UX**:
   - Institutional Top Utility Strip (`.topbar`) with conference identifiers.
   - Multi-logo Institutional Branding Banner (`.brand-header`) with BRACT, VIT Pune, NAAC A++, logos for the host institute.
   - Sticky Dropdown Navigation (`.navbar`) with mobile slide-over drawer and backdrop blur.
   - Live 4-box dynamic Hero Countdown widget ticking to `2027-07-29T09:00:00+05:30`.
   - Conference overview, theme, dates, and five research tracks.
   - Data-driven research track cards populated from the database, with an initial fallback catalogue for standalone mode.
3. **ICCTIT 2027 Feature Integration**:
   - **Online Registration**: Registration fee categories: ₹5,500 / ₹6,000 / ₹6,500 / ₹7,000 / ₹9,000. Razorpay checkout is available only when valid gateway credentials are configured; successful payments are verified against the gateway and receive a PDF payment receipt (not a GST tax invoice).
   - **Full 14-Section IEEE Registration Policy Suite**: No-Show Policy, Substitute Presenter rules, Membership/Student reclassification, Visa Support Letters, and Participant Declarations.
   - **Automated Camera-Ready .zip Pre-Flight Validator (`/camera-ready-submission`)**: Validates camera-ready ZIP package structure; detailed naming and manuscript requirements are pending official instructions.
   - **Accommodation & Travel Guide (`/accommodation`)**: Hotel cards and Pune attraction cards with road distance badges from the VIT Pune Bibwewadi campus and CC photo attributions.
   - **In-App Proposal Portals**: Interactive submission modals for Pre-Conference Tutorials and Special Sessions with automated PDF uploads.
   - **Author & Admin Consoles**: Look up registration and submission status, download confirmed payment receipts, and review committee proposals. Visa support letters require organizing-committee verification and are currently handled manually.

---

## 2. Tech Stack

- **Frontend**: React 18, TypeScript, Vite, TanStack React Query, React Router v6, Lucide React icons.
- **Styling**: 100% Pure Vanilla CSS with CSS Custom Properties and BEM structure (Zero CSS Frameworks).
- **Backend**: Node.js, Express.js, TypeScript, Multer, `adm-zip`, `pdf-lib`, Zod validation, JWT authentication.
- **Database**: PostgreSQL with Prisma ORM. Public conference content has limited fallback data for local development; registration, payments, proposals, inquiries, and submissions require durable database storage.
- **DevOps**: Docker, Docker Compose, Nginx.

---

## 3. Directory Structure

```text
├── .gitattributes          # Line ending normalization
├── .gitignore              # Multi-tier ignore rules
├── docker-compose.yml      # Multi-container orchestration (App + Postgres)
├── package.json            # Root workspace scripts
├── LICENSE                 # MIT License
├── README.md               # Documentation
│
├── client/                 # React 18 + Vite Frontend
│   ├── .gitignore
│   ├── src/
│   │   ├── api/            # API client with fallback store
│   │   ├── components/     # Pure CSS UI Components (Navbar, Topbar, Modals, Uploader)
│   │   ├── data/           # High-fidelity fallback conference datasets
│   │   ├── pages/          # All conference page views
│   │   ├── styles/         # Pure Vanilla CSS Design System
│   │   │   ├── tokens.css  # CSS Custom Properties (colors, spacing, typography)
│   │   │   ├── reset.css   # Modern baseline reset & focus rings
│   │   │   ├── layout.css  # Containers and responsive grids
│   │   │   └── components/ # BEM modular stylesheets (hero, navbar, cards, tables, forms...)
│   │   └── types/          # TypeScript interfaces
│   └── vite.config.ts
│
└── server/                 # Express + TypeScript Backend
    ├── .env.example        # Environment variable template
    ├── .gitignore
    ├── prisma/             # Prisma schema and seed scripts
    ├── uploads/            # Runtime storage (.gitkeep preserved)
    │   ├── proposals/
    │   └── submissions/
    └── src/
        ├── config/         # Environment, DB, and seed constants
        ├── controllers/    # Registration, Submission, Public & Admin controllers
        ├── middlewares/    # File upload and auth middlewares
        ├── routes/         # Express REST API routes
        └── services/       # Pricing, Tax Calculator & Zip Validator services
```

---

## 4. Quick Start & Local Execution

### Prerequisites
- Node.js 18+ (tested on v20 / v22)
- npm 9+
- *(Optional)* Docker & Docker Compose (for containerized PostgreSQL)

### 1. Clone & Install Dependencies
```bash
# Clone the repository
git clone -b agent https://github.com/Shroojan2076/icctit-2027-website.git
cd icctit-2027-website

# Install root dependencies
npm install

# Install client and server packages
npm --prefix client install
npm --prefix server install
```

### 2. Configure Environment Variables

Copy `server/.env.example` to `server/.env` and replace every placeholder with your own local values. Never commit `server/.env`.

Generate a strong JWT secret:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Set a unique administrator email and password (at least 12 characters). Start PostgreSQL, then run `npm run prisma:sync` from the repository root to synchronize the Prisma schema. Run `npm run prisma:seed` from the repository root to create the administrator account with a bcrypt-hashed password. The configured seed password is synchronized to that account whenever the seed script is run.

Admin login requires PostgreSQL to be connected; there is no environment-variable or in-memory fallback login.

> **Standalone mode:** The public site may use its in-memory fallback for selected content, but administrator authentication requires the database.

### 3. Run Locally
Run both client and server concurrently:
```bash
npm run dev
```

- **Frontend Client**: [http://localhost:5173](http://localhost:5173)
- **Backend API Server**: [http://localhost:5000/api](http://localhost:5000/api)

---

## 5. Docker Deployment

Create a root-level `.env` file (next to `docker-compose.yml`) with `POSTGRES_PASSWORD`, `JWT_SECRET`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD`. Use unique secrets and do not commit this file. You may also set `CORS_ORIGIN`, `RAZORPAY_KEY_ID`, and `RAZORPAY_KEY_SECRET`.

Then start the stack:

```bash
docker-compose up --build
```

The backend container synchronizes the Prisma schema and runs the idempotent seed before starting the API. Keep the PostgreSQL and uploads Docker volumes persistent.

## 6. Initial Research Track Catalogue

The five tracks below are the initial catalogue supplied for a fresh or standalone installation. The PostgreSQL database is the source of truth at runtime: administrators can add, edit, reorder, or remove tracks and topics without a fixed track-count limit. Deployments must not overwrite the database catalogue with seed data.

Initial fallback tracks:
- **Track 01**: Artificial Intelligence, Generative AI and Agentic Technologies
- **Track 02**: Smart Consumer Electronics, IoT and Connected Technologies
- **Track 03**: Immersive Technologies, Human-Computer Interaction and Extended Reality
- **Track 04**: Sustainable Engineering and Smart Manufacturing
- **Track 05**: Emerging Consumer Technologies, Cybersecurity and Technology Commercialization

---

## 7. Submission & Review System

- **Microsoft CMT Submission**: To be announced
- **Camera-Ready Validation**: Automated package validator checking package structure; page, formatting, and similarity rules are to be announced.

---

## 8. License

This project is licensed under the MIT License — see the [LICENSE](LICENSE) file for details.
