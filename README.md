# 📄 Extractly

> **AI-Powered Invoice & Receipt Processing Workspace**  
> Automated document data extraction, custom validation rules, human-in-the-loop review queue, and financial analytics.

---

## 🌟 Overview

**Extractly** is an intelligent document processing workspace designed to automate data extraction from invoices, receipts, and financial documents. Powered by **Google Gemini AI**, Extractly streamlines document ingestion, parses key fields with high precision, flags anomalies through validation rules, and provides a seamless human review queue alongside actionable analytics.

---

## ✨ Key Features

- 🤖 **AI-Powered Extraction**: Leveraging `@google/genai` to automatically extract line items, vendor details, tax amounts, totals, and due dates from uploaded invoices and receipts.
- 🔍 **Human Review Queue**: Dedicated workflow for validating, editing, and approving documents with low confidence scores or flagged rule violations.
- ⚡ **Automated Validation Rules**: Customizable rule engine to verify totals, match PO numbers, detect duplicate invoices, and check vendor compliance.
- 📊 **Analytics & Reporting**: Interactive charts powered by Recharts for spending trends, vendor distribution, processing throughput, and error rates.
- 🏢 **Vendor & Document Management**: Centralized repository to track documents by status, vendor, date range, and export extracted data.
- 🎨 **Modern & Responsive UI**: Clean interface built with Next.js 15 App Router, Tailwind CSS, Framer Motion animations, and Lucide icons.

---

## 🛠️ Tech Stack

- **Framework**: [Next.js 15](https://nextjs.org/) (App Router, React 19)
- **AI Integration**: [@google/genai](https://www.npmjs.com/package/@google/genai) (Gemini API)
- **Styling**: [Tailwind CSS v4](https://tailwindcss.com/), [Motion](https://motion.dev/)
- **State Management**: [Zustand](https://zustand-demo.pmnd.rs/)
- **Charts & Data Viz**: [Recharts](https://recharts.org/)
- **Icons**: [Lucide React](https://lucide.dev/)
- **Language**: TypeScript

---

## 📁 Project Structure

```text
extractly/
├── src/
│   ├── app/                # Next.js App Router pages (Dashboard, Documents, Review, Analytics, Vendors, Settings)
│   ├── components/         # UI Components (Common, Layout, Documents, Review)
│   ├── config/             # Application & AI configuration
│   ├── data/               # Mock data & initial states
│   ├── hooks/              # Custom React hooks
│   ├── lib/                # Repositories, mappers, API handlers, local storage
│   ├── services/           # Service layer (document processing, AI service)
│   ├── store/              # Zustand state stores
│   ├── types/              # TypeScript type definitions
│   └── views/              # Main view components
├── public/                 # Static assets
├── metadata.json           # Application metadata & capabilities configuration
└── package.json            # Project dependencies and scripts
```

---

## 🚀 Getting Started

### Prerequisites

Ensure you have Node.js 18+ installed on your machine.

- **Node.js**: `>= 18.0.0`
- **npm** / **yarn** / **pnpm** / **bun**

### 1. Installation

Clone the repository and install dependencies:

```bash
git clone https://github.com/your-username/extractly.git
cd extractly
npm install
```

### 2. Environment Variables

Create a `.env.local` file in the root directory and add your Google Gemini API key:

```env
GEMINI_API_KEY=your_gemini_api_key_here
```

### 3. Run Development Server

Start the local development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser to view the application.

---

## 📜 Available Scripts

In the project directory, you can run:

- `npm run dev` – Runs the app in development mode on port 3000.
- `npm run build` – Builds the production application bundle.
- `npm run start` – Starts the Next.js production server.
- `npm run lint` – Runs Next.js linter checks.

---

## 🤝 Contributing

Contributions are welcome! Feel free to open issues or submit pull requests to improve features, validation rules, or UI components.

---

## 📄 License

This project is licensed under the MIT License.
