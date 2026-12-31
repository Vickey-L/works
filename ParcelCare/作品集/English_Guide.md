# ParcelCare | Merchant guide and buyer FAQ

**Japan to United States · USD · PC-1.0 · Portfolio prototype**

This is a fictional service. The demo uses sample orders, evidence and tickets. It has no live connection to a merchant order system, payment processor, insurer, carrier, claims administrator or support team. No money moves, no policy is issued and no message leaves the demo. The offline assistant searches a local knowledge base and applies order rules. It cannot authorize a claim.

## Using the prototype

Use the globe menu at the top right to switch between Simplified Chinese, English and Japanese. The order, checkout selection and pricing sliders stay in place. Previous chat messages retain their original language. Open Economics to explore the embedded five-page dashboard. Rate a response and open AI tests to review this session. The optional download excludes question text, replies and order identifiers.

This presentation bundle runs offline. The separate Windows development setup uses local Qwen for constrained intent and tool selection and optional response openings. A rule check protects every action. On 32 synthetic regression cases, the original approach passed 16, improved rules passed 32 and the hybrid version passed 32. These tests do not establish an incremental benefit from the model or measure real shopper outcomes.

## Merchant guide

### Offer a clear choice at checkout

Offer protection only for a **single parcel shipped from Japan to the United States** with a merchandise amount of **$20 to $500 inclusive**. Leave the option unchecked. Show the fee separately and update the total when the buyer changes their choice. Buyers who skip protection can still contact the seller about delivery, returns or fulfillment errors. [PC01–02]

| Example checkout | Without protection | With protection |
|---|---:|---:|
| Camera | $189.00 | $189.00 |
| Shipping | $12.00 | $12.00 |
| Protection | $0.00 | $3.78 |
| **Total** | **$201.00** | **$204.78** |

The demo charges 2% of the merchandise amount, rounded to cents, with a $0.99 minimum. It adds no separate tax in this example. The maximum possible compensation for this camera is $189.00. A reviewer determines the actual outcome and amount. [PC01, PC12]

### Route exceptions to the right team

Use **Switch order (切换订单)** to explore these examples. **Advance simulation (推进流程)** represents an external system event. Buyers and chat agents would have no control over the review decision.

| Demo order | What the agent sees | Suggested reply |
|---|---|---|
| PC-1025 | Fee charged, no confirmed policy, parcel nine days past its latest estimated delivery date | “I can see the charge, but I can’t confirm a policy yet. Please keep your payment and tracking records and request a manual check now. The seller can also help trace the parcel.” |
| PC-1026 | Existing damage claim, photo unclear | “Please open your existing claim and add one clear close-up of the damaged area within seven days of the notice. You don’t need to file again.” |
| PC-1028 | Issuance failed, fee refund pending on business day two | “The $3.78 protection fee is being returned to your original payment method. Please allow an estimated three to five business days. Your merchandise order is unchanged.” |
| PC-1030 | No protection purchased, item arrived damaged | “You can still ask the seller for help. Please keep the packaging and photos so the seller can review the damage.” |

**Escalate immediately** if issuance remains pending for more than 30 minutes, a loss is reported after a charge with no confirmed policy, or records disagree. A loss or conflict warrants escalation even during the first 30 minutes. A support ticket and a claim are separate records. Never promise a payout. [PC03, PC08–10]

### Checks before a live pilot

These are proposed integration checks. The prototype simulates each handoff.

- **Checkout** — Verify that $19 and $501 are ineligible, $20 and $500 are eligible, and $39 triggers the $0.99 minimum. Confirm that declining the offer adds no fee.
- **Orders and billing** — Link the order, fee transaction, policy and tracking references. Reconcile charges against issuance and refunds. Test repeated and out-of-order notifications so they cannot trigger a second charge or refund.
- **Carrier events** — Record first pickup, latest estimated delivery, delivery scan and destination time zone separately. Test the first and last eligible day for every incident type.
- **Support and review** — Assign an owner for missing policies, overdue refunds, disputes and late filings. Route evidence through a secure claim form. Verify that buyers can reopen the original case to add evidence and that an approval stays separate from a completed payout.
- **Release review** — Confirm the final terms, partner responsibilities, privacy controls and customer wording with the responsible teams before accepting any live order.

---

## Buyer FAQ

*These answers describe the simulated PC-1.0 rules. Use only sample information in the demo.*

### When does protection begin?

Payment alone does not confirm a policy. Once the policy is issued, transit protection begins at the carrier’s first pickup. If the parcel goes missing while your charge is still unmatched to a policy, select **Human support (转人工)** immediately. Keep your payment and tracking records. [PC03]

### Can I cancel?

You can cancel an issued policy before first pickup. After pickup, voluntary cancellation is unavailable. If you cancel in time or issuance fails, the full **protection fee** goes back to your original payment method, usually within 3–5 business days. Ask support to check if it has been longer. This refund does not cancel your merchandise order. [PC04]

### Which problem should I report, and when?

Open **Protection details (保障详情)** in your order and choose **File a claim (提交报案)**. Check the prefilled order and tracking details. Use calendar days at the destination. The date in the second column is **day 0**. Both ends of each window count. [PC05–08]

| What happened? | Day 0 | File on days | What to provide |
|---|---|---|---|
| Parcel never marked delivered | Latest estimated delivery date | 7–30 | Tracking screenshot |
| Tracking says delivered, but you cannot find it | Recorded delivery date | 2–7 | Tracking screenshot and a short note on where you looked. Check the door, pickup point and household first. |
| Item damaged in transit | Delivery date | 0–7 | Photos of the outer packaging and damaged item. Keep the packaging. |

For example, if the latest estimated delivery date was June 1 and delivery was never recorded, the filing window runs from June 8 through July 1. If you miss a deadline, ask for a manual review. A late review does not guarantee acceptance.

For a delay alone, product defect, wrong item, purchase mistake, change of mind or customs duty, contact the seller or marketplace. [PC02]

### What happens after I submit?

Follow the original claim under **View claim (查看报案)**. If asked for more evidence, select **Add evidence (补交材料)** within seven days of the notice. If you cannot provide the requested material, contact support. Ask for a manual review if you disagree with the result. [PC08–10]

Approval and payment are separate steps. Compensation cannot exceed the amount paid for the merchandise in this parcel. Shipping and taxes are excluded. [PC10, PC12]

### What should I keep out of chat?

Never send identity documents, card numbers or verification codes. Submit requested evidence only through the claim form and hide unrelated addresses and phone numbers. In this demo, select the sample materials provided. [PC11]

