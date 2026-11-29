const test = require('node:test');
const assert = require('node:assert/strict');

const pricing = require('../lib/pricing');
const invoice = require('../lib/invoice');
const reports = require('../lib/reports');

test('CORRECT BEHAVIOUR: invoice figures match the billed totals and GST breakdown', () => {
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

  assert.equal(printed.subtotal, billed.subtotal);
  assert.equal(printed.discount, billed.discount);
  assert.equal(printed.tax, billed.tax);
  assert.equal(printed.cgst, billed.cgst);
  assert.equal(printed.sgst, billed.sgst);
  assert.equal(printed.total, billed.total);
  assert.deepEqual(printed.rows.map((row) => row.gstPercent), [5, 18]);
  assert.deepEqual(printed.rows.map((row) => row.lineTax), [5, 18]);
});

test('invoice uses the same HSN GST slabs as billing', () => {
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
  assert.equal(printed.tax, 23);
  assert.equal(printed.total, 223);
  assert.deepEqual(printed.rows.map((row) => row.gstPercent), [5, 18]);
});

test('invoice applies a coupon before GST like billing', () => {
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
  assert.equal(printed.discount, 100);
  assert.equal(printed.tax, 45);
  assert.equal(printed.total, 945);
});

test('GST reconciliation matches invoice and billing figures for an in-memory order', () => {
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
  assert.equal(reconciliation.mismatchCount, 0);
  assert.equal(reconciliation.totalDelta, 0);
  assert.equal(reconciliation.rows[0].ledgerTax, 5);
  assert.equal(reconciliation.rows[0].invoiceTax, 5);
  assert.equal(reconciliation.rows[0].ledgerTotal, 105);
  assert.equal(reconciliation.rows[0].invoiceTotal, 105);
  assert.equal(reconciliation.rows[0].delta, 0);
  assert.equal(reconciliation.rows[0].matched, true);
});
