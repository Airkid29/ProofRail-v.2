import { useState, useCallback } from "react";
import { useWallet as useSolanaWallet, useConnection } from "@solana/wallet-adapter-react";
import { useWalletModal } from "@solana/wallet-adapter-react-ui";
import * as anchor from "@coral-xyz/anchor";
import { PublicKey, LAMPORTS_PER_SOL, SystemProgram } from "@solana/web3.js";
import { getTaskPDA, getVaultPDA, getReputationPDA, PROGRAM_ID } from "../utils/solana";

export function useWallet() {
  const { publicKey, connected, signTransaction, sendTransaction, disconnect } = useSolanaWallet();
  const { connection } = useConnection();
  const { setVisible } = useWalletModal();
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState(null);

  const address = publicKey?.toString() || null;

  const connect = useCallback(() => {
    setVisible(true);
  }, [setVisible]);

  async function getProgram() {
    if (!publicKey) throw new Error("Wallet not connected");
    const anchorWallet = { publicKey, signTransaction, signAllTransactions: async (txs) => txs };
    const provider     = new anchor.AnchorProvider(connection, anchorWallet, { commitment: "confirmed" });
    const idl          = await anchor.Program.fetchIdl(new PublicKey(PROGRAM_ID), provider);
    if (!idl) throw new Error("IDL not found. Is the program deployed?");
    return new anchor.Program(idl, new PublicKey(PROGRAM_ID), provider);
  }

  // ── Créer une tâche ────────────────────────────────────────────────────────
  const createTask = useCallback(async ({ taskId, title, description, criteria, rewardSol, deadlineTs }) => {
    if (!publicKey) throw new Error("Connect wallet first");
    setLoading(true); setError(null);
    try {
      const program     = await getProgram();
      const taskIdBN    = new anchor.BN(taskId);
      const rewardLamps = new anchor.BN(Math.floor(rewardSol * LAMPORTS_PER_SOL));
      const deadlineBN  = new anchor.BN(deadlineTs);
      const taskPDA     = getTaskPDA(publicKey, taskId);
      const vaultPDA    = getVaultPDA(taskPDA);

      const taskIdBuf = Buffer.alloc(8);
      taskIdBuf.writeBigUInt64LE(BigInt(taskId));
      const [pda, bump] = PublicKey.findProgramAddressSync(
        [Buffer.from("task"), publicKey.toBuffer(), taskIdBuf],
        new PublicKey(PROGRAM_ID)
      );

      const tx = await program.methods
        .createTask(taskIdBN, title, description, criteria, rewardLamps, deadlineBN)
        .accounts({
          task:          taskPDA,
          vault:         vaultPDA,
          sponsor:       publicKey,
          systemProgram: SystemProgram.programId,
        })
        .rpc();

      return { signature: tx, taskPDA: taskPDA.toString() };
    } catch(e) { setError(e.message); throw e; }
    finally { setLoading(false); }
  }, [publicKey, connection]);

  // ── Accepter une tâche ─────────────────────────────────────────────────────
  const acceptTask = useCallback(async ({ sponsorPubkey, taskId }) => {
    if (!publicKey) throw new Error("Connect wallet first");
    setLoading(true);
    try {
      const program = await getProgram();
      const taskPDA = getTaskPDA(new PublicKey(sponsorPubkey), taskId);
      const tx = await program.methods
        .acceptTask(new anchor.BN(taskId))
        .accounts({ task: taskPDA, contributor: publicKey })
        .rpc();
      return tx;
    } catch(e) { setError(e.message); throw e; }
    finally { setLoading(false); }
  }, [publicKey, connection]);

  // ── Soumettre une preuve ───────────────────────────────────────────────────
  const submitProof = useCallback(async ({ sponsorPubkey, taskId, submissionHash }) => {
    if (!publicKey) throw new Error("Connect wallet first");
    setLoading(true);
    try {
      const program = await getProgram();
      const taskPDA = getTaskPDA(new PublicKey(sponsorPubkey), taskId);
      const tx = await program.methods
        .submitProof(new anchor.BN(taskId), submissionHash)
        .accounts({ task: taskPDA, contributor: publicKey })
        .rpc();
      return tx;
    } catch(e) { setError(e.message); throw e; }
    finally { setLoading(false); }
  }, [publicKey, connection]);

  // ── Lire réputation ────────────────────────────────────────────────────────
  const getReputation = useCallback(async (contributorAddress) => {
    try {
      const program = await getProgram();
      const repPDA  = getReputationPDA(new PublicKey(contributorAddress));
      const data    = await program.account.reputation.fetch(repPDA);
      return {
        tasksCompleted:  data.tasksCompleted.toNumber(),
        tasksRejected:   data.tasksRejected.toNumber(),
        totalEarned:     data.totalEarned.toNumber(),
        reputationScore: data.reputationScore.toNumber(),
      };
    } catch { return null; }
  }, [publicKey, connection]);

  return {
    address, publicKey, connected, loading, error,
    connect, disconnect,
    createTask, acceptTask, submitProof, getReputation
  };
}