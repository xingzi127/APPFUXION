import { useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import type { Campaign } from './campaigns'
import { addMockCampaign, getMockCampaigns } from './campaignApi'
import CreateCampaignForm from './CreateCampaignForm'
import CampaignDetail from './CampaignDetail'
import './App.css'

const channels: Campaign['channel'][] = ['EMAIL', 'SMS', 'PUSH']
const statuses: Campaign['status'][] = [
  'SCHEDULED',
  'RUNNING',
  'COMPLETED',
  'FAILED',
]

const pageSize = 8
const campaignQueryKey = ['campaigns']

const dateFormatter = new Intl.DateTimeFormat('en-MY', {
  dateStyle: 'medium',
  timeStyle: 'short',
  timeZone: 'Asia/Kuala_Lumpur',
})
const numberFormatter = new Intl.NumberFormat('en-MY')
const relativeTimeFormatter = new Intl.RelativeTimeFormat('en', {
  numeric: 'always',
})

function formatRelativeTime(date: Date, now: number) {
  const minutes = (date.getTime() - now) / 60_000
  const elapsedMinutes = Math.abs(minutes)

  if (elapsedMinutes < 1) return 'Just now'
  if (elapsedMinutes < 60) {
    return relativeTimeFormatter.format(Math.trunc(minutes), 'minute')
  }
  if (elapsedMinutes < 1440) {
    return relativeTimeFormatter.format(Math.trunc(minutes / 60), 'hour')
  }
  return relativeTimeFormatter.format(Math.trunc(minutes / 1440), 'day')
}

export default function App() {
  const [search, setSearch] = useState('')
  const [channel, setChannel] = useState('ALL')
  const [status, setStatus] = useState('ALL')
  const [page, setPage] = useState(1)
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [selectedCampaignId, setSelectedCampaignId] = useState<string | null>(
    null,
  )

  const queryClient = useQueryClient()
  const {
    data: campaignList = [],
    isPending,
    isError,
    refetch,
  } = useQuery({
    queryKey: campaignQueryKey,
    queryFn: getMockCampaigns,
    refetchInterval: 3000,
  })

  const query = search.trim().toLowerCase()

  const filteredCampaigns = campaignList.filter((campaign) => {
    const matchesSearch = [campaign.id, campaign.name, campaign.tenantId].some(
      (value) => value.toLowerCase().includes(query),
    )
    const matchesChannel = channel === 'ALL' || campaign.channel === channel
    const matchesStatus = status === 'ALL' || campaign.status === status

    return matchesSearch && matchesChannel && matchesStatus
  })

  const pageCount = Math.max(1, Math.ceil(filteredCampaigns.length / pageSize))
  const currentPage = Math.min(page, pageCount)
  const startIndex = (currentPage - 1) * pageSize
  const visibleCampaigns = filteredCampaigns.slice(
    startIndex,
    startIndex + pageSize,
  )

  function handleCampaignCreated(campaign: Campaign) {
    addMockCampaign(campaign)
    void queryClient.invalidateQueries({ queryKey: campaignQueryKey })
    setSearch('')
    setChannel('ALL')
    setStatus('ALL')
    setPage(1)
    setShowCreateForm(false)
  }

  const selectedCampaign = campaignList.find(
    (campaign) => campaign.id === selectedCampaignId,
  )

  if (selectedCampaign) {
    return (
      <CampaignDetail
        campaign={selectedCampaign}
        onBack={() => setSelectedCampaignId(null)}
      />
    )
  }
  const hasActiveFilters = search.trim() !== '' || channel !== 'ALL' || status !== 'ALL'
const now = Date.now()

function clearFilters() {
  setSearch('')
  setChannel('ALL')
  setStatus('ALL')
  setPage(1)
}


  return (
    <main className="dashboard">
      <h1>Campaign Operational Dashboard</h1>
      <p>Monitor notification delivery across tenants.</p>

      {showCreateForm ? (
        <CreateCampaignForm
          onCancel={() => setShowCreateForm(false)}
          onCreated={handleCampaignCreated}
        />
      ) : (
        <button
          className="new-campaign-button"
          type="button"
          onClick={() => setShowCreateForm(true)}
        >
          New campaign
        </button>
      )}

      <div className="campaign-filters">
        <label>
          Search campaigns
          <input
            type="search"
            value={search}
            placeholder="Name, campaign ID, or tenant ID"
            onChange={(event) => {
              setSearch(event.target.value)
              setPage(1)
            }}
          />
        </label>

        <label>
          Channel
          <select
            value={channel}
            onChange={(event) => {
              setChannel(event.target.value)
              setPage(1)
            }}
          >
            <option value="ALL">All channels</option>
            {channels.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </label>

        <label>
          Status
          <select
            value={status}
            onChange={(event) => {
              setStatus(event.target.value)
              setPage(1)
            }}
          >
            <option value="ALL">All statuses</option>
            {statuses.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </label>
        {hasActiveFilters && (
  <div className="filter-actions">
    <button type="button" className="clear-filters" onClick={clearFilters}>
      Clear filters
    </button>
  </div>
)}
      </div>

      {!isPending && !isError && (
        <p className="campaign-results" aria-live="polite">
          {filteredCampaigns.length} of {campaignList.length} campaigns
        </p>
      )}

      {isError && (
        <div role="status">
          {campaignList.length > 0
            ? 'Could not refresh campaigns. Showing the last available data.'
            : 'Could not load campaigns.'}{' '}
          <button type="button" onClick={() => void refetch()}>
            Try again
          </button>
        </div>
      )}

      <div
        className="table-scroll campaign-table-scroll"
        role="region"
        aria-label="Campaign list"
        tabIndex={0}
      >
        <table>
          <thead>
            <tr>
              <th scope="col">Campaign ID</th>
              <th scope="col">Campaign</th>
              <th scope="col">Tenant</th>
              <th scope="col">Channel</th>
              <th scope="col" className="numeric-cell">Total recipients</th>
              <th scope="col" className="numeric-cell">Sent</th>
              <th scope="col" className="numeric-cell">Failed</th>
              <th scope="col">Status</th>
              <th scope="col">Created (MYT)</th>
            </tr>
          </thead>

          <tbody>
           {visibleCampaigns.map((campaign) => {
  const { totalRecipients, sentCount, failedCount } = campaign
  const sentPercent = totalRecipients > 0 ? (sentCount / totalRecipients) * 100 : 0
  const failureRate = totalRecipients > 0 ? (failedCount / totalRecipients) * 100 : null
  const createdAt = new Date(campaign.createdAt)

  return (
    <tr key={campaign.id}>
      <th scope="row" className="campaign-id" title={campaign.id}>
        {campaign.id}
      </th>

      <td>
        <button
          type="button"
          className="campaign-link"
          title={campaign.name}
          onClick={() => setSelectedCampaignId(campaign.id)}
        >
          {campaign.name}
        </button>
      </td>

      <td>
        <span className="tenant-name" title={campaign.tenantId}>
          {campaign.tenantId}
        </span>
      </td>

      <td>{campaign.channel}</td>

      <td className="numeric-cell">
        <span className={totalRecipients === 0 ? 'muted-count' : undefined}>
          {numberFormatter.format(totalRecipients)}
        </span>
      </td>

      <td className="numeric-cell">
        <span className={sentCount === 0 ? 'muted-count' : undefined}>
          {numberFormatter.format(sentCount)}
        </span>

        {campaign.status === 'RUNNING' && totalRecipients > 0 && (
          <div className="sent-progress">
            <progress
              aria-label={`${campaign.name} delivery progress`}
              value={Math.min(sentCount, totalRecipients)}
              max={totalRecipients}
            />
            <span>{sentPercent.toFixed(1)}% sent</span>
          </div>
        )}
      </td>

      <td className="numeric-cell">
        <span className={failedCount > 0 ? 'failed-count' : 'muted-count'}>
          {numberFormatter.format(failedCount)}
        </span>
        <span className="cell-note">
          {failureRate === null ? '—' : `${failureRate.toFixed(1)}% failed`}
        </span>
      </td>

      <td>
        <span className="status-badge" data-status={campaign.status}>
          <span className="status-dot" aria-hidden="true" />
          {campaign.status.toLowerCase()}
        </span>
      </td>

      <td>
        <time
          dateTime={campaign.createdAt}
          title={`${dateFormatter.format(createdAt)} MYT`}
        >
          {formatRelativeTime(createdAt, now)}
        </time>
      </td>
    </tr>
  )
})}

            {isPending && (
              <tr>
                <td colSpan={9}>Loading campaigns…</td>
              </tr>
            )}

            {!isPending &&
              visibleCampaigns.length === 0 &&
              (!isError || campaignList.length > 0) && (
                <tr>
                  <td colSpan={9}>
                    {campaignList.length === 0
                      ? 'No campaigns yet.'
                      : 'No campaigns match your search or filters.'}
                  </td>
                </tr>
              )}
          </tbody>
        </table>
      </div>

      {filteredCampaigns.length > 0 && (
        <nav className="pagination" aria-label="Campaign pages">
          <button
            type="button"
            disabled={currentPage === 1}
            onClick={() => setPage(currentPage - 1)}
          >
            Previous
          </button>

          <span aria-live="polite">
            Page {currentPage} of {pageCount}
          </span>

          <button
            type="button"
            className="Pagination-next"
            disabled={currentPage === pageCount}
            onClick={() => setPage(currentPage + 1)}
          >
            Next
          </button>
        </nav>
      )}
    </main>
  )
}