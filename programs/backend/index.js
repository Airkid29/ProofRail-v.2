const express = require("express");
const cors    = require("cors");
const morgan  = require("morgan");
require("dotenv").config();

const { initDb }       = require("./db");
const tasksRouter      = require("./routes/tasks");
const reputationRouter = require("./routes/reputation");
const verifyRouter     = require("./routes/verify");

const app  = express();
const PORT = process.env.PORT || 4000;

app.use(cors({ origin: "*" }));
app.use(express.json({ limit: "10mb" }));
app.use(morgan("dev"));

app.get("/health", (_, res) =>
  res.json({ status: "ok", service: "ProofRail API", chain: "Solana devnet" })
);

app.use("/api/tasks",      tasksRouter);
app.use("/api/reputation", reputationRouter);
app.use("/api/verify",     verifyRouter);

app.use((err, req, res, next) => {
  console.error("[Error]", err.message);
  res.status(500).json({ error: err.message, success: false });
});

async function start() {
  await initDb();
  app.listen(PORT, () => console.log(`\n🚀 ProofRail API on http://localhost:${PORT}\n`));
}
start().catch(console.error);

// Ajout route verify après les autres routes (avant le middleware erreur)
