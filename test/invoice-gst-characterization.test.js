const test = require('node:test');
const assert = require('node:assert/strict');

const pricing = require('../lib/pricing');
const invoice = require('../lib/invoice');
const reports = require('../lib/reports');

test('CURRENT BEHAVIOUR: billing uses each item HSN slab, but invoice falls back to the default GST rate', () => {
  const items = [
    {
      id: 1,
      sku: 'RICE-1',
      name: 'Rice',
      hsn: '1006',
      price: 100,
      qty: 1
    },
    {
      id: 2,
      sku: 'TEA-1',
      name: 'Packaged tea',
      hsn: '0902',
      price: 100,
      qty: 1
    }
  ];

  const billed = pricing.computeTotals(items, '');
  const printed = invoice.computeInvoiceFigures({ items, coupon: '' });

  assert.equal(billed.subtotal, 200);
  assert.equal(billed.tax, 23);
  assert.equal(billed.total, 223);
  assert.deepEqual(billed.lines.map((line) => line.gstPercent), [5, 18]);

  assert.equal(printed.subtotal, 200);
  assert.equal(printed.tax, 36);
  assert.equal(printed.total, 236);
  assert.deepEqual(printed.rows.map((row) => row.gstPercent), [18, 18]);
});

test('CURRENT BEHAVIOUR: billing applies a coupon before GST, while invoice discounts subtotal plus GST', () => {
  const items = [
    {
      id: 1,
      sku: 'RICE-1',
      name: 'Rice',
      hsn: '1006',
      price: 100,
      qty: 10
    }
  ];

  const billed = pricing.computeTotals(items, 'SAVE10');
  const printed = invoice.computeInvoiceFigures({ items, coupon: 'SAVE10' });

  assert.equal(billed.subtotal, 1000);
  assert.equal(billed.discount, 100);
  assert.equal(billed.tax, 45);
  assert.equal(billed.total, 945);

  assert.equal(printed.subtotal, 1000);
  assert.equal(printed.discount, 118);
  assert.equal(printed.tax, 180);
  assert.equal(printed.total, 1062);
});

test('CURRENT BEHAVIOUR: GST reconciliation reports the invoice/billing mismatch from an in-memory order', () => {
  const items = [
    {
      id: 1,
      sku: 'RICE-1',
      name: 'Rice',
      hsn: '1006',
      price: 100,
      qty: 1
    }
  ];
  const billed = pricing.computeTotals(items, '');
  const db = {
    orders: [
      {
        id: 1001,
        date: '28/11/2026',
        customer: 'Walk-in',
        coupon: '',
        status: 'completed',
        subtotal: billed.subtotal,
        discount: billed.discount,
        tax: billed.tax,
        total: billed.total,
        items
      }
    ]
  };

  const reconciliation = reports.getGstReconciliation(db);

  assert.equal(reconciliation.totalChecked, 1);
  assert.equal(reconciliation.mismatchCount, 1);
  assert.equal(reconciliation.totalDelta, 13);
  assert.equal(reconciliation.rows[0].ledgerTax, 5);
  assert.equal(reconciliation.rows[0].invoiceTax, 18);
  assert.equal(reconciliation.rows[0].ledgerTotal, 105);
  assert.equal(reconciliation.rows[0].invoiceTotal, 118);
  assert.equal(reconciliation.rows[0].delta, 13);
  assert.equal(reconciliation.rows[0].matched, false);
});
