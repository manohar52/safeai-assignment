# Service usage dashboard
<img width="1512" height="767" alt="image" src="https://github.com/user-attachments/assets/bdf96d26-6dd8-45d4-92d5-99f88abbf4c6" />

A morning overview for an operations lead reviewing 30 days of usage across eight services.

## Run locally

Use Node.js 22.12 or newer. From the repository root:

```sh
npm ci
npm start
```

Open [the dashboard](http://127.0.0.1:3001/) or [the usage API](http://127.0.0.1:3001/api/usage). The start command builds the React frontend and serves it and the Express API on the same port. Set `PORT` to use a different port. Run `npm test` to check normalization, aggregation, date comparisons, and callout selection.

## What the widgets show

| Widget | What it shows |
| --- | --- |
| **Error rate** | Failed requests divided by total requests, with both counts shown underneath. The change is in percentage points against the preceding period. The rate is unavailable when there are zero requests. |
| **Region with most failures** | The region with the highest failed-request count in a multi-region selection, and its share of all failures in that selection. A single-region selection shows **Service region** and the failed-request count. |
| **Total cost (USD)** | The sum of recorded costs for the selected period and service. The card switches to **Known cost (USD)** and counts excluded records when any costs are unavailable. |
| **Service to investigate** | Across all services, the card picks the service with the largest increase in failed requests among those whose error rate also rose. The button selects that service. The callout only appears when a qualifying service has a comparison. |
| **Service breakdown** | Requests, failed requests, error rate, and percentage-point change by service, sorted by failed requests. Click a service row to drill in. |

## Filters

- **Period** defaults to **1 day**, which compares the selected date with the preceding calendar day. **7 days** compares the seven days ending on the selected date with the seven calendar days immediately before them.
- **Date / Week ending** defaults to the latest date in the bundled data. The calendar enables only dates with records. The chosen date carries across both period modes.
- **Service** defaults to **All services**. Choosing a service scopes the three metric cards and service table. The investigation callout continues to scan all services. Use **Show all services** to clear the selection while keeping the date and period.
- If either comparison window lacks a calendar day, the dashboard displays the totals from available records and marks the comparison unavailable.

## Data handling

The Express API loads the [assignment dataset](https://hiring.safeai.global/datasets/service-usage.json) at startup and returns 240 normalized records from `GET /api/usage`. Service names are trimmed and lowercased, and one duplicate is removed by comparing the supplied fields after name normalization. Missing latency values stay null. The negative cost value is treated as unavailable because the dataset does not identify it as a credit or a correction. Those records still contribute valid request and error counts.

The browser fetches the cleaned snapshot once and applies the filters locally. Error rates use summed failures and requests, so high-volume days contribute in proportion to their traffic.

## What I would change next

Add service-specific reliability targets to the investigation callout so the lead can see which changes breach an agreed threshold.
