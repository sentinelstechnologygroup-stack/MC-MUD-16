import { Link } from 'react-router-dom';
import { useWebsiteContent } from '@/lib/website-content';
import { DISTRICT_DIRECTORY_URL, STATE_DISTRICT_DATABASE_URL, TCEQ_DISTRICTS_URL, TCEQ_PETITION_URL } from '@/lib/district-disclosures';

export default function DistrictMeetingInformation() {
  const schedule = useWebsiteContent('meeting_schedule');
  return (
    <section className="mt-10 p-6 bg-[#edf4f5] rounded-[4px] border border-[#d5e3e5] text-sm text-[#39566a] space-y-4" aria-labelledby="meeting-information-heading">
      <h2 id="meeting-information-heading" className="font-heading text-2xl text-[#143c58]">Meeting Information &amp; Public Resources</h2>
      <p>{schedule.description}</p>
      {schedule.location && <p>{schedule.location}</p>}
      <p><Link to="/meetings" className="underline text-[#0c617b]">View meeting notices and minutes</Link>{schedule.source_document && <> · <a className="underline text-[#0c617b]" href={schedule.source_document} target="_blank" rel="noreferrer">View recent regular meeting notice (PDF)</a></>}</p>
      <h3 className="font-semibold text-[#143c58]">Requesting a meeting location</h3>
      <p>Residents of the district have the right to request the designation of a meeting location within the district under Section 49.062(g), Texas Water Code. A description of this process can be found on the <a href={TCEQ_DISTRICTS_URL} className="underline" target="_blank" rel="noreferrer">TCEQ water districts website</a>.</p>
      <p>After at least 50 qualified electors reside in the district, at least five may submit a written request to the Board. If the Board does not designate a location within the district or, when no suitable location exists inside it, within 10 miles of its boundary, five electors may petition TCEQ. Review the <a href={TCEQ_PETITION_URL} className="underline" target="_blank" rel="noreferrer">TCEQ meeting-location petition form and instructions (PDF)</a> for the requirements.</p>
      <p><a href={DISTRICT_DIRECTORY_URL} className="underline" target="_blank" rel="noreferrer">District Directory financial and operating information</a> · <a href={STATE_DISTRICT_DATABASE_URL} className="underline" target="_blank" rel="noreferrer">Comptroller Special Purpose District Public Information Database</a></p>
    </section>
  );
}
