import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { VehicleCard } from '../src/components/VehicleCard/VehicleCard'
import { vehicle } from './fixtures'

const now = new Date('2030-01-02T12:00:00').getTime()

test('displays vehicle metadata, future countdown and navigates to detail', async () => {
  const user = userEvent.setup()
  render(
    <MemoryRouter initialEntries={['/vehicles']}>
      <Routes>
        <Route
          path="/vehicles"
          element={<VehicleCard vehicle={vehicle} now={now} />}
        />
        <Route path="/vehicles/:id" element={<p>Vehicle detail route</p>} />
      </Routes>
    </MemoryRouter>,
  )
  expect(
    screen.getByRole('heading', { name: '2025 Mazda CX-5' }),
  ).toBeInTheDocument()
  expect(screen.getByText('2.5L I4 | 24,534 km')).toBeInTheDocument()
  expect(screen.getByText('Mississauga, Ontario')).toBeInTheDocument()
  expect(screen.getByText('$20,500')).toBeInTheDocument()
  expect(screen.getByText('Starts in 1d')).toBeInTheDocument()
  expect(screen.getByRole('img', { name: '2025 Mazda CX-5' })).toHaveAttribute(
    'src',
    vehicle.images[0],
  )
  await user.click(screen.getByRole('button'))
  expect(screen.getByText('Vehicle detail route')).toBeInTheDocument()
})

test('shows missing-image and invalid-date states without a countdown', () => {
  render(
    <MemoryRouter>
      <VehicleCard
        vehicle={{ ...vehicle, images: [], auction_start: 'invalid' }}
        now={now}
      />
    </MemoryRouter>,
  )
  expect(
    screen.getByRole('img', { name: 'No image available' }),
  ).toBeInTheDocument()
  expect(screen.getByText('Auction start unavailable')).toBeInTheDocument()
  expect(screen.queryByText(/Starts in/)).not.toBeInTheDocument()
})

test('shows the full auction date tooltip only when its text overflows', async () => {
  render(
    <MemoryRouter>
      <VehicleCard vehicle={vehicle} now={now} />
    </MemoryRouter>,
  )
  const date = screen.getByText(/^Auction starts/)
  Object.defineProperties(date, {
    scrollWidth: { value: 300 },
    clientWidth: { value: 100 },
  })
  if (!date.parentElement) throw new Error('Auction date container is missing')
  fireEvent.mouseEnter(date.parentElement)
  expect(await screen.findByRole('tooltip')).toHaveTextContent(
    date.textContent ?? '',
  )
})
