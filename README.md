# AppFuxion Campaign Operations Dashboard

A React and TypeScript dashboard for the AppFuxion Web Frontend Engineer assessment. Operators can create notification campaigns, validate and preview recipient CSV files, and monitor campaign delivery.

## Run locally

```powershell
cd frontend
npm.cmd ci
npm.cmd run dev
```

Open the local URL shown in the terminal. On macOS or Linux, use `npm` in place of `npm.cmd`.

## Try the demo

1. Open **Delivery Updates** and watch the sent count change as the dashboard polls.
2. Select **New campaign**, enter the campaign details, and select a recipient CSV.
3. Check the preview, create the campaign, and open its detail screen from the list.

Example `recipients.csv`:

```csv
recipientId,email,phone
R001,alice@example.com,+60123456789
R002,bob@example.com,+60129876543
```

## Demo behaviour

The mock API stores campaigns in memory. Refreshing the browser resets the demo. Upload progress and delivery are simulated. TanStack Query polls every three seconds to refresh campaign status and totals. The starter campaigns show sample delivery history, error breakdowns, and retry queue figures.

## Project checks

```powershell
npm.cmd run build
npm.cmd run lint
```