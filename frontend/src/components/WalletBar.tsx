import { truncate } from "../lib/format";

export function WalletBar({
  address,
  busy,
  onConnect,
  onDisconnect,
}: {
  address: string | null;
  busy: boolean;
  onConnect: () => void;
  onDisconnect: () => void;
}) {
  if (!address) {
    return (
      <button className="btn btn-primary" onClick={onConnect} disabled={busy}>
        Cüzdanı Bağla
      </button>
    );
  }

  return (
    <div className="wallet-chip">
      <span className="dot" aria-hidden />
      <span className="wallet-addr">{truncate(address, 4, 4)}</span>
      <button className="btn btn-ghost btn-sm" onClick={onDisconnect}>
        Çıkış
      </button>
    </div>
  );
}
