import { useState } from "react";
import { useRouter } from "next/router";
import { useWallet } from "../../src/hooks/useWallet";
import Link from "next/link";

// Données de tâche mockées pour la démo
const DEMO_TASK = {
  id: "1",
  sponsor: "CDrfb8SyM5R5M2NSTX8V8A7wQFXKVYxDCBQvLFKu4oUV",
  title: "Traduire API docs EN→FR",
  description: "Traduire l'intégralité de la documentation API de l'anglais au français, en gardant un ton professionnel.",
  criteria: `1. Traduction complète et fidèle
2. Ton professionnel et technique
3. Aucune coquille ou erreur de grammaire
4. Respect de la terminologie crypto
5. Livraison dans un fichier markdown`,
  reward: "0.75 SOL",
  deadlineDate: "2026-05-20",
  status: "Open",
};

export default function SubmitProofPage() {
  const router = useRouter();
  const { address, connected, connect } = useWallet();
  const [submission, setSubmission] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);
  const [step, setStep] = useState("submit"); // submit | verifying | result

  async function handleSubmit(e) {
    e.preventDefault();
    if (!submission.trim()) {
      setError("Veuillez entrer votre soumission.");
      return;
    }

    setLoading(true);
    setError(null);
    setStep("verifying");

    try {
      // Appel à l'API backend pour vérifier avec l'IA
      const response = await fetch("http://localhost:4000/api/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          taskTitle: DEMO_TASK.title,
          taskDesc: DEMO_TASK.description,
          taskCriteria: DEMO_TASK.criteria,
          submission: submission,
        }),
      });

      if (!response.ok) {
        throw new Error("Erreur de vérification");
      }

      const data = await response.json();
      setResult(data);
      setStep("result");

      // Log du score pour l'utilisateur
      console.log(
        `Vérification complète : Score ${data.score}/100, Decision: ${data.decision}`
      );
    } catch (err) {
      setError(err.message);
      setStep("submit");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="page-shell">
      {/* Header */}
      <div className="detail-header">
        <div>
          <p className="eyebrow">Soumettre une preuve</p>
          <h1>Livrer votre travail</h1>
          <p className="hero-text">
            L'IA analysera votre soumission selon les critères de la tâche. Si
            validée, le paiement sera libéré immédiatement.
          </p>
        </div>
        <Link href="/tasks" className="btn-secondary">
          ← Retour aux tâches
        </Link>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 420px", gap: "2rem", marginTop: "2rem" }}>
        {/* Colonne principale - Formulaire */}
        <section>
          {/* Détail de la tâche */}
          <div className="detail-card">
            <div className="detail-row">
              <div>
                <p className="label">Titre</p>
                <p className="value">{DEMO_TASK.title}</p>
              </div>
              <div>
                <p className="label">Récompense</p>
                <p className="value" style={{ color: "#5eead4" }}>
                  {DEMO_TASK.reward}
                </p>
              </div>
            </div>

            <div className="detail-block">
              <h3 style={{ marginTop: 0 }}>Description</h3>
              <p>{DEMO_TASK.description}</p>
            </div>

            <div className="detail-block">
              <h3>Critères d'acceptation</h3>
              <ul style={{ marginBottom: 0 }}>
                {DEMO_TASK.criteria.split("\n").map((line, idx) => (
                  <li key={idx}>{line}</li>
                ))}
              </ul>
            </div>
          </div>

          {/* Formulaire de soumission */}
          {step !== "result" && (
            <form onSubmit={handleSubmit} style={{ marginTop: "2rem" }}>
              <div className="card" style={{ padding: "2rem" }}>
                <label
                  style={{
                    display: "block",
                    fontSize: "0.9rem",
                    fontWeight: "700",
                    color: "var(--text-muted)",
                    marginBottom: "1rem",
                    letterSpacing: "0.05em",
                    textTransform: "uppercase",
                  }}
                >
                  Votre soumission
                </label>

                <textarea
                  className="input"
                  rows={12}
                  placeholder="Collez votre travail ici, versez du contenu ou décrivez votre livrable..."
                  value={submission}
                  onChange={(e) => setSubmission(e.target.value)}
                  disabled={loading}
                  style={{
                    marginBottom: "1rem",
                    minHeight: "300px",
                    fontFamily: "monospace",
                    fontSize: "0.9rem",
                  }}
                />

                {error && (
                  <div
                    style={{
                      background: "rgba(239,68,68,0.1)",
                      border: "1px solid rgba(239,68,68,0.3)",
                      borderRadius: "8px",
                      padding: "1rem",
                      fontSize: "0.9rem",
                      color: "#fecaca",
                      marginBottom: "1rem",
                    }}
                  >
                    ⚠ {error}
                  </div>
                )}

                <div style={{ display: "flex", gap: "1rem", justifyContent: "space-between" }}>
                  <p style={{ margin: 0, color: "var(--text-muted)", fontSize: "0.85rem" }}>
                    {submission.length} caractères
                  </p>
                  <button
                    className="btn-primary"
                    type="submit"
                    disabled={loading || !connected}
                  >
                    {loading
                      ? "Vérification en cours…"
                      : !connected
                      ? "Connectez votre wallet"
                      : "Soumettre et vérifier"}
                  </button>
                </div>
              </div>
            </form>
          )}

          {/* Résultat de la vérification */}
          {step === "result" && result && (
            <div style={{ marginTop: "2rem" }}>
              <div
                className="card"
                style={{
                  padding: "2rem",
                  borderColor:
                    result.decision === "validated"
                      ? "rgba(94, 234, 212, 0.3)"
                      : result.decision === "needs_revision"
                      ? "rgba(250, 204, 21, 0.3)"
                      : "rgba(239, 68, 68, 0.3)",
                }}
              >
                <div style={{ marginBottom: "1.5rem" }}>
                  <p style={{ margin: 0, fontSize: "0.85rem", color: "var(--text-muted)" }}>
                    Résultat de la vérification IA
                  </p>
                  <h2 style={{ margin: "0.5rem 0 0", fontSize: "2rem", color: "#fff" }}>
                    Score: {result.score}/100
                  </h2>
                </div>

                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr auto",
                    gap: "1rem",
                    padding: "1rem",
                    background: "rgba(255, 255, 255, 0.03)",
                    borderRadius: "12px",
                    marginBottom: "1.5rem",
                  }}
                >
                  <div>
                    <p style={{ margin: 0, color: "var(--text-muted)", fontSize: "0.85rem" }}>
                      Décision
                    </p>
                    <p style={{ margin: "0.25rem 0 0", fontWeight: "700" }}>
                      {result.decision === "validated"
                        ? "✅ Validée"
                        : result.decision === "needs_revision"
                        ? "⚠️ Révision demandée"
                        : "❌ Rejetée"}
                    </p>
                  </div>
                  <button
                    className="btn-primary"
                    onClick={() => {
                      setStep("submit");
                      setResult(null);
                      setSubmission("");
                    }}
                  >
                    Nouvelle soumission
                  </button>
                </div>

                <div>
                  <p
                    style={{
                      margin: 0,
                      fontSize: "0.85rem",
                      color: "var(--text-muted)",
                      marginBottom: "0.5rem",
                    }}
                  >
                    Explication
                  </p>
                  <p style={{ margin: 0, lineHeight: "1.7" }}>
                    {result.explanation}
                  </p>
                </div>

                {result.suggestions && (
                  <div style={{ marginTop: "1.5rem" }}>
                    <p
                      style={{
                        margin: 0,
                        fontSize: "0.85rem",
                        color: "var(--teal)",
                        marginBottom: "0.5rem",
                      }}
                    >
                      💡 Suggestions
                    </p>
                    <p style={{ margin: 0, lineHeight: "1.7", color: "var(--text-muted)" }}>
                      {result.suggestions}
                    </p>
                  </div>
                )}

                {result.criteria_check?.length > 0 && (
                  <div style={{ marginTop: "1.5rem" }}>
                    <p
                      style={{
                        margin: "0 0 1rem 0",
                        fontSize: "0.85rem",
                        color: "var(--text-muted)",
                      }}
                    >
                      Évaluation par critère
                    </p>
                    <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                      {result.criteria_check.map((check, idx) => (
                        <div
                          key={idx}
                          style={{
                            display: "flex",
                            gap: "0.75rem",
                            padding: "0.75rem",
                            background: "rgba(255, 255, 255, 0.03)",
                            borderRadius: "8px",
                            borderLeft: `3px solid ${
                              check.met ? "#5eead4" : "#fca5a5"
                            }`,
                          }}
                        >
                          <span style={{ minWidth: "20px" }}>
                            {check.met ? "✓" : "✗"}
                          </span>
                          <div>
                            <p style={{ margin: 0, fontSize: "0.95rem", fontWeight: "600" }}>
                              {check.criterion}
                            </p>
                            {check.note && (
                              <p
                                style={{
                                  margin: "0.25rem 0 0",
                                  fontSize: "0.85rem",
                                  color: "var(--text-muted)",
                                }}
                              >
                                {check.note}
                              </p>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {result.decision === "validated" && (
                <div
                  style={{
                    marginTop: "1.5rem",
                    padding: "1.5rem",
                    background: "rgba(94, 234, 212, 0.08)",
                    border: "1px solid rgba(94, 234, 212, 0.2)",
                    borderRadius: "12px",
                    textAlign: "center",
                  }}
                >
                  <p style={{ margin: "0 0 1rem", fontSize: "1.8rem" }}>🎉</p>
                  <h3 style={{ margin: "0 0 0.5rem", color: "#5eead4" }}>
                    Soumission acceptée!
                  </h3>
                  <p style={{ margin: 0, color: "var(--text-muted)" }}>
                    Le paiement de {DEMO_TASK.reward} sera bientôt libéré sur votre wallet Solana.
                  </p>
                </div>
              )}
            </div>
          )}
        </section>

        {/* Sidebar - Infos & Statut */}
        <aside>
          <div className="card" style={{ padding: "1.5rem" }}>
            <p style={{ margin: "0 0 0.5rem", fontSize: "0.8rem", color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.1em" }}>
              Statut de la tâche
            </p>
            <p style={{ margin: "0 0 1.5rem", fontSize: "1.1rem", fontWeight: "700" }}>
              {DEMO_TASK.status}
            </p>

            <div style={{ borderTop: "1px solid rgba(148,163,184,0.1)", paddingTop: "1.5rem" }}>
              <p style={{ margin: "0 0 0.5rem", fontSize: "0.8rem", color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.1em" }}>
                Deadline
              </p>
              <p style={{ margin: "0 0 1.5rem", fontWeight: "600" }}>
                {DEMO_TASK.deadlineDate}
              </p>

              <p style={{ margin: "0 0 0.5rem", fontSize: "0.8rem", color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.1em" }}>
                Votre wallet
              </p>
              <p style={{ margin: "0", fontSize: "0.8rem", fontFamily: "monospace", wordBreak: "break-all", color: "#5eead4" }}>
                {connected ? `${address.slice(0, 8)}…${address.slice(-4)}` : "Non connecté"}
              </p>
            </div>
          </div>

          {!connected && (
            <button className="btn-primary" onClick={connect} style={{ width: "100%", marginTop: "1rem" }}>
              Connect Wallet
            </button>
          )}
        </aside>
      </div>
    </main>
  );
}
