import { campaigns, type Campaign } from './campaigns'

const intervalMs = 3000
const sendsPerInterval = 4

let records = campaigns.map((campaign) => ({
  campaign,
  startedAt: Date.now(),
}))

export function addMockCampaign(campaign: Campaign) {
  records = [{ campaign, startedAt: Date.now() }, ...records]
}

export async function getMockCampaigns(): Promise<Campaign[]> {
  const now = Date.now()

  return records.map(({ campaign, startedAt }) => {
    if (campaign.status === 'COMPLETED' || campaign.status === 'FAILED') {
      return campaign
    }

    const startTime = campaign.scheduledAt
      ? Date.parse(campaign.scheduledAt)
      : startedAt

    if (now < startTime) return campaign

    const intervals = Math.floor((now - startTime) / intervalMs)
    const sentCount = Math.min(
      campaign.totalRecipients - campaign.failedCount,
      campaign.sentCount + intervals * sendsPerInterval,
    )

    return {
      ...campaign,
      sentCount,
      status:
        sentCount + campaign.failedCount >= campaign.totalRecipients
          ? 'COMPLETED'
          : 'RUNNING',
    }
  })
}