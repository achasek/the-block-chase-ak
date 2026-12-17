import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from '../src/App'

jest.mock('../src/pages/HomePage/HomePage', () => () => <div>Home page</div>)

test('shares the decorative background when navigating between catalog and detail', async () => {
  const user = userEvent.setup()
  window.history.pushState({}, '', '/vehicles')
  render(<App />)

  const background = screen.getByTestId('wave-background')
  expect(background).toHaveAttribute('aria-hidden', 'true')
  await user.click(screen.getByRole('button', { name: /2025 Mazda CX-5/ }))
  expect(screen.getByRole('link', { name: /Back to catalog/i })).toBeVisible()
  expect(screen.getByTestId('wave-background')).toBe(background)

  await user.click(screen.getByRole('link', { name: /Back to catalog/i }))
  expect(screen.getByRole('heading', { name: 'Vehicle Catalog' })).toBeVisible()
  expect(screen.getByTestId('wave-background')).toBe(background)
})

test('keeps the background on missing-vehicle pages but not the home page', () => {
  window.history.pushState({}, '', '/vehicles/not-a-vehicle')
  const { unmount } = render(<App />)
  expect(
    screen.getByRole('heading', { name: 'Vehicle not found' }),
  ).toBeVisible()
  expect(screen.getByTestId('wave-background')).toBeInTheDocument()

  unmount()
  window.history.pushState({}, '', '/')
  render(<App />)
  expect(screen.getByText('Home page')).toBeInTheDocument()
  expect(screen.queryByTestId('wave-background')).not.toBeInTheDocument()
})
