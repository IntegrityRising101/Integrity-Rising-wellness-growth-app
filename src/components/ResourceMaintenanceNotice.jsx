export default function ResourceMaintenanceNotice() {
  return (
    <aside className="resource-maintenance-notice" aria-labelledby="resource-maintenance-title">
      <div className="resource-maintenance-mark" aria-hidden="true">✓</div>
      <div>
        <p className="resource-maintenance-kicker">RESOURCE ACCURACY & TRANSPARENCY</p>
        <h3 id="resource-maintenance-title">Check details with the official provider</h3>
        <p>Support services can change their phone numbers, hours, locations, eligibility, and availability. Use the official provider links and confirm details directly before relying on them.</p>
        <p className="resource-maintenance-status"><strong>Verification date:</strong> Not yet recorded for each individual listing. We will only show a verified date after that resource has been checked against its official source.</p>
        <p className="resource-maintenance-cadence">Review schedule: crisis contacts monthly; other support directories every 90 days, with earlier checks when a change is reported.</p>
      </div>
    </aside>
  );
}
