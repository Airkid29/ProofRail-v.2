import Link from "next/link";
import { useRouter } from "next/router";

export default function TaskDetailPage() {
  const { query } = useRouter();

  return (
    <main className="page-shell">
      <div className="detail-header">
        <div>
          <p className="eyebrow">Tâche</p>
          <h1>Détail de la mission</h1>
          <p className="hero-text">Cette page simule l’aperçu de la tâche et des critères de livraison avant la soumission.</p>
        </div>
        <Link href="/tasks" className="btn-secondary">
          Retour aux tâches
        </Link>
      </div>

      <section className="detail-card">
        <div className="detail-row">
          <div>
            <p className="label">ID</p>
            <p className="value">{query.id ?? "inconnu"}</p>
          </div>
          <div>
            <p className="label">Statut</p>
            <p className="value">Open</p>
          </div>
        </div>

        <div className="detail-block">
          <h2>Titre</h2>
          <p>Création d’une interface utilisateur pour la gestion de bounties.</p>
        </div>

        <div className="detail-block">
          <h2>Critères</h2>
          <ul>
            <li>Design responsive</li>
            <li>Support wallet Solana</li>
            <li>Validation AI des preuves</li>
          </ul>
        </div>

        <div className="detail-row detail-summary">
          <div>
            <p className="label">Récompense</p>
            <p className="value">1.8 SOL</p>
          </div>
          <div>
            <p className="label">Deadline</p>
            <p className="value">2026-05-20</p>
          </div>
        </div>
      </section>
    </main>
  );
}
