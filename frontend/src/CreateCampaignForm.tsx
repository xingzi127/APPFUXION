import { useState, type FormEvent } from 'react'
import { readRecipientCsv, type Recipient } from './recipientCsv'
import type { Campaign } from './campaigns'

type Props = {
  onCancel: () => void
  onCreated: (campaign: Campaign) => void
}

export default function CreateCampaignForm({ onCancel, onCreated }: Props) {
  const [scheduleMode, setScheduleMode] = useState<'now' | 'later'>('now')
  const [scheduledAt, setScheduledAt] = useState('')
  const [feedback, setFeedback] = useState('')
  const [recipients, setRecipients] = useState<Recipient[]>([])
  const [csvFeedback, setCsvFeedback] = useState('')
  const [isUploading, setIsUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isUploading) return

    const form = new FormData(event.currentTarget)
    const tenantId = String(form.get('tenantId') ?? '').trim()
    const name = String(form.get('name') ?? '').trim()
    const message = String(form.get('message') ?? '').trim()
    const channel = form.get('channel')

    if (!tenantId || !name || !message) {
      setFeedback('Enter a tenant ID, campaign name, and message.')
      return
    }

    if (channel !== 'EMAIL' && channel !== 'SMS' && channel !== 'PUSH') {
      setFeedback('Choose a valid channel.')
      return
    }

    let scheduledAtIso: string | undefined

    if (scheduleMode === 'later') {
      const scheduledDate = new Date(scheduledAt)
      const scheduledTime = scheduledDate.getTime()

      if (!Number.isFinite(scheduledTime) || scheduledTime <= Date.now()) {
        setFeedback('Choose a date and time in the future.')
        return
      }

      scheduledAtIso = scheduledDate.toISOString()
    }

    if (recipients.length === 0) {
      setFeedback('Select a valid recipient CSV first.')
      return
    }

    const missingContact = recipients.findIndex(
      (recipient) =>
        (channel === 'EMAIL' && !recipient.email) ||
        (channel === 'SMS' && !recipient.phone),
    )

    if (missingContact !== -1) {
      const contact = channel === 'EMAIL' ? 'an email address' : 'a phone number'
      setFeedback(`CSV record ${missingContact + 2} needs ${contact}.`)
      return
    }

    setFeedback('')
    setUploadProgress(0)
    setIsUploading(true)

    try {
      for (const percent of [25, 50, 75, 100]) {
        await new Promise<void>((resolve) => window.setTimeout(resolve, 250))
        setUploadProgress(percent)
      }

      await new Promise<void>((resolve) => window.setTimeout(resolve, 250))

      onCreated({
        id: `CMP-${crypto.randomUUID()}`,
        tenantId,
        name,
        message,
        channel,
        totalRecipients: recipients.length,
        sentCount: 0,
        failedCount: 0,
        status: scheduleMode === 'later' ? 'SCHEDULED' : 'RUNNING',
        ...(scheduledAtIso ? { scheduledAt: scheduledAtIso } : {}),
        createdAt: new Date().toISOString(),
      })
    } catch {
      setFeedback('Could not create the campaign. Please try again.')
    } finally {
      setIsUploading(false)
    }
  }

  return (
    <form
      className="campaign-form"
      aria-labelledby="create-campaign-title"
      onSubmit={handleSubmit}
      onChange={() => setFeedback('')}
    >
      <h2 id="create-campaign-title">Create campaign</h2>

      <fieldset className="campaign-form-fields" disabled={isUploading}>
        <label>
          Tenant ID
          <input name="tenantId" placeholder="TENANT-001" required />
        </label>

        <label>
          Campaign name
          <input name="name" placeholder="December Rewards" required />
        </label>

        <label>
          Channel
          <select name="channel" defaultValue="EMAIL">
            <option value="EMAIL">Email</option>
            <option value="SMS">SMS</option>
            <option value="PUSH">Push</option>
          </select>
        </label>

        <label>
          Message template
          <textarea name="message" rows={4} required />
        </label>

        <label>
          When to send
          <select
            value={scheduleMode}
            onChange={(event) => {
              setScheduleMode(event.target.value === 'later' ? 'later' : 'now')
            }}
          >
            <option value="now">Send now</option>
            <option value="later">Schedule later</option>
          </select>
        </label>

        {scheduleMode === 'later' && (
          <label>
            Scheduled date and time (your device’s local time)
            <input
              type="datetime-local"
              value={scheduledAt}
              onChange={(event) => setScheduledAt(event.target.value)}
              required
            />
          </label>
        )}

        <label>
          Recipient CSV
          <input
            type="file"
            accept=".csv,text/csv"
            required
            onChange={async (event) => {
              const input = event.currentTarget
              const file = input.files?.[0]

              setRecipients([])
              setCsvFeedback('')
              if (!file) return

              setCsvFeedback('Reading CSV…')

              try {
                const rows = await readRecipientCsv(file)
                if (input.files?.[0] !== file) return

                setRecipients(rows)
                setCsvFeedback(`${rows.length} recipient(s) loaded.`)
              } catch (error) {
                if (input.files?.[0] !== file) return

                setCsvFeedback(
                  error instanceof Error ? error.message : 'Could not read the CSV.',
                )
              }
            }}
          />
        </label>

        <p role="status">{csvFeedback}</p>

        {recipients.length > 0 && (
          <div className="table-scroll">
            <table>
              <caption>Preview of the first five recipients</caption>
              <thead>
                <tr>
                  <th scope="col">Recipient ID</th>
                  <th scope="col">Email</th>
                  <th scope="col">Phone</th>
                </tr>
              </thead>
              <tbody>
                {recipients.slice(0, 5).map((recipient, index) => (
                  <tr key={`${recipient.recipientId}-${index}`}>
                    <td>{recipient.recipientId}</td>
                    <td>{recipient.email || '—'}</td>
                    <td>{recipient.phone || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="campaign-form-actions">
          <button type="submit">Create campaign</button>
          <button type="button" onClick={onCancel}>Cancel</button>
        </div>
      </fieldset>

      {isUploading && (
        <label>
          Simulated CSV upload ({uploadProgress}%)
          <progress value={uploadProgress} max={100} />
        </label>
      )}

      <p role="status">{feedback}</p>
    </form>
  )
}