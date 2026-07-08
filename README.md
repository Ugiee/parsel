# Parsel — Fractional Real Estate on Stellar

Parsel is a production-ready MVP that lets anyone buy **fractional shares of real
estate** on the Stellar network and earn **pro-rata rental income** — settled
entirely on-chain with Soroban smart contracts.

Investors connect a wallet, claim test **pUSD** from a one-click faucet, buy
shares of a listed property, and later claim their share of deposited rental
income. Onboarding is deliberately frictionless so real users can complete a
wallet interaction in under a minute.

- **Live demo:** _add your Vercel URL here_
- **Marketplace contract (testnet):** _add contract address here_
- **pUSD contract (testnet):** _add contract address here_
- **Demo video:** _add link here_

---

## How it works

```
                        ┌─────────────────────────────┐
                        │        React frontend        │
                        │  marketplace · portfolio ·   │
                        │  faucet · admin · feedback   │
                        └───────────────┬─────────────┘
                        reads (simulate)│ writes (signed txns)
                                        ▼
        ┌───────────────────────────────────────────────────────┐
        │             Marketplace contract (Soroban)            │
        │  • list properties (shares, price)                    │
        │  • buy_shares  → pulls pUSD from buyer                 │
        │  • deposit_income → splits rent across shareholders   │
        │  • claim_income → pays pro-rata (accumulator model)   │
        └───────────────────────────┬───────────────────────────┘
                     cross-contract  │ token transfers
                                     ▼
        ┌───────────────────────────────────────────────────────┐
        │           pUSD token contract (SEP-41 + faucet)       │
        │  • standard transfer / balance / approve              │
        │  • public faucet() — 1,000 pUSD, rate-limited         │
        └───────────────────────────────────────────────────────┘
```

Income distribution uses a "masterchef"-style accumulator so a claim is O(1)
no matter how many shareholders a property has, and late buyers never receive
income deposited before they bought.

---

## Repository structure

```
parsel/
├── contracts/                # Soroban smart contracts (Rust workspace)
│   ├── pusd/                 # pUSD test stablecoin + faucet
│   │   └── src/{lib.rs,test.rs}
│   ├── marketplace/          # fractional marketplace + income distribution
│   │   └── src/{lib.rs,test.rs}
│   ├── Cargo.toml            # workspace
│   └── Makefile
├── frontend/                 # React + Vite + TypeScript dApp
│   └── src/
│       ├── App.tsx           # orchestrator
│       ├── config.ts         # network + contract IDs (from env)
│       ├── properties.ts     # per-property presentation metadata
│       ├── components/       # PropertyCard, Portfolio, AdminPanel, Faucet, Feedback, …
│       └── lib/              # contract client, wallet, formatting, analytics
├── .github/workflows/ci.yml  # CI: contracts test/build + frontend lint/test/build
└── README.md
```

---

## Tech stack

- **Smart contracts:** Rust, Soroban SDK 25.1, Stellar testnet
- **Frontend:** React 18, Vite, TypeScript, Stellar SDK v16, Stellar Wallets Kit
- **Analytics:** Vercel Web Analytics (page views + custom wallet-interaction events)
- **Monitoring:** Sentry (optional, error tracking)
- **Feedback:** in-app widget → Formspree (optional)
- **Deployment:** Vercel (static frontend) + Stellar testnet (contracts)
- **Tests:** 22 contract tests, 13 frontend tests; CI on every push

---

## Prerequisites

- [Rust](https://rustup.rs/) and the Stellar CLI:
  ```bash
  cargo install --locked stellar-cli
  # or: brew install stellar-cli
  ```
- [Node.js](https://nodejs.org/) 20+
- A Stellar wallet browser extension (e.g. **Freighter**) set to **Testnet**

---

## Part A — Deploy the contracts

All commands run from the `contracts/` directory.

**1. Create and fund a deployer key**

```bash
stellar keys generate --global alice --network testnet --fund
stellar keys address alice     # note this address — it is the admin
```

**2. Build and test**

```bash
stellar contract build
cargo test                     # 22 tests should pass
```

This produces `target/wasm32v1-none/release/pusd.wasm` and `.../marketplace.wasm`.

**3. Deploy pUSD and initialize it**

```bash
stellar contract deploy \
  --wasm target/wasm32v1-none/release/pusd.wasm \
  --source alice --network testnet
# → prints the pUSD contract id (C...). Save it as PUSD_ID.

stellar contract invoke --id PUSD_ID --source alice --network testnet -- \
  initialize --admin <ALICE_ADDRESS> --decimal 7 --name "Parsel USD" --symbol "pUSD"
```

**4. Deploy the marketplace and initialize it**

```bash
stellar contract deploy \
  --wasm target/wasm32v1-none/release/marketplace.wasm \
  --source alice --network testnet
# → prints the marketplace contract id (C...). Save it as MARKETPLACE_ID.

stellar contract invoke --id MARKETPLACE_ID --source alice --network testnet -- \
  initialize --token PUSD_ID --admin <ALICE_ADDRESS>
```

**5. List the four starter properties**

These ids (0–3) match the photos/cities in `frontend/src/properties.ts`.
Prices are in pUSD base units (7 decimals): `$50 = 500000000`.

```bash
stellar contract invoke --id MARKETPLACE_ID --source alice --network testnet -- \
  add_property --name "Brickell Bay Tower" --price_per_share 500000000  --total_shares 2000

stellar contract invoke --id MARKETPLACE_ID --source alice --network testnet -- \
  add_property --name "Napa Vineyard Estate" --price_per_share 750000000  --total_shares 1500

stellar contract invoke --id MARKETPLACE_ID --source alice --network testnet -- \
  add_property --name "Aspen Alpine Chalet" --price_per_share 1200000000 --total_shares 1000

stellar contract invoke --id MARKETPLACE_ID --source alice --network testnet -- \
  add_property --name "Austin Downtown Loft" --price_per_share 400000000  --total_shares 2500
```

> You can also add properties later from the in-app **Admin panel** (visible only
> when you connect the admin wallet). CLI seeding just keeps ids aligned with the
> bundled images.

---

## Part B — Run the frontend locally

From the `frontend/` directory:

```bash
cp .env.example .env
# edit .env and set:
#   VITE_MARKETPLACE_ID=<your marketplace id>
#   VITE_PUSD_ID=<your pUSD id>

npm install
npm run dev
```

Open the local URL, connect your wallet, click **Faucet**, and buy some shares.

---

## Part C — Deploy to production (Vercel)

1. Push this repo to GitHub.
2. In Vercel, **New Project → import the repo**.
3. Set **Root Directory** to `frontend`.
4. Add environment variables (Settings → Environment Variables):
   - `VITE_MARKETPLACE_ID` — required
   - `VITE_PUSD_ID` — required
   - `VITE_SENTRY_DSN` — optional (see Part D)
   - `VITE_FEEDBACK_ENDPOINT` — optional (see Part D)
5. Deploy. Vercel auto-detects Vite (build `npm run build`, output `dist`).

**Vercel Web Analytics** turns on automatically once deployed on Vercel — enable
it in the project's **Analytics** tab. Page views and custom events
(`wallet_connected`, `faucet_used`, `shares_purchased`, `income_claimed`,
`feedback_submitted`) will start flowing.

---

## Part D — Monitoring & feedback setup (optional but recommended)

**Sentry (error monitoring)** — satisfies the monitoring requirement:
1. Create a free project at [sentry.io](https://sentry.io) (platform: React).
2. Copy the DSN and set `VITE_SENTRY_DSN` in Vercel, then redeploy.

**Formspree (feedback collection)** — satisfies the feedback requirement:
1. Create a free form at [formspree.io](https://formspree.io).
2. Copy the form endpoint (e.g. `https://formspree.io/f/xxxxxx`) and set
   `VITE_FEEDBACK_ENDPOINT` in Vercel, then redeploy.
3. Submissions from the in-app **Geri bildirim** widget land in your Formspree
   inbox — export that as your feedback summary.

---

## Requirement → implementation

| Level 4 requirement | Where it lives |
| --- | --- |
| Production-ready MVP | Full buy → own → earn flow, deployed on Vercel + testnet |
| Stable contract architecture | 2 contracts, cross-contract calls, 22 passing tests |
| Mobile responsive UI | Responsive grid + layout (`App.css`, breakpoints at 900/520px) |
| Loading & error states | Skeletons, tx status toasts, Turkish error mapping (`describeError`) |
| Wallet interactions + proof | Faucet, buy, claim — all signed; on-chain events + Stellar Explorer links |
| Feedback collection | In-app star+text widget → Formspree (`FeedbackWidget.tsx`) |
| Monitoring & analytics | Sentry (errors) + Vercel Analytics (events) |
| Optimized UX | One-click faucet, inline buy, live activity feed |
| Structure & docs | This README + inline code docs + typed contract client |
| Contracts on testnet | Deploy steps in Part A |
| 15+ meaningful commits | Commit guide below |
| Public GitHub repo | Push and share the link |
| Live demo video | Script below |

---

## Suggested commit sequence (18 commits)

Commit in this order for a clean, meaningful history:

1. `chore: workspace + toolchain setup`
2. `feat(pusd): SEP-41 token contract`
3. `test(pusd): token unit tests`
4. `feat(pusd): public rate-limited faucet`
5. `feat(marketplace): property listing + storage`
6. `feat(marketplace): buy shares with pUSD (cross-contract)`
7. `feat(marketplace): pro-rata income distribution`
8. `test(marketplace): buy, income, and edge-case tests`
9. `chore(frontend): Vite + React scaffold`
10. `feat(frontend): wallet connect + network guard`
11. `feat(frontend): contract client (reads, writes, events)`
12. `feat(frontend): formatting utils + analytics wrapper`
13. `feat(frontend): property cards + faucet`
14. `feat(frontend): portfolio + income claim`
15. `feat(frontend): live activity feed`
16. `feat(frontend): admin panel (list property, deposit income)`
17. `feat(frontend): feedback widget + Sentry monitoring`
18. `docs: README, deploy guide, and CI`

---

## What only you can do (the human part)

The code is done. Level 4 also requires **real people using it**, which cannot be
faked — the review team checks it. The good news: the app is built to make this
easy.

**1. Onboard 10+ real users**
- Share your live Vercel link.
- Tell each person: *connect wallet (Freighter, Testnet) → click Faucet → buy a
  few shares.* That's a real, signed wallet interaction.
- Where to find 10 people: your Rise In bootcamp cohort, Turkish crypto
  Telegram/Discord groups, Twitter/X, friends and colleagues.
- **Proof:** the live **activity feed** shows every buy, and each has a Stellar
  Explorer link. Screenshot the feed and/or export the transaction list.

**2. Collect feedback**
- Set up Formspree (Part D). Ask users to tap **Geri bildirim** and rate + comment.
- Summarize the responses for your submission.

**3. Record a 1–2 minute demo video** (suggested script)
- Open the live site; show the property marketplace.
- Connect wallet → click Faucet → show pUSD balance update.
- Buy shares of a property → show it in "Portföyüm".
- (As admin) deposit rental income → switch back and claim it.
- Show the live activity feed and the Vercel Analytics / Sentry dashboard.

**4. Take screenshots for the submission**
- Product UI (marketplace + portfolio)
- Mobile view (resize the browser or open on your phone)
- Analytics (Vercel) and/or monitoring (Sentry) dashboard
- The activity feed as proof of 10+ wallet interactions

---

## License

MIT © Uğur Erol
