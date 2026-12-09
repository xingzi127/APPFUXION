# Engineering Notes

AppFuxion Web Frontend Engineer Assessment  

## Dashboard and stack

The dashboard lets operators create Email, SMS, and Push campaigns, find campaigns using search and filters, and inspect delivery statistics. I chose React for component-based screens and TypeScript to define the campaign and recipient formats. Using shared campaign types keeps the channel and status values consistent across the form, list, and detail view.

TanStack Query fetches campaigns from a shared mock API and refreshes the list every three seconds. The detail view uses the same query data for campaign totals. After creation, the app invalidates the campaigns query, clears the filters, and returns to page one so the operator can see the new campaign. Three-second polling makes progress easy to observe in the demo. At scale, the request volume grows with the number of open dashboards. I would slow or stop polling for completed campaigns and use server-sent events if operators need faster updates across many active campaigns.

## Recipient CSV and campaign creation

The form uses Papa Parse to read the CSV and expects the header `recipientId,email,phone` in that order. It requires at least one recipient, three columns per record, and a recipient ID. Supplied email addresses and phone numbers receive basic format checks. Email campaigns require an email address for each row, SMS campaigns require a phone number, and the mock Push flow uses the recipient ID. A five-row preview helps the operator confirm the selected file. Invalid files show a validation message, and the schedule must be in the future when 'Schedule later' is selected.

The progress bar simulates an upload. Campaigns live in browser memory and reset on refresh. The mock API advances send counts and statuses over time. The starter campaigns have sample delivery history, error breakdowns, and retry queue figures. Newly created campaigns initially show an empty metrics view. The demo uses synthetic data and sends no real messages.

## Loading, empty, and error states

The campaign list distinguishes loading, a failed fetch with a retry action, and zero matching campaigns. Changing a search or filter returns the list to page one. During polling, the displayed page stays within the available range if a status change removes a matching campaign. CSV errors are shown before creation, and the form disables submission while simulated upload is in progress.

## Production changes

For large CSVs, I keep the browser preview small and upload the file directly to private object storage using a short-lived URL. The API would record the import as a job and background workers would stream and validate it. The dashboard would show processing progress and provide a restricted error report with record numbers. Server-side validation would enforce tenant ownership, file and row limits, and channel-specific requirements before any recipients are queued.

Campaign list filtering and pagination would move to the API. Tenant-scoped cursor pagination and indexes would keep queries bounded, while precomputed campaign totals would avoid recalculating counts from delivery events on every refresh. Stateless API instances could scale independently of the workers that import files and send notifications.

## AI assistance

I used AI tools to break the assessment into implementation steps and generate example dummy code for the list, form, CSV validation, simulated upload, detail view, and polling. I used those examples while building the dashboard. It also helped draft these engineering notes and the system design document. The production design describes proposed changes to the frontend demo.
