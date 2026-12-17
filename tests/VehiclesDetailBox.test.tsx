import { render, screen } from '@testing-library/react'
import { VehiclesDetailBox } from '../src/components/VehiclesDetailBox/VehiclesDetailBox'

test('renders a semantic term and definition', () => {
  render(
    <dl>
      <VehiclesDetailBox label="Engine" value="2.5L I4" />
    </dl>,
  )
  expect(screen.getByText('Engine').tagName).toBe('DT')
  expect(screen.getByText('2.5L I4').tagName).toBe('DD')
  expect(screen.getByText('Engine')).toHaveStyle({ fontWeight: '700' })
})
