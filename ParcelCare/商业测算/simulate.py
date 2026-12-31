"""ParcelCare demonstration. All rows, assumptions and amounts are synthetic."""
from pathlib import Path
from random import Random
import csv
import json
import sqlite3

HERE = Path(__file__).resolve().parent
SEED = 27122026
N = 12_000
# Entirely synthetic design inputs, not empirical estimates.
SELECT, PAY, ISSUE, CANCEL, FILE, APPROVE, LOSS = .24, .75, .98, .02, .02, .70, .60
SHARE_BPS, CAPTURE, REFUND, SERVICE, POLICY, REVIEW = 2500, 8, 10, 65, 10, 120
COUNTS = "checkout selected paid captured issued failed cancelled refunded active filed approved".split()
AMOUNTS = "gross refund net payout commission platformCost platformMargin carrierCost carrierMargin".split()

SCHEMA = """
PRAGMA foreign_keys=ON;
CREATE TABLE checkouts(
  order_id TEXT PRIMARY KEY, item_cents INTEGER NOT NULL CHECK(item_cents BETWEEN 2000 AND 50000),
  selected INTEGER NOT NULL CHECK(selected IN (0,1)), paid INTEGER NOT NULL CHECK(paid IN (0,1))
);
CREATE TABLE protection(
  order_id TEXT PRIMARY KEY REFERENCES checkouts(order_id),
  fee_cents INTEGER NOT NULL CHECK(fee_cents>0),
  issued INTEGER NOT NULL CHECK(issued IN (0,1)),
  cancelled INTEGER NOT NULL CHECK(cancelled IN (0,1) AND cancelled<=issued)
);
CREATE TABLE refunds(
  order_id TEXT PRIMARY KEY REFERENCES protection(order_id),
  reason TEXT NOT NULL CHECK(reason IN ('issue_failed','pre_dispatch')),
  amount_cents INTEGER NOT NULL CHECK(amount_cents>0)
);
CREATE TABLE claims(
  order_id TEXT PRIMARY KEY REFERENCES protection(order_id),
  kind TEXT NOT NULL CHECK(kind IN ('loss','damage')),
  approved INTEGER NOT NULL CHECK(approved IN (0,1)),
  payout_cents INTEGER NOT NULL CHECK(payout_cents>=0)
);
CREATE TABLE assumptions(
  single_row INTEGER PRIMARY KEY CHECK(single_row=1),
  share_bps INTEGER, capture_cents INTEGER, refund_cents INTEGER, service_cents INTEGER,
  policy_cents INTEGER, review_cents INTEGER
);
"""


def quote(item):
    """Rate of 2% subject to USD 0.99 minimum, rounded half up to one cent."""
    return max(99, (2 * item + 50) // 100)


def populate(db):
    rng = Random(SEED)
    db.executescript(SCHEMA)
    db.execute("INSERT INTO assumptions VALUES(1,?,?,?,?,?,?)",
               (SHARE_BPS, CAPTURE, REFUND, SERVICE, POLICY, REVIEW))
    for i in range(1, N + 1):
        oid = f"SIM-{i:05d}"
        lo, hi = rng.choice([(2000, 4999), (5000, 14999), (5000, 14999), (15000, 50000)])
        item = rng.randint(lo, hi)
        selected, paid = rng.random() < SELECT, rng.random() < PAY
        db.execute("INSERT INTO checkouts VALUES(?,?,?,?)", (oid, item, selected, paid))
        if not selected or not paid:
            continue
        fee = quote(item)
        issued = rng.random() < ISSUE
        cancelled = issued and rng.random() < CANCEL
        db.execute("INSERT INTO protection VALUES(?,?,?,?)", (oid, fee, issued, cancelled))
        if not issued or cancelled:
            reason = "pre_dispatch" if cancelled else "issue_failed"
            db.execute("INSERT INTO refunds VALUES(?,?,?)", (oid, reason, fee))
            continue
        if rng.random() < FILE:
            approved = rng.random() < APPROVE
            kind = "loss" if rng.random() < LOSS else "damage"
            # Claim severity assumptions only. A submitted claim does not ensure payment.
            payout = (item if kind == "loss" else (item + 1) // 2) if approved else 0
            db.execute("INSERT INTO claims VALUES(?,?,?,?)", (oid, kind, approved, payout))
    db.executescript((HERE / "views.sql").read_text(encoding="utf-8"))


def validate(db, s):
    def check(test, label):
        if not test:
            raise ValueError(f"Check failed: {label}")

    check(db.execute("PRAGMA integrity_check").fetchone()[0] == "ok", "integrity")
    check(not db.execute("PRAGMA foreign_key_check").fetchall(), "foreign keys")
    check(not db.execute("SELECT * FROM exceptions").fetchall(), "ledger exceptions")
    check([quote(n) for n in (2000, 4950, 4974, 4975, 50000)] == [99, 99, 99, 100, 1000],
          "cent rounding and minimum fee")
    check(s["checkout"] == N, "checkout count")
    check(s["issued"] + s["failed"] == s["captured"], "issuance")
    check(s["active"] + s["refunded"] == s["captured"], "net orders")
    check(s["active"] >= s["filed"] >= s["approved"], "claim count")
    check(s["gross"] == s["net"] + s["refund"], "gross fee")
    check(s["platformMargin"] + s["carrierMargin"] + s["payout"] +
          s["platformCost"] + s["carrierCost"] == s["net"], "contribution balance")
    # Controlled corruption in memory verifies that the exception report catches each class.
    probes = {
        "capture": "UPDATE checkouts SET selected=0 WHERE order_id=(SELECT MIN(order_id) FROM protection)",
        "fee": "UPDATE protection SET fee_cents=fee_cents+1 WHERE order_id=(SELECT MIN(order_id) FROM protection)",
        "refund": "DELETE FROM refunds WHERE order_id=(SELECT MIN(order_id) FROM refunds)",
        "claim": "UPDATE claims SET payout_cents=99999 WHERE order_id=(SELECT MIN(order_id) FROM claims)",
    }
    for label, sql in probes.items():
        db.execute("SAVEPOINT probe")
        db.execute(sql)
        check(db.execute("SELECT 1 FROM exceptions WHERE reason=?", (label,)).fetchone(), label)
        db.execute("ROLLBACK TO probe")
        db.execute("RELEASE probe")
    check(not db.execute("SELECT * FROM exceptions").fetchall(), "probe rollback")


def summary(s):
    return {
        "orders": {k: s[k] for k in COUNTS},
        "money": {k: s[k] / 100 for k in AMOUNTS},
        "params": {
            "share": SHARE_BPS / 10_000, "captureCost": CAPTURE / 100, "refundCost": REFUND / 100,
            "serviceCost": SERVICE / 100, "policyCost": POLICY / 100, "reviewCost": REVIEW / 100
        }
    }


def main():
    db = sqlite3.connect(":memory:")
    db.row_factory = sqlite3.Row
    populate(db)
    s = db.execute("SELECT * FROM settlement").fetchone()
    validate(db, s)
    output = json.dumps(summary(s), indent=2, ensure_ascii=False) + "\n"
    (HERE / "summary.json").write_text(output, encoding="utf-8")
    (HERE / "parcelcare.sqlite").write_bytes(db.serialize())
    with (HERE / "orders.csv").open("w", encoding="utf-8-sig", newline="") as fh:
        writer = csv.writer(fh)
        rows = db.execute("""SELECT l.*, r.reason, c.kind
             FROM order_ledger l LEFT JOIN refunds r USING(order_id)
             LEFT JOIN claims c USING(order_id) ORDER BY l.order_id""")
        writer.writerow([column[0] for column in rows.description])
        writer.writerows(rows)
    db.close()
    print(output)
    print("Checks passed: settlement, rounding, 4 negative controls and rollback.")


if __name__ == "__main__":
    main()
