import { useWebsiteContent } from '@/lib/website-content';
import { budgetChange, formatDollars } from '@/lib/district-disclosures';

function Change({ label, change }) {
  if (!change) return null;
  return <p>{label}: {change.dollars >= 0 ? '+' : '−'}{formatDollars(Math.abs(change.dollars))} ({change.percent == null ? 'percentage unavailable because prior amount is zero' : `${change.percent >= 0 ? '+' : '−'}${Math.abs(change.percent).toFixed(2)}%`}).</p>;
}

export default function BudgetSummary() {
  const summary = useWebsiteContent('budget_summary');
  const years = [...(summary.fiscal_years || [])].sort((a, b) => b.year - a.year);
  const [current, previous] = years;
  return (
    <div className="mt-6 text-sm text-[#39566a] space-y-5">
      <p className="p-6 bg-[#edf4f5] whitespace-pre-line">{summary.body}</p>
      {years.length > 0 && <div className="overflow-x-auto" role="region" aria-label="Operating budget table; scroll horizontally for all columns" tabIndex={0}>
        <table className="w-full min-w-[640px] text-sm">
          <caption className="text-left font-semibold text-[#143c58] pb-3">Operating budgets — current and preceding two fiscal years</caption>
          <thead><tr className="border-b border-[#cbdcde] text-left"><th scope="col" className="py-3 pr-4">Fiscal year ending September 30</th><th scope="col" className="py-3 pr-4">Budgeted income</th><th scope="col" className="py-3 pr-4">Budgeted expenses</th><th scope="col" className="py-3 pr-4">Budgeted M&amp;O property-tax revenue</th><th scope="col" className="py-3">Source</th></tr></thead>
          <tbody>{years.map(row => <tr key={row.year} className="border-b border-[#eef3f4]"><th scope="row" className="py-3 pr-4 text-left font-medium">{row.year}</th><td className="py-3 pr-4 whitespace-nowrap">{formatDollars(row.income)}</td><td className="py-3 pr-4 whitespace-nowrap">{formatDollars(row.expenses)}</td><td className="py-3 pr-4 whitespace-nowrap">{formatDollars(row.maintenance_tax_revenue)}</td><td className="py-3"><a className="underline" href={row.source_document} target="_blank" rel="noreferrer">Budget (PDF)</a></td></tr>)}</tbody>
        </table>
      </div>}
      {current && previous && <div className="p-6 bg-[#edf4f5] space-y-2"><h3 className="font-semibold text-[#143c58]">Budget change: FY{previous.year} to FY{current.year}</h3><Change label="Income" change={budgetChange(current.income, previous.income)}/><Change label="Expenses" change={budgetChange(current.expenses, previous.expenses)}/><p>Percentage change is the dollar change divided by the preceding year's amount, multiplied by 100.</p></div>}
      {summary.debt_estimates?.length > 0 && <div>
        <div className="overflow-x-auto"><table className="w-full text-sm"><caption className="text-left font-semibold text-[#143c58] pb-3">Debt-service property-tax revenue estimates — by tax year</caption><thead><tr className="border-b border-[#cbdcde] text-left"><th scope="col" className="py-3 pr-4">Tax year</th><th scope="col" className="py-3">Revenue estimate</th></tr></thead><tbody>{summary.debt_estimates.map(row => <tr key={row.year} className="border-b border-[#eef3f4]"><th scope="row" className="py-3 pr-4 text-left font-medium">{row.year}</th><td className="py-3">{formatDollars(row.amount)}</td></tr>)}</tbody></table></div>
        <p className="mt-3">{summary.debt_note} <a href={summary.debt_source_document} className="underline" target="_blank" rel="noreferrer">Source: FY2027 budget, page 2 (PDF)</a>.</p>
      </div>}
    </div>
  );
}
