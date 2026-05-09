import { useState } from "react";
import { useRouter } from "next/router";
import { useWallet } from "../../src/hooks/useWallet";
import { TasksAPI } from "../../src/utils/api";
import { LAMPORTS_PER_SOL } from "@solana/web3.js";

export default function CreateTask() {
  const router = useRouter();
  const { address, connected, connect, createTask, loading: walletLoading } = useWallet();

  const [form, setForm] = useState({
    title:"", description:"", criteria:"",
    reward:"0.01", deadline:"", category:"development"
  });
  const [submitting, setSubmitting] = useState(false);
  const [error,      setError]      = useState(null);
  const [step,       setStep]       = useState("idle");

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

  async function handleSubmit(e) {
    e.preventDefault();
    if (!connected) { connect(); return; }
    setError(null); setSubmitting(true);

    try {
      const deadlineTs = Math.floor(new Date(form.deadline).getTime() / 1000);
      const taskId     = Date.now(); // ID unique simple

      // 1. Sauvegarder en DB
      setStep("saving");
      const rewardLamports = Math.floor(parseFloat(form.reward) * LAMPORTS_PER_SOL);
      const dbRes = await TasksAPI.create({
        sponsor_address: address,
        title:            form.title,
        description:      form.description,
        criteria:         form.criteria,
        reward_lamports:  rewardLamports,
        deadline:         deadlineTs,
        category:         form.category,
        chain_task_id:    taskId,
      });
      const dbTaskId = dbRes.data.id;

      // 2. Transaction Solana
      setStep("signing");
      const { signature, taskPDA } = await createTask({
        taskId,
        title:       form.title,
        description: form.description,
        criteria:    form.criteria,
        rewardSol:   parseFloat(form.reward),
        deadlineTs,
      });

      // 3. Lier l'ID onchain
      setStep("confirming");
      await TasksAPI.linkChain(dbTaskId, taskId);

      setStep("done");
      setTimeout(() => router.push(`/tasks/${dbTaskId}`), 1200);

    } catch(err) {
      setError(err.message);
      setStep("idle");
    } finally {
      setSubmitting(false);
    }
  }

  const stepLabels = {
    idle:"", saving:"Saving task…", signing:"Approve in Phantom…",
    confirming:"Confirming on Solana…", done:"✅ Task created!"
  };

  return (
    <main style={{ maxWidth:680, margin:"0 auto", padding:"48px 24px" }}>
      <div style={{ marginBottom:36 }}>
        <h1 style={{ fontFamily:"var(--sans)",fontWeight:800,fontSize:34,color:"var(--text)" }}>Post a Bounty</h1>
        <p style={{ color:"var(--text-muted)",marginTop:8,fontSize:14 }}>
          Lock SOL in escrow on Solana. AI verifies delivery. Smart contract pays automatically.
        </p>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="card" style={{ padding:32, display:"flex", flexDirection:"column", gap:20 }}>

          <div>
            <label style={{ display:"block",fontSize:12,fontWeight:600,color:"var(--text-muted)",marginBottom:6,letterSpacing:".06em",textTransform:"uppercase" }}>Task Title</label>
            <input className="input" placeholder="Translate this document EN→FR" value={form.title}
              onChange={e => set("title", e.target.value)} required />
          </div>

          <div>
            <label style={{ display:"block",fontSize:12,fontWeight:600,color:"var(--text-muted)",marginBottom:6,letterSpacing:".06em",textTransform:"uppercase" }}>Description</label>
            <textarea className="input" rows={4} placeholder="Describe what needs to be done…"
              value={form.description} onChange={e => set("description", e.target.value)} required />
          </div>

          <div>
            <label style={{ display:"block",fontSize:12,fontWeight:600,color:"var(--text-muted)",marginBottom:6,letterSpacing:".06em",textTransform:"uppercase" }}>
              Acceptance Criteria <span style={{ color:"var(--teal)" }}>*</span>
            </label>
            <textarea className="input" rows={4}
              placeholder={"1. Complete translation\n2. Professional tone\n3. No spelling errors"}
              value={form.criteria} onChange={e => set("criteria", e.target.value)} required />
            <p style={{ fontSize:11,color:"var(--text-dim)",marginTop:6 }}>The AI uses these criteria to verify the submission.</p>
          </div>

          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:16 }}>
            <div>
              <label style={{ display:"block",fontSize:12,fontWeight:600,color:"var(--text-muted)",marginBottom:6,letterSpacing:".06em",textTransform:"uppercase" }}>Reward (SOL)</label>
              <input className="input" type="number" step="0.001" min="0.001" placeholder="0.01"
                value={form.reward} onChange={e => set("reward", e.target.value)} required />
            </div>
            <div>
              <label style={{ display:"block",fontSize:12,fontWeight:600,color:"var(--text-muted)",marginBottom:6,letterSpacing:".06em",textTransform:"uppercase" }}>Deadline</label>
              <input className="input" type="datetime-local"
                value={form.deadline} onChange={e => set("deadline", e.target.value)} required />
            </div>
          </div>

          <div>
            <label style={{ display:"block",fontSize:12,fontWeight:600,color:"var(--text-muted)",marginBottom:6,letterSpacing:".06em",textTransform:"uppercase" }}>Category</label>
            <select className="input" value={form.category} onChange={e => set("category", e.target.value)}>
              {["development","design","content","translation","audit","research","other"].map(c => (
                <option key={c} value={c} style={{ background:"var(--bg)" }}>{c.charAt(0).toUpperCase()+c.slice(1)}</option>
              ))}
            </select>
          </div>

          {error && (
            <div style={{ background:"rgba(239,68,68,0.1)",border:"1px solid rgba(239,68,68,0.3)",borderRadius:8,padding:"12px 16px",fontSize:13,color:"#EF4444" }}>
              ⚠ {error}
            </div>
          )}

          {stepLabels[step] && (
            <div style={{ display:"flex",alignItems:"center",gap:10,fontSize:13,color:"var(--teal)" }}>
              {step !== "done" && <div className="spinner"/>}
              {stepLabels[step]}
            </div>
          )}

          <div style={{ borderTop:"1px solid var(--border)",paddingTop:20,display:"flex",justifyContent:"space-between",alignItems:"center" }}>
            <div style={{ fontFamily:"var(--mono)",fontSize:12,color:"var(--text-muted)" }}>
              {form.reward && <span>Locking <span style={{ color:"var(--teal)" }}>{form.reward} SOL</span> in escrow</span>}
            </div>
            <button className="btn-primary" type="submit" disabled={submitting || walletLoading} style={{ padding:"12px 32px" }}>
              {!connected ? "Connect & Post" : submitting ? "Processing…" : "Post Bounty"}
            </button>
          </div>
        </div>
      </form>
    </main>
  );
}