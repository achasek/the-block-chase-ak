import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { BidModal } from '../src/components/BidModal/BidModal'
import { BidConflictError } from '../src/utils'

test('requires a bid above the current amount and validates the optional maximum', async () => {
  const user = userEvent.setup()
  const onConfirm = jest.fn().mockResolvedValue(undefined)
  render(
    <BidModal
      startingBid={100}
      currentBid={200}
      onCancel={jest.fn()}
      onConfirm={onConfirm}
    />,
  )
  const amount = screen.getByRole('textbox', { name: 'Bid amount' })
  expect(amount).toHaveValue('201')
  await user.clear(amount)
  await user.type(amount, '200')
  await user.click(screen.getByRole('button', { name: 'Confirm Bid' }))
  expect(amount).toHaveAttribute('aria-invalid', 'true')
  expect(onConfirm).not.toHaveBeenCalled()
  await user.clear(amount)
  await user.type(amount, '250')
  await user.type(
    screen.getByRole('textbox', { name: 'Max bid amount (optional)' }),
    '249',
  )
  await user.click(screen.getByRole('button', { name: 'Confirm Bid' }))
  expect(
    screen.getByText(
      'Enter a whole-dollar amount at least as large as your bid.',
    ),
  ).toBeInTheDocument()
  expect(onConfirm).not.toHaveBeenCalled()
  await user.clear(
    screen.getByRole('textbox', { name: 'Max bid amount (optional)' }),
  )
  await user.type(
    screen.getByRole('textbox', { name: 'Max bid amount (optional)' }),
    '300',
  )
  await user.type(
    screen.getByRole('textbox', { name: 'Notes (optional)' }),
    'Example',
  )
  await user.click(screen.getByRole('button', { name: 'Confirm Bid' }))
  await waitFor(() => expect(onConfirm).toHaveBeenCalledWith(250))
})

test('uses the starting bid when no current bid exists and allows cancellation', async () => {
  const onCancel = jest.fn()
  render(
    <BidModal
      startingBid={100}
      currentBid={null}
      onCancel={onCancel}
      onConfirm={jest.fn()}
    />,
  )
  expect(screen.getByRole('textbox', { name: 'Bid amount' })).toHaveValue('100')
  await userEvent.click(screen.getByRole('button', { name: 'Cancel' }))
  expect(onCancel).toHaveBeenCalledTimes(1)
})

test('accepts the starting bid when there is no current bid', async () => {
  const onConfirm = jest.fn().mockResolvedValue(undefined)
  render(
    <BidModal
      startingBid={100}
      currentBid={null}
      onCancel={jest.fn()}
      onConfirm={onConfirm}
    />,
  )
  await userEvent.click(screen.getByRole('button', { name: 'Confirm Bid' }))
  expect(onConfirm).toHaveBeenCalledWith(100)
})

test.each(['0', '-1', '200.5', '9007199254740992'])(
  'rejects invalid amount %s',
  async (value) => {
    const user = userEvent.setup()
    const onConfirm = jest.fn()
    render(
      <BidModal
        startingBid={100}
        currentBid={200}
        onCancel={jest.fn()}
        onConfirm={onConfirm}
      />,
    )
    const amount = screen.getByRole('textbox', { name: 'Bid amount' })
    await user.clear(amount)
    await user.type(amount, value)
    await user.click(screen.getByRole('button', { name: 'Confirm Bid' }))
    expect(amount).toHaveAttribute('aria-invalid', 'true')
    expect(onConfirm).not.toHaveBeenCalled()
  },
)

test('prevents cancellation and duplicate submission while saving', async () => {
  const onCancel = jest.fn()
  let finish: (() => void) | undefined
  const onConfirm = jest.fn(
    () =>
      new Promise<void>((resolve) => {
        finish = resolve
      }),
  )
  render(
    <BidModal
      startingBid={100}
      currentBid={200}
      onCancel={onCancel}
      onConfirm={onConfirm}
    />,
  )
  await userEvent.click(screen.getByRole('button', { name: 'Confirm Bid' }))
  expect(screen.getByRole('button', { name: 'Saving...' })).toBeDisabled()
  expect(screen.getByRole('button', { name: 'Cancel' })).toBeDisabled()
  expect(onConfirm).toHaveBeenCalledTimes(1)
  expect(onCancel).not.toHaveBeenCalled()
  finish?.()
  await waitFor(() =>
    expect(screen.getByRole('button', { name: 'Confirm Bid' })).toBeEnabled(),
  )
})

test('surfaces conflicts and prevents bidding above safe integer limits', async () => {
  const consoleError = jest.spyOn(console, 'error').mockImplementation(() => {})
  const { rerender } = render(
    <BidModal
      startingBid={100}
      currentBid={200}
      onCancel={jest.fn()}
      onConfirm={jest.fn().mockRejectedValue(new BidConflictError(300))}
    />,
  )
  await userEvent.click(screen.getByRole('button', { name: 'Confirm Bid' }))
  expect(await screen.findByRole('alert')).toHaveTextContent(
    'The current bid changed',
  )
  expect(consoleError).toHaveBeenCalled()
  rerender(
    <BidModal
      startingBid={100}
      currentBid={Number.MAX_SAFE_INTEGER}
      onCancel={jest.fn()}
      onConfirm={jest.fn()}
    />,
  )
  expect(
    screen.getByText('No higher whole-dollar bid can be entered.'),
  ).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Confirm Bid' })).toBeDisabled()
})

test('shows a save error and keeps the dialog open when persistence fails', async () => {
  jest.spyOn(console, 'error').mockImplementation(() => {})
  render(
    <BidModal
      startingBid={100}
      currentBid={200}
      onCancel={jest.fn()}
      onConfirm={jest.fn().mockRejectedValue(new Error('offline'))}
    />,
  )
  await userEvent.click(screen.getByRole('button', { name: 'Confirm Bid' }))
  expect(await screen.findByRole('alert')).toHaveTextContent(
    'Unable to save the bid.',
  )
  expect(screen.getByRole('dialog')).toBeInTheDocument()
})
