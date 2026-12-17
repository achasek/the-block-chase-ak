import { fireEvent, render, screen } from '@testing-library/react'
import { VehiclePhoto } from '../src/components/VehiclePhoto/VehiclePhoto'

test('uses the original image, then provides an accessible placeholder on failure', () => {
  render(
    <VehiclePhoto
      src="/vehicle.jpg"
      alt="Vehicle photo"
      placeholder="Mazda Photo 1"
    />,
  )
  const image = screen.getByRole('img', { name: 'Vehicle photo' })
  expect(image).toHaveAttribute('src', '/vehicle.jpg')
  fireEvent.error(image)
  expect(
    screen.getByRole('img', {
      name: 'Vehicle photo (placeholder; original image unavailable)',
    }),
  ).toBeInTheDocument()
  expect(screen.getByText('Mazda Photo 1')).toBeInTheDocument()
})

test('keeps decorative placeholders hidden from assistive technology', () => {
  const { container } = render(
    <VehiclePhoto src="/vehicle.jpg" alt="" placeholder="Thumbnail" />,
  )
  fireEvent.error(screen.getByAltText(''))
  expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true')
})
