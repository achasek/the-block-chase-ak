import vehicles from '../data/vehicles.json'

export interface VehicleOverview {
  id: string
  year: number
  make: string
  model: string
  fuel_type: string
  trim: string
  images: string[]
  starting_bid: number
  engine: string
  odometer_km: number
  city: string
  province: string
  auction_start: string
}

export type Vehicle = (typeof vehicles)[number]

export type FilterField = 'make' | 'model' | 'year' | 'fuel_type'
export type FilterValues = Record<FilterField, string>
