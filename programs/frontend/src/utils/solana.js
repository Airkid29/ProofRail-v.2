import { Connection, PublicKey, clusterApiUrl, LAMPORTS_PER_SOL } from "@solana/web3.js";
import * as anchor from "@coral-xyz/anchor";

export const PROGRAM_ID  = process.env.NEXT_PUBLIC_PROGRAM_ID;
export const NETWORK     = process.env.NEXT_PUBLIC_SOLANA_NETWORK || "devnet";
export const RPC_URL     = process.env.NEXT_PUBLIC_SOLANA_RPC || clusterApiUrl("devnet");

export const connection  = new Connection(RPC_URL, "confirmed");

export const lamportsToSol = (l) => (Number(l) / LAMPORTS_PER_SOL).toFixed(4);
export const solToLamports = (s) => Math.floor(Number(s) * LAMPORTS_PER_SOL);

export function getTaskPDA(sponsorPubkey, taskId) {
  const taskIdBuf = Buffer.alloc(8);
  taskIdBuf.writeBigUInt64LE(BigInt(taskId));
  const [pda] = PublicKey.findProgramAddressSync(
    [Buffer.from("task"), sponsorPubkey.toBuffer(), taskIdBuf],
    new PublicKey(PROGRAM_ID)
  );
  return pda;
}

export function getVaultPDA(taskPDA) {
  const [pda] = PublicKey.findProgramAddressSync(
    [Buffer.from("vault"), taskPDA.toBuffer()],
    new PublicKey(PROGRAM_ID)
  );
  return pda;
}

export function getReputationPDA(contributorPubkey) {
  const [pda] = PublicKey.findProgramAddressSync(
    [Buffer.from("reputation"), contributorPubkey.toBuffer()],
    new PublicKey(PROGRAM_ID)
  );
  return pda;
}

export async function getProgram(anchorWallet) {
  const provider = new anchor.AnchorProvider(connection, anchorWallet, { commitment: "confirmed" });
  const idl      = await anchor.Program.fetchIdl(new PublicKey(PROGRAM_ID), provider);
  return new anchor.Program(idl, new PublicKey(PROGRAM_ID), provider);
}