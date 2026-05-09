import Link from "next/link";

const sampleTasks = [
  {
    id: "1",
    title: "Traduire API docs EN→FR",
    description: "Traduire l'intégralité de la documentation API...",
    reward: "0.75 SOL",
    deadline: "2026-05-20",
    status: "Open",
    category: "Traduction",
    acceptances: 3,
  },
  {
    id: "2",
    title: "Audit smart contract Solana",
    description: "Vérifier la sécurité du smart contract de paiement...",
    reward: "2.4 SOL",
    deadline: "2026-06-01",
    status: "In Review",
    category: "Audit",
    acceptances: 1,
  },
  {
    id: "3",
    title: "Dessiner UI mockups",
    description: "Créer les mockups Figma pour la nouvelle version...",
    reward: "1.2 SOL",
    deadline: "2026-05-18",
    status: "Open",
    category: "Design",
    acceptances: 2,
  },
];

export default function TasksPage() {
  return (
    <main className="page-shell">
      <section className="tasks-hero">
        <div>
          <p className="eyebrow">Tâches en cours</p>
          <h1>Découvrir les bounties ouvertes</h1>
          <p className="hero-text">
            Choisissez une mission, examinez les critères et soumettez la preuve
            pour être payé en SOL. L'IA valide automatiquement votre livrable.
          </p>
        </div>
        <Link href="/tasks/create" className="btn-primary">
          + Poster une tâche
        </Link>
      </section>

      <div className="tasks-grid">
        {sampleTasks.map((task) => (
          <Link key={task.id} href="/tasks/submit" className="task-card">
            <div className="task-card-head">
              <span className="task-category">{task.category}</span>
              <span
                className={`task-status task-status-${task.status
                  .replace(/\s+/g, "")
                  .toLowerCase()}`}
              >
                {task.status}
              </span>
            </div>
            <h2>{task.title}</h2>
            <p style={{ color: "var(--text-muted)", marginTop: "0.5rem", fontSize: "0.9rem" }}>
              {task.description}
            </p>
            <div className="task-meta">
              <span style={{ color: "#5eead4", fontWeight: "700" }}>
                {task.reward}
              </span>
              <span>Deadline {task.deadline}</span>
            </div>
            <div
              style={{
                fontSize: "0.85rem",
                color: "var(--text-muted)",
                marginTop: "1rem",
                paddingTop: "1rem",
                borderTop: "1px solid rgba(148,163,184,0.1)",
              }}
            >
              👤 {task.acceptances} {task.acceptances === 1 ? "personne intéressée" : "personnes intéressées"}
            </div>
          </Link>
        ))}
      </div>
    </main>
  );
}
