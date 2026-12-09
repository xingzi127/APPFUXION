import type { Campaign } from './campaigns'

type CampaignMetrics = {
  deliveryRates: number[]
  throughput: number
  retryQueueSize: number
  errors: { reason: string; count: number }[]
}

const demoMetrics: Partial<Record<string, CampaignMetrics>> = {
  'CMP-001': {
    deliveryRates: [94, 96, 98, 98.3],
    throughput: 0,
    retryQueueSize: 0,
    errors: [
      { reason: 'Invalid address', count: 14 },
      { reason: 'Mailbox unavailable', count: 6 },
    ],
  },
  'CMP-002': {
    deliveryRates: [92, 94, 96, 97.6],
    throughput: 80,
    retryQueueSize: 4,
    errors: [
      { reason: 'Provider timeout', count: 5 },
      { reason: 'Invalid phone number', count: 3 },
    ],
  },
}

type Props = {
  campaign: Campaign
  onBack: () => void
}

export default function CampaignDetail({ campaign, onBack }: Props) {
  const metrics = demoMetrics[campaign.id]
  const processedCount = campaign.sentCount + campaign.failedCount
const deliveryRate = processedCount > 0
  ? `${((campaign.sentCount / processedCount) * 100).toFixed(1)}%`
  : '—'

  return (
    <main className="dashboard campaign-detail">
      <h1>{campaign.name}</h1>
      <p>
        {campaign.id} · {campaign.tenantId} · {campaign.channel} · {campaign.status}
      </p>

      <button className="new-campaign-button" type="button" onClick={onBack}>
        ← Back to campaigns
      </button>

      <dl className="detail-stats">
        <div>
          <dt>Total recipients</dt>
          <dd>{campaign.totalRecipients.toLocaleString('en-MY')}</dd>
        </div>
        <div>
  <dt>Current delivery rate</dt>
  <dd>{deliveryRate}</dd>
</div>
        <div>
          <dt>Sent</dt>
          <dd>{campaign.sentCount.toLocaleString('en-MY')}</dd>
        </div>
        <div>
          <dt>Failed</dt>
          <dd>{campaign.failedCount.toLocaleString('en-MY')}</dd>
        </div>
      </dl>

      {metrics ? (
        <>
          <section className="detail-panel">
            <h2>Delivery rate over time</h2>
            <p>Sample readings. Rate is sent ÷ (sent + failed).</p>

            <ol className="delivery-chart">
              {metrics.deliveryRates.map((rate, index) => (
                <li key={index}>
                  <span>Minute {index + 1}</span>
                  <div className="delivery-track" aria-hidden="true">
                    <div className="delivery-bar" style={{ width: `${rate}%` }} />
                  </div>
                  <strong>{rate}%</strong>
                </li>
              ))}
            </ol>
          </section>

          <dl className="detail-stats">
            <div>
              <dt>Current throughput</dt>
              <dd>{metrics.throughput} messages/min</dd>
            </div>
            <div>
              <dt>Retry queue size</dt>
              <dd>{metrics.retryQueueSize}</dd>
            </div>
          </dl>

          <section className="detail-panel">
            <h2>Error breakdown</h2>
            <ul>
              {metrics.errors.map(({ reason, count }) => (
                <li key={reason}>{reason} — {count}</li>
              ))}
            </ul>
          </section>
        </>
      ) : (
        <section className="detail-panel">
          <h2>Delivery metrics</h2>
          <p>No monitoring data is available for this campaign yet.</p>
        </section>
      )}
    </main>
  )
}