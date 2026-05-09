import Link from "next/link";
import { useWallet } from "../hooks/useWallet";

export default function Navbar() {
  const { address, connected, connect, disconnect } = useWallet();
  const short = address ? `${address.slice(0, 4)}…${address.slice(-4)}` : null;

  return (
    <nav className="navbar">
      <Link href="/" className="navbar-brand">
        <div className="brand-mark">PR</div>
        <div>
          <p className="brand-title">
            Proof<span className="brand-accent">Rail</span>
          </p>
          <p className="brand-subtitle">Solana bounty hub</p>
        </div>
      </Link>

      <div className="navbar-links">
        {[{ href: "/tasks", label: "Bounties" }, { href: "/tasks/create", label: "Poster" }].map(
          ({ href, label }) => (
            <Link key={href} href={href} className="nav-link">
              {label}
            </Link>
          )
        )}
      </div>

      <div className="navbar-actions">
        {!connected ? (
          <button className="btn-primary" onClick={connect}>
            Connect Wallet
          </button>
        ) : (
          <>
            <button className="btn-ghost badge-text">
              <span className="status-dot" />
              {short}
            </button>
            <Link href={`/profile/${address}`} className="btn-ghost">
              Profile
            </Link>
            <button className="btn-ghost btn-danger" onClick={disconnect}>
              Disconnect
            </button>
          </>
        )}
      </div>
    </nav>
  );
}
