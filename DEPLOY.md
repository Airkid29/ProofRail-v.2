# 🚀 ProofRail Deployment Guide

## Prerequisites
- Solana CLI installed: `sh -c "$(curl -sSfL https://release.solana.com/stable/install)"`
- Anchor CLI: `cargo install --git https://github.com/project-serum/anchor anchor-cli --locked`
- Devnet SOL: `solana airdrop 5 --url devnet`

## Step 1: Deploy Smart Contract

```bash
cd programs/proofrail

# Verify cluster is set to devnet
solana config set --url devnet

# Build the program
anchor build

# Get your program ID from keypair
solana address -k target/deploy/proofrail-keypair.json

# Deploy
anchor deploy --provider.cluster devnet
```

**Copy the Program ID and update:**
- `programs/backend/.env` → `PROGRAM_ID=...`
- `programs/frontend/.env.local` → `NEXT_PUBLIC_PROGRAM_ID=...`

## Step 2: Start Backend

```bash
cd programs/backend
npm install
npm run start
# Backend ready on http://localhost:4000
```

## Step 3: Start Frontend

```bash
cd programs/frontend
npm install
npm run dev
# Frontend ready on http://localhost:3000 (or 3002 if ports are busy)
```

## Step 4: Test the Full Workflow

### Via API (Manual Test)
```bash
# Test AI verification endpoint
curl -X POST http://localhost:4000/api/verify \
  -H "Content-Type: application/json" \
  -d '{
    "taskTitle": "Test Task",
    "taskDesc": "A test task",
    "taskCriteria": "Must be complete",
    "submission": "This is my complete submission meeting all criteria."
  }'
```

### Via UI
1. Open http://localhost:3000
2. Connect Phantom wallet (devnet)
3. Go to `/tasks` → click a task → `/tasks/submit`
4. Paste a submission and click "Soumettre et vérifier"
5. Watch AI validation in real-time!

---

## 📦 Production Build

### Frontend
```bash
cd programs/frontend
npm run build
npm run start
```

### Backend (with PM2)
```bash
npm install -g pm2
pm2 start npm --name "proofrail" -- run start
pm2 save
```

---

## 🔍 Verify Deployment

```bash
# Check program info
solana program info <PROGRAM_ID> --url devnet

# Check devnet balance
solana balance --url devnet

# View recent transactions
solana transaction-history <WALLET_ADDRESS> --limit 5 --url devnet
```

---

## 🐛 Troubleshooting

**"Program ID not found"**
→ Redeploy: `anchor deploy --provider.cluster devnet`

**"Port 3000/4000 already in use"**
→ Kill process: `lsof -i :3000 | grep LISTEN | awk '{print $2}' | xargs kill -9`

**"Phantom wallet not connecting"**
→ Switch to devnet in Phantom settings and refresh browser

**"AI validation returns 0 score"**
→ Check `.env` → `AI_PROVIDER` and API keys are set correctly

---

## 📝 Demo Script (for Judges)

1. **Show the dashboard** → `/` (landing page with features)
2. **Browse tasks** → `/tasks` (list of bounties)
3. **Open a task** → Click any card → Shows full details
4. **Submit proof** → `/tasks/submit` → Enter sample submission
5. **Watch AI validate** → Real-time score feedback
6. **Show blockchain** → `solana address` → Phantom wallet connection

---

**All set! You're ready to demo at the Solana Hackathon 🎉**
