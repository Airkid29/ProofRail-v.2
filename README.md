# ProofRail v.2 — AI-Powered Task Bounty Platform on Solana

A Web3 marketplace where sponsors post tasks, contributors submit proofs, and AI validates deliverables before SOL payments are automatically released.

## 🎯 Features

✅ **On-Chain Task Management** — Create tasks with SOL escrow deposits on Solana  
✅ **AI-Powered Verification** — Automated proof validation using Claude, GPT-4, Gemini, or DeepSeek  
✅ **Automatic Payouts** — Smart contract releases SOL rewards upon validation  
✅ **Reputation System** — Track contributor credibility and earnings  
✅ **Modern Web UI** — Next.js frontend with Tailwind CSS  
✅ **RESTful Backend API** — Express.js with SQLite persistence  

---

## 📦 Project Structure

```
.
├── programs/
│   ├── proofrail/               # Anchor smart contract (Solana)
│   │   └── src/
│   │       ├── lib.rs           # Program entry point & IDL
│   │       ├── state/task.rs    # Task account structure  
│   │       └── instructions/    # Program instructions
│   ├── frontend/                # Next.js React app
│   │   ├── pages/
│   │   │   ├── index.js         # Landing page
│   │   │   ├── tasks/
│   │   │   │   ├── index.js     # Task list
│   │   │   │   ├── [id].js      # Task detail
│   │   │   │   ├── create.js    # Create task form
│   │   │   │   └── submit.js    # Proof submission (NEW)
│   │   │   └── profile/[address].js
│   │   ├── src/
│   │   │   ├── components/Navbar.js
│   │   │   ├── hooks/useWallet.js
│   │   │   ├── styles/globals.css
│   │   │   ├── utils/solana.js
│   │   │   ├── utils/api.js
│   │   └── package.json
│   └── backend/                 # Express.js API server
│       ├── index.js             # App entry point
│       ├── db.js                # SQLite database setup
│       ├── routes/
│       │   ├── tasks.js
│       │   ├── reputation.js
│       │   └── verify.js        # AI proof verification (NEW)
│       ├── services/
│       │   ├── aiVerifier.js    # Multi-LLM AI validation
│       │   └── solanaService.js
│       └── package.json
└── README.md
```

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- Rust + Anchor CLI (for smart contract)
- Solana CLI tools
- Phantom wallet (for devnet)

### 1. Clone & Install Dependencies

```bash
cd /path/to/PROOFRAIL\ v.2

# Backend
cd programs/backend
npm install

# Frontend
cd ../frontend
npm install
```

### 2. Configure Environment Variables

#### Backend (`programs/backend/.env`)
```
PORT=4000
AI_PROVIDER=gemini
GEMINI_API_KEY=your_gemini_key
OPENAI_API_KEY=your_openai_key
ANTHROPIC_API_KEY=your_anthropic_key
DEEPSEEK_API_KEY=your_deepseek_key

SOLANA_RPC_URL=https://api.devnet.solana.com
PROGRAM_ID=REMPLACER_APRES_DEPLOY
DB_PATH=./proofrail.db
```

#### Frontend (`programs/frontend/.env.local`)
```
NEXT_PUBLIC_SOLANA_RPC=https://api.devnet.solana.com
NEXT_PUBLIC_SOLANA_NETWORK=devnet
NEXT_PUBLIC_PROGRAM_ID=REMPLACER_APRES_DEPLOY
```

### 3. Start Backend

```bash
cd programs/backend
npm run start
# 🚀 ProofRail API on http://localhost:4000
```

### 4. Start Frontend

```bash
cd programs/frontend
npm run dev
# ▲ Next.js 14.2.3
# - ready started server on 0.0.0.0:3000, url: http://localhost:3000
```

Visit **http://localhost:3000** — connect your Phantom wallet on devnet and start using the app!

---

## 🔄 Workflow

### For Sponsors (Task Creators)
1. Go to `/tasks/create` and post a bounty with:
   - Task title & description
   - Clear acceptance criteria
   - SOL reward amount (locked in escrow)
   - Deadline

2. Smart contract creates a **Task PDA** and transfers SOL into a **Vault PDA**

3. Wait for contributors to submit proofs

### For Contributors (Task Solvers)
1. Browse tasks at `/tasks`
2. Click on a task → `/tasks/submit`
3. Submit your work (text, code, file link, etc.)
4. **AI validates** your submission against criteria
5. Based on score:
   - **≥75** → ✅ **Validated** — SOL released immediately
   - **50-74** → ⚠️ **Revision needed** — Sponsor can provide feedback
   - **<50** → ❌ **Rejected** — Try again or ask for feedback

### Reputation
- Each successful task completion adds to your **Reputation Score**
- Higher scores boost visibility and attract premium tasks
- Total earnings are tracked on-chain

---

## 🤖 AI Verification (New!)

The backend endpoint `/api/verify` uses multi-provider LLM validation:

```bash
curl -X POST http://localhost:4000/api/verify \
  -H "Content-Type: application/json" \
  -d '{
    "taskTitle": "Translate API docs",
    "taskDesc": "Translate docs from EN to FR",
    "taskCriteria": "1. Complete\n2. Professional tone\n3. No errors",
    "submission": "Voici la traduction complète..."
  }'
```

**Response:**
```json
{
  "success": true,
  "score": 82,
  "decision": "validated",
  "explanation": "Le livrable est conforme et bien traduit.",
  "suggestions": "",
  "criteria_check": [
    { "criterion": "Complete", "met": true, "note": "... }
  ]
}
```

**Supported AI Providers:**
- 🔷 **Gemini** (default, fast & free tier available)
- 🟠 **OpenAI GPT-4** (most accurate)
- 🔵 **Anthropic Claude** (balanced)
- 🔬 **DeepSeek** (lightweight, cheap)

---

## 🔗 Smart Contract Deployment

### Build Program
```bash
cd programs/proofrail
anchor build
```

### Deploy to Devnet
```bash
anchor deploy --provider.cluster devnet
```

Update `PROGRAM_ID` in `.env` files with deployed address.

### Verify Deployment
```bash
solana program info PROGRAM_ID --url devnet
```

---

## 📝 API Endpoints

| Method | Endpoint | Purpose |
|--------|----------|---------|
| GET | `/health` | Server health check |
| POST | `/api/verify` | AI proof validation |
| GET | `/api/tasks` | List all tasks |
| POST | `/api/tasks` | Create task (via backend) |
| GET | `/api/reputation/:address` | Fetch reputation score |
| POST | `/api/tasks/:id/proof` | Submit proof |

---

## 🎨 UI/UX Highlights

- **Dark theme** with teal accents (Web3 vibes)
- **Responsive grid layouts** for tasks
- **Real-time AI score feedback** on proof submission
- **Wallet connection** via Phantom
- **Mobile-friendly** design

---

## 🔧 Development Commands

```bash
# Frontend
npm run dev       # Start dev server (port 3000)
npm run build     # Build for production
npm run start     # Serve production build

# Backend
npm run start     # Start server (port 4000)
npm run dev       # Start with nodemon (auto-reload)
npm run test:ai   # Test AI verification locally

# Smart Contract
anchor build      # Compile program
anchor deploy     # Deploy to connected cluster
anchor test       # Run integration tests
```

---

## 📊 Database Schema

SQLite tables used by backend:
- **tasks** — Task metadata (title, description, criteria, status)
- **submissions** — Proof submissions with AI verification results
- **reputation** — Contributor scores and earnings

---

## 🐛 Known Issues & TODOs

- [ ] Integrate real Solana RPC (currently mocked for demo)
- [ ] Add task filtering/search in frontend
- [ ] Implement on-chain reputation fetching
- [ ] Add file upload support for proofs
- [ ] Deadline-based auto-refund mechanism
- [ ] Dispute resolution system
- [ ] Multi-language support
- [ ] Analytics dashboard

---

## 🏆 Hackathon Submission

**Target:** Solana 2026 Hackathon — "Best App Overall"

**Key Differentiators:**
✨ **AI-powered micro-employment** — Proof validation at scale  
⚡ **Instant payouts** — No intermediary delays  
🏅 **On-chain reputation** — Transparent contributor scoring  
🔐 **Escrow security** — Sponsor funds locked until validation  

---

## 📄 License

MIT

---

## 👥 Team

Built during Solana Hackathon 2026

---

## 📞 Support

For issues or questions:
- Open an issue on GitHub (if available)
- Check the [`/programs`](./programs) directory for detailed code docs
- Test AI verification: `npm run test:ai` in backend

---

**Let's ship it! 🚀**
