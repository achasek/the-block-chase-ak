import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { SearchBar } from '../src/components/SearchBar/SearchBar'

test('shows controlled text and reports edits', async () => {
  const user = userEvent.setup()
  const onChange = jest.fn()
  const { rerender } = render(<SearchBar value="Mazda" onChange={onChange} />)
  const input = screen.getByRole('searchbox', { name: 'Search vehicles' })
  expect(input).toHaveValue('Mazda')
  await user.clear(input)
  expect(onChange).toHaveBeenCalledWith('')
  rerender(<SearchBar value="" onChange={onChange} />)
  await user.type(input, 'F')
  expect(onChange).toHaveBeenLastCalledWith('F')
})
