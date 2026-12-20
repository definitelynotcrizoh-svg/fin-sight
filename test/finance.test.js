import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { ratio, growth, metrics, analyze, scenario, validateDataset, toCSV } from '../src/finance.js';

const dataset = JSON.parse(await readFile(new URL('../data/financials.json', import.meta.url), 'utf8'));
const near = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-10, `${actual} != ${expected}`);

test('packaged data has nine valid, sourced annual records', () => {
  assert.equal(validateDataset(dataset), dataset);
  assert.equal(dataset.companies.flatMap(company => company.financials).length, 9);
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
  assert.equal(csv.split('\r\n').length, 10);
  assert.ok(csv.includes('"\'=SUM(1,2) ""Company"""'));
  assert.ok(csv.includes('"VND billion"'));
  assert.ok(csv.includes('https://file.hoaphat.com.vn/'));
  assert.ok(!csv.includes('NaN') && !csv.includes('Infinity'));
});

test('FY2025 filings and detailed lines reconcile within rounding', () => {
  const totals = {FPT:[70113,11232,88142,10136], VNM:[63646,9414,53312,8668], HPG:[156116,15515,257899,17366]};
  for (const company of dataset.companies.filter(c=>c.financials.length)) {
    const r = analyze(company, 2025);
    assert.deepEqual([r.revenue, r.netProfit, r.assets, r.operatingCashFlow], totals[company.ticker]);
    for(const item of company.financials) {
      assert.ok(Math.abs(item.sales - item.deductions - item.revenue) <= 1);
      assert.ok(Math.abs(item.revenue - item.cost - item.grossProfit) <= 1);
      assert.ok(item.dividends <= 0 && item.capex <= 0);
    }
  }
});
test('cash flow and working capital use signed amounts', () => {
  const r = analyze(dataset.companies.find(c => c.ticker === 'HPG'), 2025);
  assert.equal(r.freeCashFlow, -8382);
  assert.equal(r.workingCapital, 9473);
});
test('old nine-field imports remain valid and unavailable detail stays missing', () => {
  const copy = structuredClone(dataset);
  const r = copy.companies[0].financials[0];
  delete r.capex;
  assert.equal(analyze(validateDataset(copy).companies[0], 2023).freeCashFlow, null);
  r.capex = 'bad';
  assert.throws(() => validateDataset(copy));
});
test('scenario compounds revenue and keeps forecasts separate from source data', () => {
  const base = {year:2025,revenue:100};
  const forecast = scenario(base,10,20);
  assert.equal(forecast[2].year,2028);
  near(forecast[2].revenue,133.1);
  near(forecast[2].netProfit,26.62);
  assert.equal(base.revenue,100);
  assert.throws(() => scenario(base,Infinity,2));
  assert.throws(() => scenario(base,0,-110));
});
test('selected-year export retains calculations from the preceding year', () => {
  const csv = toCSV([dataset.companies[0]], 2025);
  assert.equal(csv.split('\r\n').length,2);
  assert.ok(csv.includes(String((70113-62849)/62849)));
  assert.ok(csv.includes('"freeCashFlow"'));
});
