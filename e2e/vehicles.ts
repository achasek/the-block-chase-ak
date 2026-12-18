import { readFileSync } from 'node:fs'

export interface DatasetVehicle {
  id: string
  year: number
  make: string
  model: string
  trim: string
  fuel_type: string
  starting_bid: number
  current_bid: number | null
  images: string[]
}

// Read-only: the e2e server saves bids to a temporary copy of this file.
export const vehicles: DatasetVehicle[] = JSON.parse(
  readFileSync(new URL('../data/vehicles.json', import.meta.url), 'utf8'),
)

export const title = (vehicle: DatasetVehicle) =>
  `${vehicle.year} ${vehicle.make} ${vehicle.model} ${vehicle.trim}`

export const minimumBid = (vehicle: DatasetVehicle) =>
  vehicle.current_bid === null ? vehicle.starting_bid : vehicle.current_bid + 1

const currency = new Intl.NumberFormat('en-CA', {
  style: 'currency',
  currency: 'CAD',
  maximumFractionDigits: 0,
})

export const money = (amount: number) => currency.format(amount)

// Vehicles with several photos and a distinct bid state for stable tests.
export const galleryVehicle = vehicles.find(
  (vehicle) => vehicle.images.length > 1,
)!
export const bidVehicle = vehicles[1]
export const conflictVehicle = vehicles[2]
