export function FaucetButton({
  connected,
  busy,
  onFaucet,
}: {
  connected: boolean;
  busy: boolean;
  onFaucet: () => void;
}) {
  if (!connected) return null;
  return (
    <button
      className="btn btn-ghost btn-sm"
      onClick={onFaucet}
      disabled={busy}
      title="Test için 1.000 pUSD al"
    >
      Faucet
    </button>
  );
}
