# InteropPass — Interoperability Achievement Rate Season Pass Progress System

Transforms the National Medical Health Information Interoperability Standardization Maturity Evaluation indicators into a "Season Pass Progress Bar + Level Unlock" format. The Information Department inputs current completion status for each indicator; the system automatically calculates level achievement rates, dimension scores, and gap analysis, outputting an "Unmet Items Checklist + Recommended Actions." Supports lightweight embedding (WeCom / Hospital Portal Cards).

## Core Features

- **Indicator Library Management**: Built-in 2025 version of the Interoperability Evaluation indicator items, with CSV import support
- **Rule Calculation Engine**: Calculates level achievement rates based on the "Medical Health Information Interoperability Standardization Maturity Evaluation Plan"
- **Season Pass Visualization**: Gamified progress bar + level unlock animations
- **Gap Analysis**: Unmet items checklist + recommended actions
- **Multi-Role Views**: Information Department / Medical Affairs / Department Director
- **Lightweight Embedding**: WeCom / Hospital Portal Cards

## Tech Stack

- **Backend**: Node.js + Express + TypeScript
- **Frontend**: React 18 + TypeScript
- **Data Storage**: JSON files (no database dependency)
- **Visualization**: Recharts

## Quick Start

### Install Dependencies

```bash
npm install
```

### Start Development Server

```bash
npm run dev
```

### Build Production Version

```bash
npm run build
npm start
```

## Project Structure

```
interop-pass/
├── data/                    # Data storage directory
│   ├── indicators.json       # Indicator data
│   └── history.jsonl         # Historical records
├── templates/                # Report templates
├── src/
│   ├── server/               # Express API service
│   │   ├── routes/           # API routes
│   │   ├── controllers/      # Controllers
│   │   ├── middleware/        # Middleware
│   │   └── storage.ts        # JSON storage abstraction
│   ├── client/               # React frontend
│   │   ├── components/       # UI components
│   │   ├── pages/            # Pages
│   │   └── styles/           # Styles
│   ├── engine/               # Rule engine
│   │   ├── calculator.ts     # Level calculation
│   │   ├── season.ts         # Season pass state machine
│   │   └── history.ts        # Historical tracking
│   └── shared/               # Shared types
│       └── types.ts
├── .gitignore
├── package.json
└── tsconfig.json
```

## CLI Usage

```bash
# List all indicators
npx interop-cli indicators list

# Update indicator score
npx interop-cli indicators update <id> <score>

# Import CSV
npx interop-cli indicators import <csv-path>

# View season pass status
npx interop-cli season-state

# View gap analysis
npx interop-cli gaps

# View historical trends
npx interop-cli history <days>

# Generate report
npx interop-cli report
```

## API Endpoints

| Method | Path | Description |
|------|------|-------------|
| GET | /api/indicators | Get all indicators |
| POST | /api/indicators/import | Import CSV |
| PUT | /api/indicators/:id | Update indicator score |
| GET | /api/season-state | Get season pass status |
| GET | /api/gaps | Get gap analysis |
| GET | /api/history | Get historical trends |
| POST | /api/season-state/record | Record current status |
| GET | /api/report | Generate report |
| GET | /api/export | Export embedded cards |

## Dimension Description

The system evaluates across five dimensions:

1. **Infrastructure Construction**: Network, servers, storage, and other infrastructure
2. **Data Resource Standardization**: Data format, encoding, terminology standardization
3. **Application Effectiveness**: Actual business application effects of the system
4. **Internet + Healthcare**: Internet hospitals, telemedicine, etc.
5. **Management Assurance**: Information security, privacy protection, etc.

## Level System

| Level | Requirements |
|------|------|
| Level 4A | Total score ≥ 90, each dimension ≥ 80 |
| Level 4B | Total score ≥ 80, each dimension ≥ 70 |
| Level 3A | Total score ≥ 75, each dimension ≥ 65 |
| Level 3B | Total score ≥ 65, each dimension ≥ 55 |
| Level 2 | Total score ≥ 55, each dimension ≥ 45 |
| Level 1 | Total score ≥ 40 |

---

## Support the Author

If you find this project helpful, feel free to buy me a coffee! ☕

![Buy Me a Coffee](buymeacoffee.png)

**Buy me a coffee (crypto)**

| Chain | Address |
|-------|---------|
| BTC | `bc1qc0f5tv577z7yt59tw8sqaq3tey98xehy32frzd` |
| ETH / USDT | `0x3b7b6c47491e4778157f0756102f134d05070704` |
| SOL | `6Xuk373zc6x6XWcAAuqvbWW92zabJdCmN3CSwpsVM6sd` |
