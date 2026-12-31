"""Explore conditional variability. The same random shocks are reused across scenarios."""
import csv
from pathlib import Path
from random import Random
import sqlite3
from statistics import mean

from simulate import FILE, APPROVE, LOSS

HERE = Path(__file__).resolve().parent
RUNS = 1000
SEED = 19013


def main():
    db = sqlite3.connect((HERE / "parcelcare.sqlite").as_uri() + "?mode=ro", uri=True)
    db.row_factory = sqlite3.Row
    s = db.execute("SELECT * FROM settlement").fetchone()
    a = db.execute("SELECT * FROM assumptions").fetchone()
    items = [r[0] for r in db.execute("SELECT item_cents FROM order_ledger WHERE active=1 ORDER BY order_id")]
    db.close()
    rates = [FILE * scale for scale in (.75, 1, 1.25, 1.5)]
    rng = Random(SEED)
    carrier = {r: [] for r in rates}
    platform = {r: [] for r in rates}
    for _ in range(RUNS):
        # Hold the cohort fixed. Vary filing, approval, and severity using
        # the same latent draws at each filing probability.
        events = []
        for item in items:
            draw = rng.random()
            if draw < max(rates):
                approved, lost = rng.random() < APPROVE, rng.random() < LOSS
                payout = (item if lost else (item + 1) // 2) if approved else 0
                events.append((draw, payout))
        for r in rates:
            payouts = [p for draw, p in events if draw < r]
            filed = len(payouts)
            carrier[r].append(s["net"] - s["commission"] - sum(payouts)
                              - len(items) * a["policy_cents"] - filed * a["review_cents"])
            platform[r].append(s["commission"] - s["captured"] * a["capture_cents"]
                               - s["refunded"] * a["refund_cents"] - filed * a["service_cents"])
    for r1, r2 in zip(rates, rates[1:]):
        if any(x < y for x, y in zip(carrier[r1], carrier[r2])):
            raise AssertionError("With shared shocks, extra claims cannot increase the carrier margin.")
    rows = []
    for r in rates:
        ordered = sorted(carrier[r])
        # Exact conditional expectation, including rounding on partial damage claims.
        severity_sum = sum(LOSS * item + (1 - LOSS) * ((item + 1) // 2) for item in items)
        expected = (s["net"] - s["commission"] - len(items) * a["policy_cents"]
                    - r * (len(items) * a["review_cents"] + APPROVE * severity_sum))
        # Quantiles use nearest rank with 1-based index.
        rows.append([f"{r:.2%}", RUNS, f"{mean(platform[r])/100:.2f}", f"{expected/100:.2f}",
                     f"{mean(ordered)/100:.2f}", f"{ordered[RUNS*5//100-1]/100:.2f}",
                     f"{ordered[RUNS*95//100-1]/100:.2f}", sum(v < 0 for v in ordered)])
    with (HERE / "stress.csv").open("w", encoding="utf-8-sig", newline="") as fh:
        writer = csv.writer(fh)
        writer.writerow(["file_rate", "runs", "mean_platform_usd", "expected_carrier_usd",
                         "mean_carrier_usd", "p05_carrier_usd", "p95_carrier_usd", "negative_carrier_runs"])
        writer.writerows(rows)
    for row in rows:
        print(*row)


if __name__ == "__main__":
    main()
