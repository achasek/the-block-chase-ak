import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { SideBar } from '../src/components/SideBar/SideBar'

test('clear is disabled at the defaults and enabled by a selected filter or range', async () => {
  const onClear = jest.fn()
  const onChange = jest.fn()
  const filters = [
    { id: 'make', label: 'Make', value: '', options: ['Mazda'], onChange },
  ]
  const props = {
    filters,
    priceRange: [1000, 5000] as [number, number],
    priceBounds: [1000, 5000] as [number, number],
    onPriceChange: jest.fn(),
    onClear,
  }
  const { rerender } = render(<SideBar {...props} />)
  expect(
    screen.getByRole('complementary', { name: 'Vehicle filters' }),
  ).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Clear filters' })).toBeDisabled()
  rerender(<SideBar {...props} filters={[{ ...filters[0], value: 'Mazda' }]} />)
  await userEvent.click(screen.getByRole('button', { name: 'Clear filters' }))
  expect(onClear).toHaveBeenCalledTimes(1)
  rerender(<SideBar {...props} priceRange={[1100, 5000]} />)
  expect(screen.getByRole('button', { name: 'Clear filters' })).toBeEnabled()
})
