# LiU Biomed Tools

A collection of free, browser-based laboratory tools built by biomedical students at Linköping University. No signups, no paywalls - just open your browser and start calculating.

## Overview

LiU Biomed Tools exists to take some of the computational weight off biology students and researchers, so they can spend more time doing the part they actually care about - the biology.

### Available Tools

- **Serial Dilution Calculator** - Calculate serial dilution protocols with support for custom parameters
- **Multi-Step Dilution Calculator** - Plan complex multi-step dilution workflows
- **Solution Mixtures Calculator** - Calculate concentrations and volumes when mixing solutions
- **Plate Planner** - Visual microplate layout planning (24, 96, and 384-well plates) with export options
- **Standard Curve Fitter** - Fit standard curves and interpolate unknown concentrations
- **Cell Viability Calculator** - Automated cell viability analysis
- **qPCR Normalization** - Normalize qPCR data with delta-Ct calculations
- **Protocol Timer** - Sequential timer for laboratory protocols
- **Mix Dilution Calculator** - Calculate dilutions for mixing compounds

### Fun Features

- **Tarot** - Take a break and draw a card
- **Lucky Wheel** - Spin for a random amino acid

## Tech Stack

- **Frontend**: React 18 + TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS + shadcn/ui components
- **Routing**: React Router DOM
- **State Management**: TanStack React Query
- **Charts**: Recharts
- **Export**: xlsx-js-style, jsPDF, html2canvas
- **Deployment**: Cloudflare Pages

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- Git

### Installation

```bash
# Clone the repository
git clone https://github.com/veridiannord/liubiomedtools.git

# Navigate to the project directory
cd liubiomedtools

# Install dependencies
npm install

# Start the development server
npm run dev
```

The app will be available at `http://localhost:5173`

### Build for Production

```bash
npm run build
```

### Preview Production Build

```bash
npm run preview
```

## Project Structure

```
liubiomedtools/
├── public/               # Static assets (images, fonts)
├── functions/            # Cloudflare Pages Functions (serverless)
│   └── api/
│       └── feedback.ts   # Feedback form handler
├── src/
│   ├── components/       # React components
│   │   ├── ui/          # shadcn/ui base components
│   │   ├── plate-planner/ # Plate planner module
│   │   ├── qpcr/        # qPCR normalization module
│   │   └── ...          # Other components
│   ├── pages/           # Page components (routes)
│   ├── hooks/           # Custom React hooks
│   ├── lib/             # Utility functions
│   ├── StandardCurve/   # Standard curve fitting module
│   ├── CellViability/   # Cell viability analysis module
│   └── data/            # Static data (amino acids, codon tables)
├── index.html
├── tailwind.config.ts
├── vite.config.ts
└── package.json
```

## Environment Variables

For the feedback form to work in production, configure these environment variables in Cloudflare Pages:

| Variable | Description |
|----------|-------------|
| `FEEDBACK_EMAIL` | Email address to receive feedback (e.g., `your-email@example.com`) |
| `RESEND_API_KEY` | API key from [Resend](https://resend.com) for sending emails |

### Setting Up Resend

1. Create a free account at [resend.com](https://resend.com)
2. Add and verify your domain (or use their test domain for development)
3. Generate an API key
4. Add the API key to Cloudflare Pages environment variables

## Deployment

This project is configured for deployment on Cloudflare Pages:

1. Connect your GitHub repository to Cloudflare Pages
2. Set build command: `npm run build`
3. Set build output directory: `dist`
4. Add environment variables for the feedback system
5. Deploy

The site will automatically deploy on every push to the main branch.

## Contributing

Contributions are welcome! Please feel free to submit issues or pull requests.

### Development Guidelines

- Follow the existing code style and patterns
- Use TypeScript for type safety
- Keep components focused and reusable
- Test responsive layouts on mobile devices
- Ensure accessibility where possible

## License

This project is open source and available for educational and non-commercial use.

## About

Built with care by biomedical students at Linköping University, Sweden. We built these tools because we wished they existed when we started in the lab.

**Philosophy**: "Just want my dilutions calculated so I can get back to the experiment."

---

Made with biology (and a bit of code) in Sweden
