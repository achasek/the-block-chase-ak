import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { VehicleDetailsCard } from '../src/components/VehicleDetailsCard/VehicleDetailsCard'
import * as utils from '../src/utils'
import { vehicle } from './fixtures'

test('displays details and navigates the photo gallery including wraparound', async () => {
  const user = userEvent.setup()
  render(<VehicleDetailsCard vehicle={vehicle} />)
  expect(
    screen.getByRole('heading', { name: '2025 Mazda CX-5 Turbo' }),
  ).toBeInTheDocument()
  expect(screen.getByText('No damage notes listed.')).toBeInTheDocument()
  expect(screen.getByText('11')).toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'Previous photo' }))
  expect(screen.getByRole('img', { name: /photo 2 of 2/ })).toHaveAttribute(
    'src',
    vehicle.images[1],
  )
  await user.click(screen.getByRole('button', { name: 'Next photo' }))
  expect(screen.getByRole('img', { name: /photo 1 of 2/ })).toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'Show photo 2' }))
  expect(screen.getByRole('button', { name: 'Show photo 2' })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
})

test('saves a mock bid and displays the updated current bid', async () => {
  const user = userEvent.setup()
  const save = jest.spyOn(utils, 'saveCurrentBid').mockResolvedValue(undefined)
  render(<VehicleDetailsCard vehicle={vehicle} />)
  await user.click(screen.getByRole('button', { name: 'Place Bid' }))
  const dialog = screen.getByRole('dialog')
  expect(
    within(dialog).getByRole('textbox', { name: 'Bid amount' }),
  ).toHaveValue('21001')
  await user.click(within(dialog).getByRole('button', { name: 'Confirm Bid' }))
  expect(await screen.findByRole('status')).toHaveTextContent('$21,001')
  expect(save).toHaveBeenCalledWith('test-vehicle', 21001)
  expect(
    screen.getByText('Current bid', { selector: 'dt' }).nextElementSibling,
  ).toHaveTextContent('$21,001')
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
})

test('updates the displayed minimum after a conflicting bid', async () => {
  const user = userEvent.setup()
  jest.spyOn(console, 'error').mockImplementation(() => {})
  jest
    .spyOn(utils, 'saveCurrentBid')
    .mockRejectedValue(new utils.BidConflictError(22000))
  render(<VehicleDetailsCard vehicle={vehicle} />)
  await user.click(screen.getByRole('button', { name: 'Place Bid' }))
  await user.click(screen.getByRole('button', { name: 'Confirm Bid' }))
  expect(await screen.findByRole('alert')).toHaveTextContent(
    'The current bid changed',
  )
  expect(
    screen.getByText('Enter a whole-dollar amount of at least $22,001.'),
  ).toBeInTheDocument()
  expect(screen.queryByRole('status')).not.toBeInTheDocument()
})

test('handles no photos or current bid', () => {
  render(
    <VehicleDetailsCard
      vehicle={{ ...vehicle, images: [], current_bid: null }}
    />,
  )
  expect(screen.getByText('Photo unavailable')).toBeInTheDocument()
  expect(screen.getByText('No bids yet')).toBeInTheDocument()
  expect(screen.getByRole('heading', { name: '$20,500' })).toBeInTheDocument()
})
