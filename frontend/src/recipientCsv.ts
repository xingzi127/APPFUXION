import Papa from 'papaparse'

export type Recipient = {
  recipientId: string
  email: string
  phone: string
}

export async function readRecipientCsv(file: File): Promise<Recipient[]> {
  if (!file.name.toLowerCase().endsWith('.csv')) {
    throw new Error('Choose a .csv file.')
  }

  const text = (await file.text()).replace(/^\uFEFF/, '')
  const { data, errors } = Papa.parse<string[]>(text, {
    delimiter: ',',
    skipEmptyLines: 'greedy',
  })

  if (errors.length > 0) {
    throw new Error(`Invalid CSV format. ${errors[0].message}`)
  }

  const [header, ...rows] = data
  if (header?.join(',') !== 'recipientId,email,phone') {
    throw new Error('The first row must be recipientId,email,phone.')
  }

  if (rows.length === 0) {
    throw new Error('Add at least one recipient below the header.')
  }

  return rows.map((row, index) => {
    const rowNumber = index + 2
    if (row.length !== 3) {
      throw new Error(`CSV record ${rowNumber} must have exactly three columns.`)
    }

    const [recipientId, email, phone] = row.map((value) => value.trim())

    if (!recipientId) {
      throw new Error(`CSV record ${rowNumber} needs a recipient ID.`)
    }

    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      throw new Error(`CSV record ${rowNumber} has an invalid email address.`)
    }

    if (phone && !/^\+?[0-9]{7,15}$/.test(phone)) {
      throw new Error(`CSV record ${rowNumber} needs 7–15 phone digits with an optional leading +.`)
    }

    return { recipientId, email, phone }
  })
}