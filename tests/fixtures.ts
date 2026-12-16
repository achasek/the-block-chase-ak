import vehicles from '../data/vehicles.json'
import type { Vehicle } from '../src/types'

export const vehicle: Vehicle = {
  ...vehicles[0],
  id: 'test-vehicle',
  year: 2025,
  make: 'Mazda',
  model: 'CX-5',
  trim: 'Turbo',
  engine: '2.5L I4',
  odometer_km: 24534,
  city: 'Mississauga',
  province: 'Ontario',
  auction_start: '2030-01-03T12:00:00',
  starting_bid: 20500,
  current_bid: 21000,
  bid_count: 11,
  images: ['https://example.test/one.jpg', 'https://example.test/two.jpg'],
  damage_notes: [],
}
