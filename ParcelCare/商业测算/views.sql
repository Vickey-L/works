-- ParcelCare 模拟账本。可在随附的 parcelcare.sqlite 上重复运行。
-- 金额全部按美分计算。每条主键代表一次结算，此处约束每个订单至多一份保障、一笔保障费退款和一件报案。
CREATE VIEW IF NOT EXISTS order_ledger AS
SELECT
    o.order_id, o.item_cents, o.selected, o.paid,
    CASE WHEN o.item_cents < 5000 THEN 'A 20–49.99'
         WHEN o.item_cents < 15000 THEN 'B 50–149.99'
         ELSE 'C 150–500' END AS price_band,
    p.order_id IS NOT NULL AS captured,
    COALESCE(p.issued,0) AS issued,
    COALESCE(p.issued=0,0) AS failed,
    COALESCE(p.cancelled,0) AS cancelled,
    r.order_id IS NOT NULL AS refunded,
    COALESCE(p.issued=1 AND p.cancelled=0,0) AS active,
    c.order_id IS NOT NULL AS filed,
    COALESCE(c.approved,0) AS approved,
    COALESCE(p.fee_cents,0) AS gross_cents,
    COALESCE(r.amount_cents,0) AS refund_cents,
    COALESCE(p.fee_cents,0)-COALESCE(r.amount_cents,0) AS net_cents,
    COALESCE(c.payout_cents,0) AS payout_cents
FROM checkouts o
LEFT JOIN protection p ON p.order_id=o.order_id
LEFT JOIN refunds r ON r.order_id=o.order_id
LEFT JOIN claims c ON c.order_id=o.order_id;

-- 归集后分成，避免逐单四舍五入造成小额差异。
CREATE VIEW IF NOT EXISTS settlement AS
WITH totals AS (
    SELECT COUNT(*) AS checkout,
           SUM(selected) AS selected, SUM(paid) AS paid, SUM(captured) AS captured,
           SUM(issued) AS issued, SUM(failed) AS failed, SUM(cancelled) AS cancelled,
           SUM(refunded) AS refunded, SUM(active) AS active,
           SUM(filed) AS filed, SUM(approved) AS approved,
           SUM(gross_cents) AS gross, SUM(refund_cents) AS refund,
           SUM(net_cents) AS net, SUM(payout_cents) AS payout
    FROM order_ledger
), costs AS (
    SELECT t.*,
           (net * share_bps + 5000)/10000 AS commission,
           captured*capture_cents + refunded*refund_cents + filed*service_cents AS platformCost,
           active*policy_cents + filed*review_cents AS carrierCost
    FROM totals t CROSS JOIN assumptions
)
SELECT *, commission-platformCost AS platformMargin,
       net-commission-payout-carrierCost AS carrierMargin
FROM costs;

-- 对账异常应返回 0 行。检查费率、保障费扣收、退费、保障资格及赔付上限。
CREATE VIEW IF NOT EXISTS exceptions AS
SELECT order_id, 'capture' AS reason FROM order_ledger WHERE captured <> selected*paid
UNION ALL
SELECT order_id, 'fee' FROM order_ledger
WHERE captured=1 AND gross_cents<>MAX(99,(2*item_cents+50)/100)
UNION ALL
SELECT o.order_id, 'refund' FROM order_ledger o LEFT JOIN refunds r USING(order_id)
WHERE o.refunded<>o.failed+o.cancelled
   OR (o.refunded=1 AND (o.refund_cents<>o.gross_cents
       OR r.reason<>(CASE WHEN o.failed=1 THEN 'issue_failed' ELSE 'pre_dispatch' END)))
UNION ALL
SELECT order_id, 'claim' FROM order_ledger
WHERE filed>active OR payout_cents>item_cents OR (payout_cents>0)<>approved;

-- 支付转化与保障购买是两条分支，支付率看全部结算，保障渗透率看已支付订单。
SELECT checkout, selected, paid, captured, issued, failed, cancelled, refunded, active, filed, approved,
       ROUND(100.0*paid/NULLIF(checkout,0),2) AS pay_pct,
       ROUND(100.0*captured/NULLIF(paid,0),2) AS paid_attach_pct,
       ROUND(100.0*issued/NULLIF(captured,0),2) AS issuance_pct,
       ROUND(100.0*active/NULLIF(paid,0),2) AS effective_attach_pct,
       ROUND(100.0*filed/NULLIF(active,0),2) AS claim_pct,
       ROUND(100.0*payout/NULLIF(net,0),2) AS paid_loss_pct
FROM settlement;

SELECT gross/100.0 AS gross_usd, refund/100.0 AS refund_usd, net/100.0 AS net_usd,
       commission/100.0 AS platform_revenue_usd, platformCost/100.0 AS platform_cost_usd,
       platformMargin/100.0 AS platform_contribution_usd,
       (net-commission)/100.0 AS carrier_inflow_usd, carrierCost/100.0 AS carrier_cost_usd,
       payout/100.0 AS payout_usd, carrierMargin/100.0 AS carrier_contribution_usd
FROM settlement;

SELECT reason, COUNT(*) AS refunds, SUM(amount_cents)/100.0 AS refund_usd
FROM refunds GROUP BY reason;

SELECT price_band, SUM(paid) AS paid, SUM(active) AS active, SUM(filed) AS filed,
       SUM(approved) AS approved, SUM(net_cents)/100.0 AS net_usd,
       SUM(payout_cents)/100.0 AS payout_usd,
       ROUND(100.0*SUM(payout_cents)/NULLIF(SUM(net_cents),0),2) AS paid_loss_pct
FROM order_ledger GROUP BY price_band ORDER BY price_band;

SELECT * FROM exceptions;
