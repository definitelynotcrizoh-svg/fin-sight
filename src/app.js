import { analyze, annualRows, toCSV, validateDataset } from './finance.js';
import packagedData from '../data/financials.json' with { type: 'json' };

const $ = id => document.getElementById(id);
// Escape all imported text before inserting markup. Source URLs are validated as HTTPS.
const escape = value => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
const number = value => value == null ? '—' : new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 }).format(value);
const percent = value => value == null ? '—' : `${(value * 100).toFixed(1)}%`;
const multiple = value => value == null ? '—' : `${value.toFixed(2)}×`;
let data;
let original;
let custom = false;

function notice(text, error = false) {
  $('message').textContent = text;
  $('message').classList.toggle('error', error);
  $('message').hidden = false;
}

function sourcesHTML(sources) {
  return sources.map(source => `<a href="${escape(source.url)}" target="_blank" rel="noopener noreferrer">${escape(source.label)} ↗</a>`).join('');
}

function populate() {
  $('company').innerHTML = data.companies.map(company => `<option value="${escape(company.ticker)}">${escape(company.ticker)} · ${escape(company.name)}</option>`).join('');
  const years = [...new Set(data.companies.flatMap(company => company.financials.map(row => row.year)))].sort((a, b) => b - a);
  $('compare-year').innerHTML = years.map(year => `<option>${year}</option>`).join('');
  $('dataset-badge').textContent = `${custom ? 'Custom data' : 'Annual reports'} · ${years.at(-1)}–${years[0]}`;
  $('coverage').textContent = `${data.companies.length} companies · ${data.companies.reduce((sum, company) => sum + company.financials.length, 0)} annual records · ${years.at(-1)}–${years[0]} · ${custom ? 'User-provided data, not independently verified' : 'Consolidated VAS statements'}.`;
  $('source-cards').innerHTML = data.companies.map(company => `<article class="panel source-card"><div class="eyebrow">${escape(company.sector)}</div><h3>${escape(company.ticker)} · ${escape(company.name)}</h3>${annualRows(company).reverse().map(row => `<div class="year-sources"><strong>FY ${row.year}</strong>${sourcesHTML(row.sources)}</div>`).join('')}</article>`).join('');
  selectCompany();
  renderComparison();
  $('loading').hidden = true;
  switchView();
}

function selectCompany() {
  const company = data.companies.find(item => item.ticker === $('company').value);
  const oldYear = Number($('year').value);
  const years = annualRows(company).reverse().map(row => row.year);
  $('year').innerHTML = years.map(year => `<option>${year}</option>`).join('');
  if (years.includes(oldYear)) $('year').value = oldYear;
  renderOverview();
}

function changeBadge(value) {
  return value == null ? '<span class="muted">Prior year unavailable</span>' : `<span class="change ${value < 0 ? 'negative' : ''}">${value >= 0 ? '+' : ''}${percent(value)}</span><span>vs previous year</span>`;
}

function renderOverview() {
  const company = data.companies.find(item => item.ticker === $('company').value);
  const year = Number($('year').value);
  const row = analyze(company, year);
  $('company-heading').innerHTML = `<div class="ticker-icon">${escape(company.ticker)}</div><div><h2>${escape(company.name)}</h2><p>${escape(company.sector)} · Vietnam · ${custom ? 'Custom dataset' : 'HOSE'}</p></div><span class="small-tag">FY ${year} · CONSOLIDATED</span>`;
  const cards = [
    ['Net revenue', number(row.revenue), 'VND billion', changeBadge(row.revenueGrowth)],
    ['Net profit', number(row.netProfit), 'VND billion · after tax', changeBadge(row.profitGrowth)],
    ['Net profit margin', percent(row.netMargin), 'profit / net revenue', 'A measure of profitability'],
    ['Return on equity', percent(row.roe), 'profit / average total equity', row.roe == null ? 'Needs positive equity & prior year' : 'Uses average annual equity']
  ];
  $('kpis').innerHTML = cards.map(([label, value, unit, bottom]) => `<article class="kpi"><div class="kpi-label">${label}</div><div class="kpi-value">${value}</div><div class="kpi-unit">${unit}</div><div class="kpi-bottom">${bottom}</div></article>`).join('');
  drawChart(annualRows(company).filter(item => item.year <= year).slice(-5));
  const growthText = row.revenueGrowth == null ? 'Add the immediately preceding year to calculate revenue growth.' : `Net revenue ${row.revenueGrowth >= 0 ? 'grew' : 'fell'} <strong>${percent(Math.abs(row.revenueGrowth))}</strong> compared with ${year - 1}.`;
  const marginText = row.netMargin == null ? 'Net margin is unavailable because revenue is zero.' : `Every VND 100 of net revenue corresponded to <strong>VND ${Math.abs(row.netMargin * 100).toFixed(1)}</strong> of consolidated ${row.netMargin >= 0 ? 'profit' : 'loss'}.`;
  const cashText = `Operating activities ${row.operatingCashFlow >= 0 ? 'generated' : 'used'} <strong>${number(Math.abs(row.operatingCashFlow))} billion VND</strong> in cash.${row.cashConversion == null ? '' : ` That is ${multiple(row.cashConversion)} reported profit.`}`;
  $('insights').innerHTML = [growthText, marginText, cashText].map((text, i) => `<div class="insight"><span class="insight-number">0${i + 1}</span><p>${text}</p></div>`).join('');
  const rows = annualRows(company).filter(item => item.year <= year).slice(-3);
  const groups = [
    ['INCOME STATEMENT', [['Net revenue', 'revenue'], ['Gross profit', 'grossProfit'], ['Consolidated profit after tax', 'netProfit']]],
    ['BALANCE SHEET · YEAR-END', [['Total assets', 'assets'], ['Total liabilities', 'liabilities'], ['Total equity', 'equity'], ['Current assets', 'currentAssets'], ['Current liabilities', 'currentLiabilities']]],
    ['CASH FLOW STATEMENT · SELECTED LINE', [['Operating cash flow', 'operatingCashFlow']]]
  ];
  $('statements').innerHTML = `<table><caption class="visually-hidden">Selected consolidated annual financial statements in VND billion</caption><thead><tr><th scope="col">Line item</th>${rows.map(item => `<th scope="col">${item.year}</th>`).join('')}</tr></thead><tbody>${groups.map(([label, fields]) => `<tr class="table-section"><td colspan="${rows.length + 1}">${label}</td></tr>${fields.map(([name, key]) => `<tr><td>${name}</td>${rows.map(item => `<td>${number(item[key])}</td>`).join('')}</tr>`).join('')}`).join('')}</tbody></table>`;
  const ratios = [['Gross margin', percent(row.grossMargin)], ['Net margin', percent(row.netMargin)], ['Return on assets', percent(row.roa)], ['Return on equity', percent(row.roe)], ['Liabilities / equity', multiple(row.liabilitiesToEquity)], ['Current ratio', multiple(row.currentRatio)], ['Operating cash / profit', multiple(row.cashConversion)]];
  $('ratios').innerHTML = ratios.map(([label, value]) => `<div class="ratio-row"><span>${label}</span><strong>${value}</strong></div>`).join('');
  $('overview-source').innerHTML = `Source: ${sourcesHTML(row.sources)} <span> · Rounded to VND billion · ${custom ? 'User-provided data' : 'Historical VAS data; 2023 comparatives from 2024 reports'}</span>`;
}

function drawChart(rows) {
  const width = 620, height = 245, left = 57, right = 18, top = 25, bottom = 40;
  const values = rows.flatMap(row => [row.revenue, row.netProfit]);
  const maximum = Math.max(1, ...values) * 1.18;
  const minimum = Math.min(0, ...values) * 1.18;
  const plotHeight = height - top - bottom;
  const y = value => top + (maximum - value) / (maximum - minimum) * plotHeight;
  const step = (width - left - right) / rows.length;
  const barWidth = Math.min(40, step / 3);
  let content = '';
  for (let i = 0; i <= 4; i++) {
    const value = minimum + (maximum - minimum) * i / 4;
    const lineY = y(value);
    content += `<line x1="${left}" x2="${width - right}" y1="${lineY}" y2="${lineY}" stroke="#eaf0e7" stroke-dasharray="3 4"/><text x="${left - 10}" y="${lineY + 4}" text-anchor="end" class="chart-label">${number(value)}</text>`;
  }
  content += `<line x1="${left}" x2="${width - right}" y1="${y(0)}" y2="${y(0)}" stroke="#bdccba"/>`;
  rows.forEach((row, i) => {
    const center = left + step * (i + .5);
    for (const [index, key, color] of [[0, 'revenue', '#2f6751'], [1, 'netProfit', '#b9d993']]) {
      const x = center + (index === 0 ? -barWidth - 3 : 3);
      const position = Math.min(y(row[key]), y(0));
      content += `<rect x="${x}" y="${position}" width="${barWidth}" height="${Math.max(0, Math.abs(y(row[key]) - y(0)))}" rx="3" fill="${color}"><title>${row.year} ${key === 'revenue' ? 'net revenue' : 'net profit'}: ${number(row[key])} VND billion</title></rect>`;
      content += `<text x="${x + barWidth / 2}" y="${row[key] >= 0 ? position - 7 : y(row[key]) + 14}" text-anchor="middle" class="chart-value">${number(row[key])}</text>`;
    }
    content += `<text x="${center}" y="${height - 11}" text-anchor="middle" class="chart-label">${row.year}</text>`;
  });
  $('trend-chart').innerHTML = `<svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Annual revenue and profit in VND billion. Exact figures are available in the financial statements table below.">${content}</svg>`;
}

function renderComparison() {
  const year = Number($('compare-year').value);
  const sort = $('sort').value;
  const rows = data.companies.map(company => ({ company, row: analyze(company, year) }))
    .sort((a, b) => (b.row?.[sort] ?? -Infinity) - (a.row?.[sort] ?? -Infinity) || a.company.ticker.localeCompare(b.company.ticker));
  $('comparison').innerHTML = `<table><caption class="visually-hidden">Company comparison for ${year}</caption><thead><tr>${['Company', 'Revenue (VND bn)', 'Growth', 'Net margin', 'ROA', 'ROE', 'Liabilities / equity', 'Current ratio'].map(label => `<th scope="col">${label}</th>`).join('')}</tr></thead><tbody>${rows.map(({ company, row }) => `<tr><td class="comparison-name"><button class="company-button" data-ticker="${escape(company.ticker)}">${escape(company.ticker)}<small>${escape(company.name)}</small></button></td>${row ? `<td>${number(row.revenue)}</td><td>${percent(row.revenueGrowth)}</td><td>${percent(row.netMargin)}</td><td>${percent(row.roa)}</td><td>${percent(row.roe)}</td><td>${multiple(row.liabilitiesToEquity)}</td><td>${multiple(row.currentRatio)}</td>` : '<td colspan="7">No data for this year</td>'}</tr>`).join('')}</tbody></table>`;
}

function switchView() {
  if (!data) return;
  const titles = { overview: 'Company overview', compare: 'Compare companies', sources: 'Data & sources', methodology: 'How it works' };
  const view = Object.hasOwn(titles, location.hash.slice(1)) ? location.hash.slice(1) : 'overview';
  document.querySelectorAll('.view').forEach(section => { section.hidden = section.id !== view; });
  document.querySelectorAll('[data-view]').forEach(link => {
    link.classList.toggle('active', link.dataset.view === view);
    if (link.dataset.view === view) link.setAttribute('aria-current', 'page'); else link.removeAttribute('aria-current');
  });
  $('breadcrumb').textContent = titles[view];
  document.title = `${titles[view]} · Fin Sight`;
}

function download(content, filename, type) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const link = document.createElement('a');
  link.href = url; link.download = filename; link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  notice(`Downloaded ${filename}.`);
}

$('company').addEventListener('change', selectCompany);
$('year').addEventListener('change', renderOverview);
$('compare-year').addEventListener('change', renderComparison);
$('sort').addEventListener('change', renderComparison);
window.addEventListener('hashchange', switchView);
$('comparison').addEventListener('click', event => {
  const button = event.target.closest('[data-ticker]');
  if (!button) return;
  $('company').value = button.dataset.ticker;
  selectCompany();
  const company = data.companies.find(item => item.ticker === button.dataset.ticker);
  if (analyze(company, $('compare-year').value)) $('year').value = $('compare-year').value;
  renderOverview();
  location.hash = 'overview';
});
$('export-overview').addEventListener('click', () => {
  const company = data.companies.find(item => item.ticker === $('company').value);
  download(toCSV([company]), `${company.ticker}-financials.csv`, 'text/csv;charset=utf-8');
});
$('export-all').addEventListener('click', () => download(toCSV(data.companies), 'vietnam-company-financials.csv', 'text/csv;charset=utf-8'));
$('download-json').addEventListener('click', () => download(JSON.stringify(data, null, 2), 'financials.json', 'application/json'));
$('restore-data').addEventListener('click', () => { data = structuredClone(original); custom = false; populate(); notice('Original historical dataset restored.'); });
$('import-json').addEventListener('change', async event => {
  const file = event.target.files[0];
  if (!file) return;
  try {
    if (file.size > 2_000_000) throw new Error('Choose a JSON file smaller than 2 MB.');
    const candidate = validateDataset(JSON.parse(await file.text()));
    data = candidate; custom = true; populate();
    notice('Custom dataset loaded for this tab. Its structure passed validation; its figures have not been independently verified.');
  } catch (error) { notice(`Import failed: ${error.message} The current dataset is unchanged.`, true); }
  event.target.value = '';
});

try {
  // Included by scripts/build.mjs so the same app also works from file:// offline.
  original = validateDataset(packagedData);
  data = structuredClone(original);
  populate();
} catch (error) {
  $('loading').hidden = true;
  notice(`Could not load the dashboard. ${error.message} Check the dataset and rebuild with node scripts/build.mjs.`, true);
}
