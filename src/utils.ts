import { VehicleOverview } from './types'

export class BidConflictError extends Error {
  constructor(public currentBid: number | null) {
    super('The current bid changed. Review the minimum bid and try again.')
  }
}

export const saveCurrentBid = async (
  vehicleId: string,
  amount: number,
): Promise<void> => {
  const response = await fetch('/api/bids', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ vehicleId, amount }),
  })
  if (response.status === 409) {
    const body: unknown = await response.json()
    if (
      typeof body === 'object' &&
      body !== null &&
      'currentBid' in body &&
      (body.currentBid === null ||
        (typeof body.currentBid === 'number' &&
          Number.isSafeInteger(body.currentBid) &&
          body.currentBid > 0))
    ) {
      throw new BidConflictError(body.currentBid)
    }
    throw new Error('Invalid bid conflict response.')
  }
  if (!response.ok) {
    throw new Error(`Could not save the bid (HTTP ${response.status}).`)
  }
}

/**
 * Filters vehicles by matching every whitespace-separated search token against
 * the year, make, model, or trim fields.
 *
 * Search splits input into keywords and requires every keyword to match the vehicle’s year, make, model, or trim.
 * This way, compounding matching keywords still match despite metadata fields being separate.
 *
 * @param query - The user-entered search text.
 * @param vehicles - The vehicles to filter.
 * @returns Vehicles that match every search token.
 * @public
 */
export const handleQuery = (
  query: string,
  vehicles: VehicleOverview[],
): VehicleOverview[] => {
  // Splits query into individual keyword based on spaces and matches each token
  const searchTokens = query.trim().toLowerCase().split(/\s+/).filter(Boolean)

  if (searchTokens.length === 0) {
    return vehicles
  }

  return vehicles.filter((vehicle) => {
    const searchableText = [
      String(vehicle.year),
      vehicle.make,
      vehicle.model,
      vehicle.trim,
    ]
      .join(' ')
      .toLowerCase()

    return searchTokens.every((token) => searchableText.includes(token))
  })
}

/**
 * Formats bid amounts consistently.
 * @public
 */
export const bidFormatter = new Intl.NumberFormat('en-CA', {
  style: 'currency',
  currency: 'CAD',
  maximumFractionDigits: 0,
})

/**
 * Formats odometer readings and auction dates consistently.
 * @public
 */
export const odometerFormatter = new Intl.NumberFormat('en-CA')

/**
 * Formats auction dates consistently.
 * @public
 */
export const auctionDateFormatter = new Intl.DateTimeFormat('en-CA', {
  year: 'numeric',
  month: 'short',
  day: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
  timeZone: 'UTC',
})

export const auctionCountdown = (
  auctionStart: string,
  now: number,
  includeSeconds = false,
): string | null => {
  // The dataset has no timezone; interpret the displayed clock time locally.
  const start = new Date(auctionStart).getTime()
  const remaining = start - now
  if (!Number.isFinite(remaining) || remaining <= 0) return null

  /*
   * Calculates the remaining time until the auction starts and formats it as a string.
   * Includes days, hours, minutes, and optionally seconds.
   * Returns null if the auction has already started or the input is invalid.
   * Seconds is only used in the countdown banner displayed on the Vehicle Details Card.
   */
  if (includeSeconds) {
    const seconds = Math.ceil(remaining / 1000)
    const days = Math.floor(seconds / 86400)
    const hours = Math.floor((seconds % 86400) / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)
    return [
      days ? `${days}d` : '',
      hours ? `${hours}h` : '',
      minutes ? `${minutes}m` : '',
      `${seconds % 60}s`,
    ]
      .filter(Boolean)
      .join(' ')
  }

  const minutes = Math.ceil(remaining / 60_000)
  const days = Math.floor(minutes / 1440)
  const hours = Math.floor((minutes % 1440) / 60)
  const remainingMinutes = minutes % 60
  return [
    days ? `${days}d` : '',
    hours ? `${hours}h` : '',
    remainingMinutes ? `${remainingMinutes}m` : '',
  ]
    .filter(Boolean)
    .join(' ')
}

/**
 * Formats price amounts consistently.
 * @public
 */
export const priceFormatter = new Intl.NumberFormat('en-CA', {
  style: 'currency',
  currency: 'CAD',
  maximumFractionDigits: 0,
})
