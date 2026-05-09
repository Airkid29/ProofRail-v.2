import Link from "next/link";

export default function Home() {
  return (
    <main className="page-shell">
      <section className="hero-panel">
        <div className="hero-copy">
          <p className="eyebrow">Solana bounty & verification</p>
          <h1>ProofRail simplifies on-chain task payments.</h1>
          <p className="hero-text">
            Créez des missions, payez en SOL et laissez l’IA vérifier les preuves. Une interface claire, un apprentissage rapide et une expérience plus crédible.
          </p>

          <div className="hero-actions">
            <Link href="/tasks" className="btn-primary">
              Explorer les bounties
            </Link>
            <Link href="/tasks/create" className="btn-secondary">
              Poster une tâche
            </Link>
          </div>
        </div>

        <div className="hero-card">
          <div className="card-pill">Premium flow</div>
          <h2>Rémunération garantie, transparence Solana.</h2>
          <p>
            Chaque preuve est vérifiée avant paiement, donc les sponsors ne paient que si l’objectif est atteint.
          </p>
          <div className="stats-grid">
            <div>
              <span>3.2 SOL</span>
              <p>Récompense moyenne</p>
            </div>
            <div>
              <span>120+</span>
              <p>Tâches actives</p>
            </div>
            <div>
              <span>2 min</span>
              <p>Vérification AI</p>
            </div>
          </div>
        </div>
      </section>

      <section className="feature-section">
        <article className="feature-card">
          <h3>Crypto native</h3>
          <p>Solana, wallet connect, paiement on-chain et gestion de preuves dans un seul flux simple.</p>
        </article>
        <article className="feature-card">
          <h3>AI-assisted</h3>
          <p>L’IA analyse les preuves et compare les résultats aux critères de livraison spécifiés.</p>
        </article>
        <article className="feature-card">
          <h3>Clair et rapide</h3>
          <p>Une interface épurée qui met en valeur le workflow majeur sans surcharge visuelle.</p>
        </article>
      </section>
    </main>
  );
}
