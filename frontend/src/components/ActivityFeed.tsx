import { explorerTx } from "../config";
import type { ActivityEvent } from "../lib/contract";
import { formatShares, formatUsd, truncate } from "../lib/format";

const KIND_LABEL: Record<string, string> = {
  buy: "Alım",
  income: "Gelir",
  claim: "Talep",
  list: "Yeni Mülk",
};

const KIND_CLASS: Record<string, string> = {
  buy: "evt-buy",
  income: "evt-income",
  claim: "evt-claim",
  list: "evt-list",
};

function describe(e: ActivityEvent): string {
  if (e.kind === "buy") return `${formatShares(e.amount)} hisse · Mülk #${e.propertyId}`;
  if (e.kind === "list") return `Mülk #${e.propertyId} listelendi`;
  return `${formatUsd(e.amount)} · Mülk #${e.propertyId}`;
}

export function ActivityFeed({
  events,
  loading,
}: {
  events: ActivityEvent[];
  loading: boolean;
}) {
  return (
    <section className="card feed-card">
      <header className="card-head">
        <h2>Canlı Aktivite</h2>
        <span className="live-dot" title="Canlı akış">
          ●
        </span>
      </header>

      {loading && events.length === 0 ? (
        <div className="skeleton-rows">
          <div className="skeleton" />
          <div className="skeleton" />
        </div>
      ) : events.length === 0 ? (
        <p className="muted">Henüz işlem yok — ilk yatırımı sen yap.</p>
      ) : (
        <ul className="feed">
          {events.map((e) => (
            <li key={e.id} className="feed-row">
              <span className={`tag ${KIND_CLASS[e.kind] ?? ""}`}>
                {KIND_LABEL[e.kind] ?? e.kind}
              </span>
              <span className="feed-main">
                {e.who && <span className="feed-who">{truncate(e.who)}</span>}
                <span className="feed-amt">{describe(e)}</span>
              </span>
              <a
                className="feed-link"
                href={explorerTx(e.txHash)}
                target="_blank"
                rel="noreferrer"
                aria-label="İşlemi gör"
              >
                ↗
              </a>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
