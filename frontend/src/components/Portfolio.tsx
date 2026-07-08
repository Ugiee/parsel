import type { Holding, Property } from "../lib/contract";
import { formatShares, formatUsd } from "../lib/format";

export type PortfolioItem = {
  property: Property;
  holding: Holding;
  pending: bigint;
};

export function Portfolio({
  items,
  busy,
  onClaim,
}: {
  items: PortfolioItem[];
  busy: boolean;
  onClaim: (propertyId: number) => void;
}) {
  const owned = items.filter((it) => it.holding.shares > 0n);

  return (
    <section className="card">
      <header className="card-head">
        <h2>Portföyüm</h2>
      </header>

      {owned.length === 0 ? (
        <p className="muted">
          Henüz hissen yok. Yukarıdan bir mülke yatırım yaparak başla.
        </p>
      ) : (
        <ul className="holdings">
          {owned.map(({ property, holding, pending }) => (
            <li key={property.id} className="holding">
              <div className="holding-main">
                <span className="holding-name">{property.name}</span>
                <span className="holding-sub">
                  {formatShares(holding.shares)} hisse ·{" "}
                  {formatUsd(holding.shares * property.pricePerShare)}
                </span>
              </div>
              <div className="holding-income">
                <span className="k">Biriken gelir</span>
                <span className="v">{formatUsd(pending)}</span>
              </div>
              <button
                className="btn btn-primary btn-sm"
                onClick={() => onClaim(property.id)}
                disabled={busy || pending <= 0n}
              >
                Talep Et
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
