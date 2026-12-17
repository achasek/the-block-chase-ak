import { act, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { VehicleGrid } from '../src/components/VehicleGrid/VehicleGrid'
import { vehicle } from './fixtures'

afterEach(() => jest.useRealTimers())

test('renders each vehicle and updates countdowns over time', () => {
  jest.useFakeTimers()
  jest.setSystemTime(new Date('2030-01-03T11:58:30'))
  render(
    <MemoryRouter>
      <VehicleGrid
        vehicles={[vehicle, { ...vehicle, id: 'second', model: 'CX-30' }]}
      />
    </MemoryRouter>,
  )
  expect(
    screen.getByRole('heading', { name: '2025 Mazda CX-5' }),
  ).toBeInTheDocument()
  expect(
    screen.getByRole('heading', { name: '2025 Mazda CX-30' }),
  ).toBeInTheDocument()
  expect(screen.getAllByText('Starts in 2m')).toHaveLength(2)
  act(() => jest.advanceTimersByTime(31000))
  expect(screen.getAllByText('Starts in 1m')).toHaveLength(2)
  act(() => jest.advanceTimersByTime(59000))
  expect(screen.queryByText(/Starts in/)).not.toBeInTheDocument()
})

test('renders an empty grid when there are no vehicles', () => {
  const { container } = render(<VehicleGrid vehicles={[]} />)
  expect(container.querySelectorAll('h2')).toHaveLength(0)
})
