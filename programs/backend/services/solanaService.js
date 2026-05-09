const { Connection, Keypair, PublicKey, clusterApiUrl } = require("@solana/web3.js");
const anchor = require("@coral-xyz/anchor");
const bs58   = require("bs58");
const fs     = require("fs");
const path   = require("path");
require("dotenv").config();

let program = null;
let provider = null;

function getProgram() {
  if (program) return program;

  if (!process.env.PROGRAM_ID || !process.env.AUTHORITY_KEYPAIR) {
    console.warn("[Solana] Missing env — MOCK mode");
    return null;
  }

  try {
    const connection = new Connection(
      process.env.SOLANA_RPC_URL || clusterApiUrl("devnet"),
      "confirmed"
    );

    let keypairData;
    try {
      keypairData = JSON.parse(process.env.AUTHORITY_KEYPAIR);
    } catch {
      const raw = fs.readFileSync(
        process.env.AUTHORITY_KEYPAIR.replace("~", process.env.HOME), "utf8"
      );
      keypairData = JSON.parse(raw);
    }

    const keypair = Keypair.fromSecretKey(Uint8Array.from(keypairData));
    const wallet  = new anchor.Wallet(keypair);
    provider      = new anchor.AnchorProvider(connection, wallet, { commitment: "confirmed" });
    anchor.setProvider(provider);

    const idl     = JSON.parse(
      fs.readFileSync(path.join(__dirname, "../idl/proofrail.json"), "utf8")
    );
    const programId = new PublicKey(process.env.PROGRAM_ID);
    program = new anchor.Program(idl, programId, provider);
    return program;
  } catch (e) {
    console.warn("[Solana] Init error:", e.message, "— MOCK mode");
    return null;
  }
}

// ── Trouver les PDAs ─────────────────────────────────────────────────────────

function getTaskPDA(sponsor, taskId) {
  const prog = getProgram();
  if (!prog) return null;
  const taskIdBuf = Buffer.alloc(8);
  taskIdBuf.writeBigUInt64LE(BigInt(taskId));
  const [pda] = PublicKey.findProgramAddressSync(
    [Buffer.from("task"), new PublicKey(sponsor).toBuffer(), taskIdBuf],
    new PublicKey(process.env.PROGRAM_ID)
  );
  return pda;
}

function getVaultPDA(taskPDA) {
  const [pda] = PublicKey.findProgramAddressSync(
    [Buffer.from("vault"), taskPDA.toBuffer()],
    new PublicKey(process.env.PROGRAM_ID)
  );
  return pda;
}

function getReputationPDA(contributor) {
  const [pda] = PublicKey.findProgramAddressSync(
    [Buffer.from("reputation"), new PublicKey(contributor).toBuffer()],
    new PublicKey(process.env.PROGRAM_ID)
  );
  return pda;
}

// ── Valider et payer ─────────────────────────────────────────────────────────

async function validateAndPay(sponsor, taskId, aiScore) {
  const prog = getProgram();
  if (!prog) {
    console.log(`[MOCK] validateAndPay(taskId=${taskId}, score=${aiScore})`);
    return "MOCK_TX_" + Date.now();
  }

  const taskPDA    = getTaskPDA(sponsor, taskId);
  const vaultPDA   = getVaultPDA(taskPDA);
  const taskData   = await prog.account.task.fetch(taskPDA);
  const repPDA     = getReputationPDA(taskData.contributor.toString());

  const tx = await prog.methods
    .validateAndPay(new anchor.BN(taskId), aiScore)
    .accounts({
      task:          taskPDA,
      vault:         vaultPDA,
      reputation:    repPDA,
      contributor:   taskData.contributor,
      authority:     provider.wallet.publicKey,
      systemProgram: anchor.web3.SystemProgram.programId,
    })
    .rpc();

  console.log("[Solana] validateAndPay tx:", tx);
  return tx;
}

// ── Rejeter ──────────────────────────────────────────────────────────────────

async function rejectTask(sponsor, taskId, aiScore, reason) {
  const prog = getProgram();
  if (!prog) {
    console.log(`[MOCK] rejectTask(taskId=${taskId})`);
    return "MOCK_TX_" + Date.now();
  }

  const taskPDA  = getTaskPDA(sponsor, taskId);
  const taskData = await prog.account.task.fetch(taskPDA);
  const repPDA   = getReputationPDA(taskData.contributor.toString());

  const tx = await prog.methods
    .rejectTask(new anchor.BN(taskId), aiScore, reason)
    .accounts({
      task:          taskPDA,
      reputation:    repPDA,
      authority:     provider.wallet.publicKey,
      systemProgram: anchor.web3.SystemProgram.programId,
    })
    .rpc();

  return tx;
}

// ── Demander révision ────────────────────────────────────────────────────────

async function requestRevision(sponsor, taskId, feedback) {
  const prog = getProgram();
  if (!prog) {
    console.log(`[MOCK] requestRevision(taskId=${taskId})`);
    return "MOCK_TX_" + Date.now();
  }

  const taskPDA = getTaskPDA(sponsor, taskId);
  const tx = await prog.methods
    .requestRevision(new anchor.BN(taskId), feedback)
    .accounts({
      task:      taskPDA,
      authority: provider.wallet.publicKey,
    })
    .rpc();

  return tx;
}

// ── Lire réputation onchain ──────────────────────────────────────────────────

async function getReputation(contributor) {
  const prog = getProgram();
  if (!prog) return null;
  try {
    const repPDA = getReputationPDA(contributor);
    const data   = await prog.account.reputation.fetch(repPDA);
    return {
      tasksCompleted:  data.tasksCompleted.toNumber(),
      tasksRejected:   data.tasksRejected.toNumber(),
      totalEarned:     data.totalEarned.toNumber(),
      reputationScore: data.reputationScore.toNumber(),
    };
  } catch { return null; }
}

module.exports = { validateAndPay, rejectTask, requestRevision, getReputation, getTaskPDA };