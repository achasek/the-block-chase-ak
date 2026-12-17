import { fireEvent, render, screen } from '@testing-library/react'
import { Slider } from '../src/components/Slider/Slider'

test('shows inclusive endpoints and reports keyboard range changes', () => {
  const onChange = jest.fn()
  render(
    <Slider min={1000} max={5000} value={[2000, 4000]} onChange={onChange} />,
  )
  const minimum = screen.getByRole('slider', { name: 'Minimum starting bid' })
  const maximum = screen.getByRole('slider', { name: 'Maximum starting bid' })
  expect(minimum).toHaveAttribute('aria-valuenow', '2000')
  expect(maximum).toHaveAttribute('aria-valuenow', '4000')
  expect(screen.getByText('$2,000')).toBeInTheDocument()
  expect(screen.getByText('$4,000')).toBeInTheDocument()
  fireEvent.keyDown(minimum, { key: 'ArrowRight' })
  expect(onChange).toHaveBeenCalledWith([2100, 4000])
})

test('disables both handles for a single price', () => {
  render(
    <Slider min={1000} max={1000} value={[1000, 1000]} onChange={jest.fn()} />,
  )
  for (const handle of screen.getAllByRole('slider'))
    expect(handle).toBeDisabled()
})
