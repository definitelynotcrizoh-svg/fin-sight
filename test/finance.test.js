import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { ratio, growth, metrics, analyze, validateDataset, toCSV } from '../src/finance.js';

const dataset = JSON.parse(await readFile(new URL('../data/financials.json', import.meta.url), 'utf8'));
const near = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-10, `${actual} != ${expected}`);

test('packaged data has six valid, sourced annual records', () => {
  assert.equal(validateDataset(dataset), dataset);
  assert.equal(dataset.companies.flatMap(company => company.financials).length, 6);
});
test('FPT 2024 ratios use net revenue and average consolidated balances', () => {
  const row = analyze(dataset.companies.find(company => company.ticker === 'FPT'), 2024);
  near(row.revenueGrowth, (62849 - 52618) / 52618);
  near(row.netMargin, 9427 / 62849);
  near(row.roe, 9427 / ((35728 + 29933) / 2));
  near(row.roa, 9427 / ((72000 + 60283) / 2));
  near(row.currentRatio, 45536 / 34836);
});
test('no prior year means unavailable growth and average-balance returns', () => {
  const row = analyze(dataset.companies[0], 2023);
  assert.equal(row.revenueGrowth, null);
  assert.equal(row.roa, null);
  assert.equal(row.roe, null);
  assert.notEqual(row.netMargin, null);
  assert.equal(analyze(dataset.companies[0], 2022), null);
});
test('nonconsecutive years are not silently used as the previous year', () => {
  const row = metrics({ year: 2024, revenue: 150, netProfit: 20, assets: 200, equity: 100 },
    { year: 2022, revenue: 100, assets: 100, equity: 50 });
  assert.equal(row.revenueGrowth, null);
  assert.equal(row.roe, null);
});
test('zero, negative and missing denominators do not produce Infinity or misleading ratios', () => {
  for (const denominator of [0, -10, undefined, null, NaN, Infinity]) assert.equal(ratio(10, denominator), null);
  assert.equal(growth(100, 0), null);
  assert.equal(growth(100, -50), null);
  near(ratio(-20, 100), -0.2);
  near(growth(0, 100), -1);
});
test('ROE rejects nonpositive opening or closing equity', () => {
  assert.equal(metrics({ year: 2024, equity: 150, netProfit: 10 }, { year: 2023, equity: -50 }).roe, null);
});
test('source-specific mapping uses audited statement lines, not summary-table alternatives', () => {
  const hpg = dataset.companies.find(company => company.ticker === 'HPG');
  assert.equal(analyze(hpg, 2023).operatingCashFlow, 8643);
  assert.equal(analyze(hpg, 2024).currentAssets, 86674);
  const vnm = analyze(dataset.companies.find(company => company.ticker === 'VNM'), 2024);
  assert.equal(vnm.assets, 55049); // VAS, not IFRS's 56,993.
  assert.equal(vnm.operatingCashFlow, 9686);
  assert.equal(analyze(dataset.companies[0], 2024).grossProfit, 23698);
});
test('import rejects mixed accounting bases, unbalanced statements and unsafe source links', () => {
  for (const change of [
    data => { data.accountingBasis = 'IFRS'; },
    data => { data.companies[0].financials[0].assets += 100; },
    data => { data.companies[0].financials[0].sources[0].url = 'javascript:alert(1)'; },
    data => { data.companies[0].financials[0].revenue = '52618'; },
    data => { data.companies[0].financials[0].currentAssets = 1e8; },
    data => { data.companies[0].financials[0].netProfit = NaN; },
    data => { data.companies[0].financials.push(data.companies[0].financials[0]); },
    data => { data.companies.push(data.companies[0]); },
    data => { data.companies[0].financials[0].sources = []; }
  ]) {
    const copy = structuredClone(dataset); change(copy);
    assert.throws(() => validateDataset(copy));
  }
});
test('CSV includes all company-years, source URLs, escaped quotes and literal formula-like names', () => {
  const copy = structuredClone(dataset);
  copy.companies[0].name = '=SUM(1,2) "Company"';
  const csv = toCSV(copy.companies);
  assert.equal(csv.split('\r\n').length, 7);
  assert.ok(csv.includes('"\'=SUM(1,2) ""Company"""'));
  assert.ok(csv.includes('"VND billion"'));
  assert.ok(csv.includes('https://file.hoaphat.com.vn/'));
  assert.ok(!csv.includes('NaN') && !csv.includes('Infinity'));
});
