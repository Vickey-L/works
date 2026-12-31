-- ParcelCare | 11 项经营分析与交叉检查。运行 simulate.py 后，连接 parcelcare.sqlite 执行。
-- 除各查询按需换算至美元外，源表金额均为美分。


-- 01 | 勾选和支付是两个条件
-- 目标 按先勾选、后支付两个字段分组，分别输出是否勾选、是否支付和结算数。四种组合各有多少笔？
-- 解读 有 703 次选了保障却没付钱，有 6,848 笔支付却没选保障。只有 1 和 1 的交集在模拟器中会写入 protection。两者在生成时独立抽取，无法据此衡量展示保障对支付的影响。
SELECT selected, paid, COUNT(*) AS checkouts
FROM checkouts
GROUP BY selected, paid
ORDER BY selected, paid;

-- 02 | 还原五笔订单
-- 目标 查 SIM-00002、00239、00282、00318、04649，按单号输出商品价、扣费标记、出单、退保、净保障费、退款原因、报案类型与赔款。金额用美元。
-- 解读 00002 支付但没买保障。00239 扣了 1.69 又因出单失败退回。00282 按最低价收 0.99，丢件赔 26.62。00318 出单后退保。04649 破损商品 155.07，赔一半并按美分四舍五入，赔 77.54。
SELECT o.order_id, o.item_cents / 100.0 AS item_usd,
       p.order_id IS NOT NULL AS captured, p.issued, p.cancelled,
       (COALESCE(p.fee_cents, 0) - COALESCE(r.amount_cents, 0)) / 100.0 AS net_usd,
       r.reason, c.kind, COALESCE(c.payout_cents, 0) / 100.0 AS payout_usd
FROM checkouts AS o
LEFT JOIN protection AS p USING (order_id)
LEFT JOIN refunds AS r USING (order_id)
LEFT JOIN claims AS c USING (order_id)
WHERE o.order_id IN ('SIM-00002','SIM-00239','SIM-00282','SIM-00318','SIM-04649')
ORDER BY o.order_id;

-- 03 | 从原始表还原扣费与留存
-- 目标 不依赖已有视图，从 checkouts 和 protection 得到支付数、扣费数、出单失败数、退保数及留存数。只返回一行。
-- 解读 COUNT(*) 会把所有结算都数进去。不要把 COALESCE(issued,0)=0 当出单失败，因为未购买的人也会满足。这里 issued 为 NULL 的比较不会进入 THEN。2,116 − 47 − 37 = 2,032。
WITH detail AS (
  SELECT o.paid, p.order_id AS charged_id, p.issued, p.cancelled
  FROM checkouts AS o
  LEFT JOIN protection AS p ON p.order_id = o.order_id
)
SELECT SUM(paid) AS paid,
       COUNT(charged_id) AS captured,
       SUM(CASE WHEN issued = 0 THEN 1 ELSE 0 END) AS failed,
       SUM(CASE WHEN cancelled = 1 THEN 1 ELSE 0 END) AS cancelled,
       SUM(CASE WHEN issued = 1 AND cancelled = 0 THEN 1 ELSE 0 END) AS kept
FROM detail;

-- 04 | 解释相差的 0.94 个百分点
-- 目标 用 order_ledger 依次求保障扣费占比、有效渗透率、两者相差的百分点、保障费退款率。保留两位小数。
-- 解读 84 ÷ 8,964 是约 0.94 个百分点，84 ÷ 2,116 才是约 3.97% 的退款率。100.0 避免整数相除截断，NULLIF 处理分母为 0 时的未定义结果。
SELECT ROUND(100.0 * SUM(captured) / NULLIF(SUM(paid),0),2) AS charge_pct,
       ROUND(100.0 * SUM(active) / NULLIF(SUM(paid),0),2) AS kept_pct,
       ROUND(100.0 * (SUM(captured)-SUM(active)) / NULLIF(SUM(paid),0),2) AS gap_pp,
       ROUND(100.0 * SUM(refunded) / NULLIF(SUM(captured),0),2) AS refund_pct
FROM order_ledger;

-- 05 | 按退款原因拆数量和金额
-- 目标 按原因返回退款原因、笔数、总退款美元和平均每笔退款美元，按原因排序，金额保留两位。
-- 解读 出单失败 47 笔退回 130.03 美元，主动退保 37 笔退回 128.91 美元。两类退款金额接近。先查出单异常和到账情况，再抽样了解主动退保动机。不能凭退款结果猜原因。
SELECT reason, COUNT(*) AS n,
       ROUND(SUM(amount_cents)/100.0,2) AS refund_usd,
       ROUND(AVG(amount_cents)/100.0,2) AS avg_usd
FROM refunds
GROUP BY reason
ORDER BY reason;

-- 06 | 区分三种率
-- 目标 依次计算报案率、审核通过率、按金额的赔付率、每笔获批平均赔款美元，均保留两位小数。
-- 解读 报案 39/2,032，审核通过 29/39。赔付率是赔款与净保障费的比。审核通过率很高和报案件数很少可以同时成立。本账本的报案都已结案。
SELECT ROUND(100.0*SUM(filed)/NULLIF(SUM(active),0),2) AS claim_pct,
       ROUND(100.0*SUM(approved)/NULLIF(SUM(filed),0),2) AS approve_pct,
       ROUND(100.0*SUM(payout_cents)/NULLIF(SUM(net_cents),0),2) AS loss_pct,
       ROUND(SUM(payout_cents)/100.0/NULLIF(SUM(approved),0),2) AS avg_paid_usd
FROM order_ledger;

-- 07 | 哪个价格段值得复核
-- 目标 按价格段输出档位、留存、报案、通过、赔款美元、报案率、赔付率与占全部赔款的比例，按档位排序，百分比保留两位。
-- 解读 最高价档只占留存的 24.31%，却占赔款的 67.32%。该档报案率 2.23%，还低于最低档的 2.43%。高价档只有 9 笔获批，先看件均损失和样本量，避免直接推断出险概率。
WITH bands AS (
  SELECT price_band, SUM(active) AS kept, SUM(filed) AS filed,
         SUM(approved) AS approved, SUM(net_cents) AS net, SUM(payout_cents) AS payout
  FROM order_ledger GROUP BY price_band
)
SELECT price_band, kept, filed, approved, payout/100.0 AS payout_usd,
       ROUND(100.0*filed/NULLIF(kept,0),2) AS claim_pct,
       ROUND(100.0*payout/NULLIF(net,0),2) AS loss_pct,
       ROUND(100.0*payout/NULLIF(SUM(payout) OVER (),0),2) AS payout_share_pct
FROM bands ORDER BY price_band;

-- 08 | 重算双方贡献
-- 目标 用 settlement 的数量和金额结合 assumptions 重算净费、佣金、平台成本、承保成本、平台贡献、承保方贡献，每项用美元。
-- 解读 净保障费减赔款与双方成本等于双方贡献之和。佣金在双方之间转移，合计时不能多扣一次。把分成提高十个百分点不会凭空增加项目总贡献。
WITH calc AS (
  SELECT net, payout, (net*share_bps+5000)/10000 AS rev,
         captured*capture_cents + refunded*refund_cents + filed*service_cents AS pcost,
         active*policy_cents + filed*review_cents AS ccost
  FROM settlement CROSS JOIN assumptions
)
SELECT net/100.0 AS net_usd, rev/100.0 AS commission,
       pcost/100.0 AS p_cost, ccost/100.0 AS c_cost,
       (rev-pcost)/100.0 AS platform, (net-rev-payout-ccost)/100.0 AS carrier
FROM calc;

-- 09 | 找到合作分成的临界值
-- 目标 比较分成 15%、25%、35% 时的平台贡献、承保方贡献、合计贡献，再列出同一笔账下的分成上限百分数，保留两位。
-- 解读 合计始终为 1,638.43 美元。上限约 32.26%，是连续比例估值，实际分账存在一美分取整。35% 时承保方已经转负。三个情景不能相加。
WITH rates(pct) AS (VALUES(15),(25),(35)),
calc AS (
  SELECT pct,net,payout,platformCost,carrierCost,(net*pct+50)/100 AS rev
  FROM settlement CROSS JOIN rates
)
SELECT pct, (rev-platformCost)/100.0 AS platform,
       (net-rev-payout-carrierCost)/100.0 AS carrier,
       (net-payout-platformCost-carrierCost)/100.0 AS total,
       ROUND(100.0*(net-payout-carrierCost)/NULLIF(net,0),2) AS share_limit_pct
FROM calc ORDER BY pct;

-- 10 | 核查压力情景能否落到原订单
-- 目标 用获批订单求件数、原始赔款、商品实付合计、赔款放大 20% 后的金额和超出商品总上限的金额。金额均为美元。
-- 解读 29 笔获批订单合计 4,225.87 美元，压力后赔款 4,340.22 美元，超过这批订单商品价值 114.35 美元。总额冲击只能用来做敏感性分析。逐笔可行性要重抽出险订单。
WITH paid_claims AS (
  SELECT COUNT(*) AS n, SUM(payout_cents) AS paid, SUM(item_cents) AS cap
  FROM order_ledger WHERE approved=1
)
SELECT n, paid/100.0 AS original, cap/100.0 AS cap_usd,
       ((paid*120+50)/100)/100.0 AS shocked,
       ((paid*120+50)/100-cap)/100.0 AS excess_usd
FROM paid_claims;

-- 11 | 证明账本内部一致
-- 目标 分别输出扣费勾选矛盾数、退款状态矛盾数、违规赔款数和订单去重前后的行数差。
-- 解读 四项为零。项目原始 exceptions 视图还检查费用公式、退款金额与原因。可另外运行 SELECT * FROM exceptions 看原始明细。校验通过只能说明内部自洽，不能证明模拟假设符合真实业务。
SELECT SUM(CASE WHEN captured <> selected * paid THEN 1 ELSE 0 END) AS bad_capture,
       SUM(CASE WHEN refunded <> failed + cancelled THEN 1 ELSE 0 END) AS bad_refund,
       SUM(CASE WHEN filed>active OR payout_cents>item_cents
                       OR (payout_cents>0)<>approved THEN 1 ELSE 0 END) AS bad_claim,
       COUNT(*)-COUNT(DISTINCT order_id) AS duplicated
FROM order_ledger;
