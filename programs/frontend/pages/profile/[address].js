import Link from "next/link";
import { useRouter } from "next/router";

export default function ProfilePage() {
  const { query } = useRouter();

  return (
    <main className="page-shell">
      <div className="detail-header">
        <div>
          <p className="eyebrow">Compte</p>
          <h1>Profil utilisateur</h1>
          <p className="hero-text">Un aperçu simple de l’adresse connectée et des statistiques de participation.</p>
        </div>
        <Link href="/" className="btn-secondary">
          Retour à l’accueil
        </Link>
      </div>

      <section className="profile-card">
        <div className="profile-badge">SOL</div>
        <h2>{query.address ?? "Adresse inconnue"}</h2>
        <p className="profile-description">Connecté à votre wallet Solana pour publier, vérifier et recevoir des paiements.</p>

        <div className="profile-stats">
          <div>
            <span>5</span>
            <p>missions créées</p>
          </div>
          <div>
            <span>2</span>
            <p>preuves acceptées</p>
          </div>
          <div>
            <span>0.47 SOL</span>
            <p>gagnés</p>
          </div>
        </div>
      </section>
    </main>
  );
}
