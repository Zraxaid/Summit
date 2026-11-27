import data from '@/data/numbers.json';

/** Homepage figures, derived from src/data/numbers.json (completed months only).
 * Monthly update: node scripts/update-numbers.mjs --csv <export> --month YYYY-MM */

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

export function monthLabel(month: string) {
  const [y, m] = month.split('-').map(Number);
  return `${MONTHS[m - 1]} ${y}`;
}

export function money(n: number) {
  return '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function moneyShort(n: number) {
  if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(2)}M`;
  if (n >= 1_000) return `$${(n / 1_000).toFixed(1)}K`;
  return money(n);
}

const months = [...data.months].filter((m) => m.month >= data.startMonth).sort((a, b) => a.month.localeCompare(b.month));
const latest = months[months.length - 1];

const SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const shortMonth = (month: string) => `${SHORT[Number(month.slice(5)) - 1]} ’${month.slice(2, 4)}`;
const latestName = MONTHS[Number(latest.month.slice(5)) - 1];

export const numbers = {
  updatedOn: (() => { const [y, m, d] = data.updatedOn.split('-').map(Number); return `${MONTHS[m - 1]} ${d}, ${y}`; })(),
  latestMonth: latest.month,
  latestLabel: monthLabel(latest.month),
  startLabel: monthLabel(months[0].month),
  /** Monthly team submitted AP for the climb chart. */
  series: months.map((m, i) => ({
    month: m.month,
    short: shortMonth(m.month),
    name: MONTHS[Number(m.month.slice(5)) - 1],
    abbr: SHORT[Number(m.month.slice(5)) - 1],
    year: m.month.slice(0, 4),
    /** First point, or the first month of a new year: show the year under it. */
    newYear: i === 0 || m.month.endsWith('-01'),
    label: monthLabel(m.month),
    value: m.submitted,
    display: moneyShort(m.submitted),
  })),
  /** Headline stat under the chart: latest completed month's submitted AP only.
   * Brendan's direction: no cumulative/yearly totals, policy counts or agent counts on the site. */
  proof: [
    { value: moneyShort(latest.submitted), exact: money(latest.submitted), label: `Team submitted AP in ${latestName}` },
  ],
  /** Ticker under the hero. */
  ticker: [
    `${moneyShort(latest.submitted)} submitted in ${latestName}`,
    '80% base commission to start',
    '1-on-1 mentorship',
    'Direct carrier contracts',
    'In-house leads, CRM and VAs',
    'A leadership path',
    'Miami + remote nationwide',
  ],
};

