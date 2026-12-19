import type { Order } from "@/types/store";
import { formatDate, formatDateTime, formatINR } from "./format";

function escapeHtml(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

/**
 * Generates a self-contained, print-ready HTML invoice matching VYBE's
 * fitting-room ledger design. Opens cleanly in any browser or prints to PDF.
 */
export function buildReceiptHtml(order: Order): string {
  const placedOn = formatDateTime(order.createdAt);
  const etaDate = formatDate(order.estimatedDelivery);
  const invoiceNumber = `INV-${order.orderId}`;

  // Illustrative GST breakdown (inclusive inside selling price)
  const taxableValue = Math.round(order.breakdown.amountPayable / 1.12);
  const gstTotal = order.breakdown.amountPayable - taxableValue;
  const cgst = Math.floor(gstTotal / 2);
  const sgst = gstTotal - cgst;

  const itemRows = order.items
    .map((item, idx) => {
      const lineMrp = item.mrp * item.quantity;
      const lineTotal = item.price * item.quantity;
      const lineDiscount = Math.max(0, lineMrp - lineTotal);
      return `
        <tr>
          <td class="num">${String(idx + 1).padStart(2, "0")}</td>
          <td>
            <div class="item-name">${escapeHtml(item.name)}</div>
            <div class="item-meta">${escapeHtml(item.brand)} · ${escapeHtml(item.category)} · Variant: ${escapeHtml(item.variantLabel)}</div>
          </td>
          <td class="num">${item.quantity}</td>
          <td class="right muted">${formatINR(item.mrp)}</td>
          <td class="right muted">${lineDiscount > 0 ? "−" + formatINR(lineDiscount) : "—"}</td>
          <td class="right strong">${formatINR(lineTotal)}</td>
        </tr>`;
    })
    .join("");

  const couponRow = order.appliedCouponCode
    ? `
      <tr>
        <td>Coupon applied <span class="mono">(${escapeHtml(order.appliedCouponCode)})</span></td>
        <td class="right">${
          order.breakdown.shippingWaivedByCoupon
            ? "Free delivery"
            : order.breakdown.couponDiscount > 0
              ? "−" + formatINR(order.breakdown.couponDiscount)
              : "—"
        }</td>
      </tr>`
    : "";

  const maskedPhone =
    order.address.phone.length >= 10
      ? `+91 ${order.address.phone.slice(0, 2)}xxxxxx${order.address.phone.slice(-2)}`
      : `+91 ${order.address.phone}`;

  const paidLabel =
    order.payment.method === "cod" ? "CASH ON DELIVERY" : "PAID IN FULL";

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>VYBE Invoice — ${escapeHtml(order.orderId)}</title>
  <style>
    :root {
      --ink: #252323;
      --slate: #70798c;
      --cream: #f5f1ed;
      --sand: #dad2bc;
      --taupe: #a99985;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      padding: 32px 16px;
      background: #ebe5d9;
      color: var(--ink);
      font-family: Georgia, "Times New Roman", serif;
      font-variant-numeric: tabular-nums;
      line-height: 1.5;
    }
    .mono { font-family: "Courier New", Courier, monospace; }
    .sheet {
      max-width: 760px;
      margin: 0 auto;
      background: var(--cream);
      border: 1px solid var(--taupe);
      padding: 40px 44px;
      box-shadow: 0 10px 30px rgba(37, 35, 35, 0.08);
    }
    .toolbar {
      max-width: 760px;
      margin: 0 auto 14px;
      display: flex;
      justify-content: flex-end;
      gap: 10px;
    }
    .print-btn {
      background: var(--ink);
      color: var(--cream);
      border: none;
      padding: 9px 18px;
      font-family: "Courier New", monospace;
      font-size: 12px;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      cursor: pointer;
    }
    .top {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 20px;
      padding-bottom: 22px;
      border-bottom: 1.5px solid var(--ink);
    }
    .brand {
      font-size: 32px;
      font-weight: 700;
      letter-spacing: -0.02em;
      line-height: 1;
    }
    .brand i { font-style: italic; font-weight: 500; }
    .tagline {
      margin-top: 6px;
      font-family: "Courier New", monospace;
      font-size: 10px;
      letter-spacing: 0.14em;
      text-transform: uppercase;
      color: var(--slate);
    }
    .stamp {
      display: inline-block;
      border: 1.5px solid var(--ink);
      padding: 5px 12px;
      font-family: "Courier New", monospace;
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.12em;
      text-transform: uppercase;
    }
    .inv-meta {
      text-align: right;
      font-size: 12px;
      color: var(--slate);
      margin-top: 8px;
    }
    .inv-meta strong { color: var(--ink); }
    .grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 24px;
      padding: 22px 0;
      border-bottom: 1px solid var(--taupe);
      font-size: 13px;
    }
    .label {
      font-family: "Courier New", monospace;
      font-size: 10px;
      letter-spacing: 0.12em;
      text-transform: uppercase;
      color: var(--slate);
      margin-bottom: 6px;
    }
    table.items {
      width: 100%;
      border-collapse: collapse;
      margin-top: 18px;
      font-size: 13px;
    }
    table.items th {
      text-align: left;
      font-family: "Courier New", monospace;
      font-size: 10px;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      color: var(--slate);
      border-bottom: 1px solid var(--ink);
      padding: 10px 6px;
    }
    table.items td {
      padding: 12px 6px;
      border-bottom: 1px dashed var(--taupe);
      vertical-align: top;
    }
    .item-name { font-weight: 600; color: var(--ink); }
    .item-meta { font-size: 11.5px; color: var(--slate); margin-top: 2px; }
    .num { font-family: "Courier New", monospace; font-size: 12px; text-align: center; width: 42px; }
    .right { text-align: right; white-space: nowrap; }
    .muted { color: var(--slate); }
    .strong { font-weight: 700; }
    .totals-wrap {
      display: flex;
      justify-content: flex-end;
      margin-top: 20px;
    }
    table.totals {
      width: 320px;
      border-collapse: collapse;
      font-size: 13px;
    }
    table.totals td {
      padding: 6px 0;
      border-bottom: 1px dashed var(--taupe);
    }
    table.totals tr.grand td {
      border-bottom: none;
      border-top: 1.5px solid var(--ink);
      padding-top: 12px;
      font-size: 16px;
      font-weight: 700;
    }
    .savings {
      margin-top: 14px;
      background: var(--sand);
      padding: 10px 14px;
      font-size: 12.5px;
      display: flex;
      justify-content: space-between;
    }
    .tax-note {
      margin-top: 18px;
      padding-top: 14px;
      border-top: 1px solid var(--taupe);
      font-size: 11px;
      color: var(--slate);
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      gap: 8px;
    }
    .foot {
      margin-top: 28px;
      padding-top: 16px;
      border-top: 1px solid var(--ink);
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      gap: 10px;
      font-size: 11.5px;
      color: var(--slate);
    }
    @media (max-width: 600px) {
      .sheet { padding: 24px 18px; }
      .grid { grid-template-columns: 1fr; gap: 16px; }
      .top { flex-direction: column; }
      .inv-meta { text-align: left; }
      table.totals { width: 100%; }
    }
    @media print {
      body { background: #ffffff; padding: 0; }
      .toolbar { display: none; }
      .sheet { border: none; box-shadow: none; padding: 20px; }
    }
  </style>
</head>
<body>
  <div class="toolbar">
    <button class="print-btn" onclick="window.print()">Print / Save as PDF</button>
  </div>

  <div class="sheet">
    <div class="top">
      <div>
        <div class="brand">VY<i>BE</i></div>
        <div class="tagline">Wear your frequency · Tax Invoice</div>
      </div>
      <div>
        <div style="text-align:right">
          <span class="stamp">${paidLabel}</span>
        </div>
        <div class="inv-meta">
          <div>Invoice: <strong class="mono">${escapeHtml(invoiceNumber)}</strong></div>
          <div>Order ID: <strong class="mono">${escapeHtml(order.orderId)}</strong></div>
          <div>Date: <strong>${escapeHtml(placedOn)}</strong></div>
        </div>
      </div>
    </div>

    <div class="grid">
      <div>
        <div class="label">Billed &amp; Shipped To</div>
        <div><strong>${escapeHtml(order.address.fullName)}</strong> <span class="mono" style="font-size:10px;color:#70798c">[${escapeHtml(order.address.tag)}]</span></div>
        <div>${escapeHtml(order.address.line1)}</div>
        ${order.address.line2 ? `<div>${escapeHtml(order.address.line2)}</div>` : ""}
        <div>${escapeHtml(order.address.city)}, ${escapeHtml(order.address.state)} — ${escapeHtml(order.address.pincode)}</div>
        <div>${escapeHtml(maskedPhone)}</div>
      </div>
      <div>
        <div class="label">Payment &amp; Delivery</div>
        <div>Method: <strong>${escapeHtml(order.payment.label)}</strong></div>
        <div>Est. Delivery: <strong>${escapeHtml(etaDate)}</strong></div>
        <div>Window: ${escapeHtml(order.deliverySlot)}</div>
        <div style="margin-top:6px">Seller: <strong>VYBE Studio (Demo)</strong></div>
        <div style="color:#70798c;font-size:11.5px">Bandra West, Mumbai 400050</div>
      </div>
    </div>

    <table class="items">
      <thead>
        <tr>
          <th class="num">#</th>
          <th>Item Description</th>
          <th class="num">Qty</th>
          <th class="right">MRP</th>
          <th class="right">Discount</th>
          <th class="right">Amount</th>
        </tr>
      </thead>
      <tbody>
        ${itemRows}
      </tbody>
    </table>

    <div class="totals-wrap">
      <table class="totals">
        <tr>
          <td>Total MRP (${order.breakdown.itemCount} item${order.breakdown.itemCount === 1 ? "" : "s"})</td>
          <td class="right">${formatINR(order.breakdown.totalMrp)}</td>
        </tr>
        <tr>
          <td>Discount on MRP</td>
          <td class="right">−${formatINR(order.breakdown.productDiscount)}</td>
        </tr>
        ${couponRow}
        <tr>
          <td>Delivery charge</td>
          <td class="right">${order.breakdown.deliveryFee === 0 ? "Free" : formatINR(order.breakdown.deliveryFee)}</td>
        </tr>
        <tr class="grand">
          <td>${order.payment.method === "cod" ? "Amount due" : "Amount paid"}</td>
          <td class="right">${formatINR(order.breakdown.amountPayable)}</td>
        </tr>
      </table>
    </div>

    ${
      order.breakdown.totalSavings > 0
        ? `<div class="savings">
            <span>Total savings on this order</span>
            <strong>${formatINR(order.breakdown.totalSavings)}</strong>
          </div>`
        : ""
    }

    <div class="tax-note">
      <span>Taxable value: ${formatINR(taxableValue)} · CGST (6%): ${formatINR(cgst)} · SGST (6%): ${formatINR(sgst)} (inclusive)</span>
      <span class="mono">MOCK RECEIPT — NO REAL CHARGE</span>
    </div>

    <div class="foot">
      <span>Thank you for styling with <strong>VYBE</strong>.</span>
      <span>Style what you own. Discover what you need.</span>
    </div>
  </div>
</body>
</html>`;
}
