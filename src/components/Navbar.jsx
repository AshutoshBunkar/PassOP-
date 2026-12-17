import { useAuth0 } from "@auth0/auth0-react";

export default function Navbar({ onChangeMaster, onLock }) {
  const { user, logout } = useAuth0();
  const name = user?.name || user?.nickname || user?.email || "Account";
  return (
    <nav className="canopy">
      <div className="max-w-6xl mx-auto px-4 flex items-center gap-4 h-16 text-sm">
        <strong className="brand mr-auto text-xl">Pass<span className="accent">OP</span></strong>
        <button className="lock-action" onClick={onLock}>Lock vault</button>
        <details className="relative" onBlur={e => {
          if (!e.currentTarget.contains(e.relatedTarget)) e.currentTarget.open = false;
        }}>
          <summary className="cursor-pointer pill px-3 py-2">Profile</summary>
          <div className="absolute right-0 top-12 w-72 max-w-[90vw] paper p-5 z-10 grid gap-3 break-words">
            <strong className="text-lg">{name}</strong>
            <div>{user?.email || "Email unavailable"}
              <p className="text-xs">{user?.email_verified === true ? "Verified email" : user?.email_verified === false ? "Email unverified" : "Verification unknown"}</p>
            </div>
            <p className="border-t pt-3">Vault locks 30 minutes after unlock.</p>
            <button className="text-left accent font-semibold" onClick={onChangeMaster}>Change master password</button>
            <button className="text-left danger" onClick={() => logout({ logoutParams: { returnTo: window.location.origin } })}>Sign out</button>
          </div>
        </details>
      </div>
    </nav>
  );
}
