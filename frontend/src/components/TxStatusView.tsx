import { explorerTx } from "../config";
import { truncate } from "../lib/format";
import type { TxState } from "../lib/useTxAction";

const LABELS: Record<string, string> = {
  simulating: "İşlem hazırlanıyor…",
  signing: "Cüzdanda imza bekleniyor…",
  submitting: "Ağa gönderiliyor…",
  confirming: "Zincirde onay bekleniyor…",
};

export function TxStatusView({
  state,
  onDismiss,
}: {
  state: TxState;
  onDismiss: () => void;
}) {
  if (state.phase === "idle") return null;

  if (state.phase === "error") {
    return (
      <div className="tx-toast tx-error" role="alert">
        <span>{state.error}</span>
        <button className="tx-close" onClick={onDismiss} aria-label="Kapat">
          ×
        </button>
      </div>
    );
  }

  if (state.phase === "success") {
    return (
      <div className="tx-toast tx-success" role="status">
        <span>İşlem onaylandı ✓</span>
        {state.hash && (
          <a href={explorerTx(state.hash)} target="_blank" rel="noreferrer">
            {truncate(state.hash, 6, 6)} ↗
          </a>
        )}
        <button className="tx-close" onClick={onDismiss} aria-label="Kapat">
          ×
        </button>
      </div>
    );
  }

  return (
    <div className="tx-toast tx-pending" role="status">
      <span className="spinner" aria-hidden />
      <span>{LABELS[state.phase] ?? "İşleniyor…"}</span>
    </div>
  );
}
