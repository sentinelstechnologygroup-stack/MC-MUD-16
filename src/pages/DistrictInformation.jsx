import { useWebsiteContent } from "@/lib/website-content";
import { DistrictContacts, TaxUpdate } from "@/components/ManagedContent";
import { publicDocuments } from "@/lib/document-sections";
import { useEffect, useState } from "react";
import { district } from "@/api/districtClient";
import SectionHead from "@/components/SectionHead";
import DocumentList from "@/components/DocumentList";
import BudgetSummary from "@/components/BudgetSummary";
import DistrictMeetingInformation from "@/components/DistrictMeetingInformation";

export default function DistrictInformation() {
  const members = useWebsiteContent("board_members");
  const contacts = useWebsiteContent("contacts");
  const [budgets, setBudgets] = useState([]);
  const [reports, setReports] = useState([]);
  const [taxHearings, setTaxHearings] = useState([]);
  const [rates, setRates] = useState([]);
  const publishedRates = useWebsiteContent("tax_history",rates);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    Promise.all([
      publicDocuments.filter({ category: "budget" }, "-date", 50),
      publicDocuments.filter({ category: "financial_report" }, "-date", 50),
      publicDocuments.filter({ category: "tax_hearing" }, "-date", 50),
      district.entities.TaxRate.filter({}, "-year", 50),
    ])
      .then(([b, r, th, t]) => {
        setBudgets(b);
        setReports(r);
        setTaxHearings(th);
        setRates(t);
      })
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-5 lg:px-12 pt-16 pb-20">
      <SectionHead level={1} title="District Information" />

      <h2 className="font-heading text-2xl text-[#143c58] mb-5">Board of Directors</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-14">
        {members.map((m,i) => (
          <div
            key={m.id||i}
            className="border border-[#d4e1e4] bg-white rounded-[4px] p-6 shadow-[0_5px_18px_rgba(20,59,82,0.055)]"
          >
            <p className="text-xs font-semibold tracking-wider text-[#0c617b] uppercase">
              {m.role}
            </p>
            <p className="font-heading text-xl text-[#173e59] mt-2">
              {m.vacant ? "Vacant" : m.name}
            </p>
            <p className="text-sm mt-2">{m.term_expires ? `Term ends: ${m.term_expires}` : "Term end date: Pending district confirmation"}</p>
            {m.term_source_url && <a className="text-xs underline text-[#0c617b] mt-2 block" href={m.term_source_url} target="_blank" rel="noreferrer">Term source: district listing</a>}
            {m.uses_district_contact ? <div className="text-sm mt-3 space-y-2 text-[#39566a]">
              <p className="font-semibold">Official contact — Coats Rose, PC</p>
              <p>{contacts.mailing}</p>
              <a className="block underline text-[#0c617b]" href={'tel:' + contacts.phone.replace(/[^+0-9]/g, '')}>{contacts.phone}</a>
              <a className="block underline text-[#0c617b] break-words" href={'mailto:' + contacts.email}>{contacts.email}</a>
            </div> : m.public_contact && <p className="text-sm mt-2">{m.public_contact}</p>}
            {m.service_basis&&m.service_basis!=="Not specified"&&<p className="text-sm mt-2">{m.service_basis}{m.service_start?" · Service began "+m.service_start:""}</p>}
            {m.source_document&&<a className="text-sm underline text-[#0c617b] mt-2 block" href={m.source_document} target="_blank" rel="noreferrer">Supporting official record (PDF)</a>}
            {m.service_source_document && <a className="text-sm underline text-[#0c617b] mt-2 block" href={m.service_source_document} target="_blank" rel="noreferrer">Appointment record (PDF)</a>}

          </div>
        ))}
      </div>

      <div className="mb-10"><DistrictContacts/></div>
      <p className="text-sm text-[#39566a] mb-8">Coats Rose is the official contact for all five directors. Identify the director in your correspondence so the district can route your request.</p>
      {error && <p role="alert" className="mb-6 text-red-900">Some district records could not be loaded. Refresh to try again or contact the district for copies.</p>}
      <h2 className="font-heading text-2xl text-[#143c58] mb-2">Budget Information</h2>
      <DocumentList documents={budgets} loading={loading} />
      <BudgetSummary/>

      <h2 className="font-heading text-2xl text-[#143c58] mt-14 mb-2">
        Financial Information (Annual Audit)
      </h2>
      <p className="text-sm text-[#39566a] mb-4">Most recent report in this library: {reports[0]?.title || (loading ? 'loading…' : 'contact the district for the latest audit')}. Historical reports are retained below.</p>
      <DocumentList documents={reports} loading={loading} />

      <h2 className="font-heading text-2xl text-[#143c58] mt-14 mb-2">Notice of Tax Hearing</h2>
      <DocumentList documents={taxHearings} loading={loading} />

      <h2 className="font-heading text-2xl text-[#143c58] mt-14 mb-5">Tax Information</h2>
      <div className="mb-6"><TaxUpdate/></div>
      <div className="overflow-x-auto" role="region" aria-label="Tax rate table; scroll horizontally for all columns" tabIndex={0}>
        <table className="w-full min-w-[640px] text-sm">
          <caption className="text-left text-[#39566a] pb-3">Tax rates per $100 of assessed valuation. Component sources are identified below.</caption>
          <thead>
            <tr className="border-b border-[#cbdcde] text-left text-muted-foreground">
              <th scope="col" className="py-3 pr-4 font-semibold">Tax year</th>
              <th scope="col" className="py-3 pr-4 font-semibold">Total Rate (per $100)</th>
              <th scope="col" className="py-3 pr-4 font-semibold">Maintenance & Operations</th>
              <th scope="col" className="py-3 pr-4 font-semibold">Debt Service</th>
              <th scope="col" className="py-3 font-semibold">Component source</th>
            </tr>
          </thead>
          <tbody>
            {publishedRates.map((r) => (
              <tr key={r.id||r.year} className="border-b border-[#eef3f4]">
                <th scope="row" className="py-3 pr-4 text-left font-medium text-foreground">
                  {r.year}

                </th>
                <td className="py-3">${Number(r.total).toFixed(3)}</td>
                <td className="py-3">
                  {r.maintenance_operations != null && r.maintenance_operations !== ""
                    ? `$${Number(r.maintenance_operations).toFixed(3)}`
                    : "—"}
                </td>
                <td className="py-3">
                  {r.debt_service != null && r.debt_service !== "" ? `$${Number(r.debt_service).toFixed(3)}` : "—"}
                </td>
                <td className="py-3 pl-4">{r.source_document ? <a href={r.source_document} className="underline text-[#0c617b]" target="_blank" rel="noreferrer">{r.source_label || 'Supporting record (PDF)'}</a> : 'Historical district record'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-5 text-sm text-[#39566a]">The 2026 components shown follow the FY2027 budget: M&amp;O $0.718 and debt service $0.270. The September 8 minutes record the adopted total of $0.988, but print a different M&amp;O amount that does not add to that total. Contact the district for the signed levy order to resolve this discrepancy. The hearing notices above describe proposed rates; they are not adoption orders.</p>
      <DistrictMeetingInformation/>
    </div>
  );
}
