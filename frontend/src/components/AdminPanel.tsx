import { useState } from "react";
import type { Property } from "../lib/contract";
import { toBaseUnits } from "../lib/format";

export function AdminPanel({
  properties,
  busy,
  onAddProperty,
  onDepositIncome,
}: {
  properties: Property[];
  busy: boolean;
  onAddProperty: (name: string, pricePerShare: bigint, totalShares: bigint) => void;
  onDepositIncome: (propertyId: number, amount: bigint) => void;
}) {
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [total, setTotal] = useState("");
  const [incomeId, setIncomeId] = useState("0");
  const [incomeAmount, setIncomeAmount] = useState("");

  const canAdd =
    name.trim().length > 0 && Number(price) > 0 && /^\d+$/.test(total) && !busy;
  const canDeposit =
    Number(incomeAmount) > 0 && properties.length > 0 && !busy;

  const submitAdd = () => {
    if (!canAdd) return;
    onAddProperty(name.trim(), toBaseUnits(price), BigInt(total));
    setName("");
    setPrice("");
    setTotal("");
  };

  const submitDeposit = () => {
    if (!canDeposit) return;
    onDepositIncome(Number(incomeId), toBaseUnits(incomeAmount));
    setIncomeAmount("");
  };

  return (
    <details className="card admin">
      <summary>
        <span className="admin-badge">Admin</span> Yönetim paneli
      </summary>

      <div className="admin-grid">
        <div className="admin-form">
          <h4>Yeni mülk ekle</h4>
          <input
            placeholder="Mülk adı"
            value={name}
            onChange={(e) => setName(e.target.value)}
            disabled={busy}
          />
          <input
            inputMode="decimal"
            placeholder="Hisse fiyatı (pUSD)"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            disabled={busy}
          />
          <input
            inputMode="numeric"
            placeholder="Toplam hisse adedi"
            value={total}
            onChange={(e) => {
              if (/^\d*$/.test(e.target.value)) setTotal(e.target.value);
            }}
            disabled={busy}
          />
          <button className="btn btn-primary btn-sm" onClick={submitAdd} disabled={!canAdd}>
            Mülkü listele
          </button>
        </div>

        <div className="admin-form">
          <h4>Kira geliri yatır</h4>
          <select
            value={incomeId}
            onChange={(e) => setIncomeId(e.target.value)}
            disabled={busy || properties.length === 0}
          >
            {properties.map((p) => (
              <option key={p.id} value={p.id}>
                #{p.id} · {p.name}
              </option>
            ))}
          </select>
          <input
            inputMode="decimal"
            placeholder="Tutar (pUSD)"
            value={incomeAmount}
            onChange={(e) => setIncomeAmount(e.target.value)}
            disabled={busy}
          />
          <button
            className="btn btn-primary btn-sm"
            onClick={submitDeposit}
            disabled={!canDeposit}
          >
            Geliri dağıt
          </button>
        </div>
      </div>
    </details>
  );
}
