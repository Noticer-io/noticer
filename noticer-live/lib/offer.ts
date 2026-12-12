// The Silent Failure Report offer (Dec 2026), shared by the site and the server.
//   Free scan: one client's n8n runs from the last 7 days, checked against HubSpot.
//   Report: every receipt for that client, signed, in the agency's brand. One time, per client.
//   Keep Watching: every new run of that client, checked as it happens. Monthly, per client.
// Prices in US dollars. The Polar products for the report and the watch are NOT made by code:
// their ids come from POLAR_REPORT_PRODUCT_ID and POLAR_WATCH_PRODUCT_ID once they exist.
export const OFFER = { scanDays: 7, reportPrice: 149, watchPrice: 49 } as const;
