import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Filter } from '../src/components/Filter/Filter'

test('lists filter options and reports the selection', async () => {
  const user = userEvent.setup()
  const onChange = jest.fn()
  render(
    <Filter
      label="Make"
      value=""
      options={['Ford', 'Mazda']}
      onChange={onChange}
    />,
  )

  await user.click(screen.getByRole('combobox', { name: 'Make' }))
  expect(screen.getByRole('option', { name: 'All' })).toBeInTheDocument()
  await user.click(screen.getByRole('option', { name: 'Mazda' }))
  expect(onChange).toHaveBeenCalledWith('Mazda')
})

test('can clear a selected option', async () => {
  const user = userEvent.setup()
  const onChange = jest.fn()
  render(
    <Filter label="Make" value="Ford" options={['Ford']} onChange={onChange} />,
  )
  await user.click(screen.getByRole('combobox', { name: 'Make' }))
  await user.click(screen.getByRole('option', { name: 'All' }))
  expect(onChange).toHaveBeenCalledWith('')
})
