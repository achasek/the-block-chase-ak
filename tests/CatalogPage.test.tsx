import { fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { CatalogPage } from '../src/pages/CatalogPage/CatalogPage'
import vehicles from '../data/vehicles.json'

const renderCatalog = () =>
  render(
    <MemoryRouter>
      <CatalogPage />
    </MemoryRouter>,
  )

test('renders at most twelve vehicles, navigates pages, and displays the partial last page', async () => {
  const user = userEvent.setup()
  renderCatalog()
  const count = vehicles.length
  const lastPage = Math.ceil(count / 12)
  expect(screen.getAllByRole('heading', { level: 2 })).toHaveLength(13)
  expect(screen.getByRole('status')).toHaveTextContent(
    `Showing 1–12 of ${count} vehicles`,
  )
  expect(
    screen.getByRole('heading', {
      name: `${vehicles[0].year} ${vehicles[0].make} ${vehicles[0].model}`,
    }),
  ).toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'Go to page 2' }))
  expect(screen.getByRole('status')).toHaveTextContent(
    `Showing 13–24 of ${count} vehicles`,
  )
  expect(
    screen.getByRole('heading', {
      name: `${vehicles[12].year} ${vehicles[12].make} ${vehicles[12].model}`,
    }),
  ).toBeInTheDocument()
  while (!screen.queryByRole('button', { name: `Go to page ${lastPage}` })) {
    await user.click(screen.getByRole('button', { name: 'Go to next page' }))
  }
  await user.click(
    screen.getByRole('button', { name: `Go to page ${lastPage}` }),
  )
  expect(screen.getByRole('status')).toHaveTextContent(
    `Showing ${(lastPage - 1) * 12 + 1}–${count} of ${count} vehicles`,
  )
  expect(screen.getAllByRole('heading', { level: 2 })).toHaveLength(
    count - (lastPage - 1) * 12 + 1,
  )
  expect(screen.getByRole('button', { name: 'Go to next page' })).toBeDisabled()
})

test('search resets pagination, applies to the whole dataset, and handles no matches', async () => {
  const user = userEvent.setup()
  renderCatalog()
  await user.click(screen.getByRole('button', { name: 'Go to page 2' }))
  const search = screen.getByRole('searchbox', { name: 'Search vehicles' })
  await user.type(search, 'no-such-vehicle')
  expect(screen.getByRole('status')).toHaveTextContent(
    'No vehicles match your search and filters.',
  )
  expect(
    screen.queryByRole('navigation', { name: 'Vehicle pages' }),
  ).not.toBeInTheDocument()
  await user.clear(search)
  expect(screen.getByRole('status')).toHaveTextContent(
    `Showing 1–12 of ${vehicles.length} vehicles`,
  )
  expect(screen.getByRole('button', { name: 'page 1' })).toHaveAttribute(
    'aria-current',
    'page',
  )
})

test('filter and range changes reset the page and clear filters preserves the search', async () => {
  const user = userEvent.setup()
  renderCatalog()
  await user.click(screen.getByRole('button', { name: 'Go to page 2' }))
  await user.click(screen.getByRole('combobox', { name: 'Make' }))
  await user.click(
    within(screen.getByRole('listbox')).getByRole('option', {
      name: vehicles[0].make,
    }),
  )
  expect(screen.getByRole('status')).toHaveTextContent(/^Showing 1–/)
  const search = screen.getByRole('searchbox', { name: 'Search vehicles' })
  await user.type(search, vehicles[0].make)
  await user.click(screen.getByRole('button', { name: 'Clear filters' }))
  expect(search).toHaveValue(vehicles[0].make)
  expect(screen.getByRole('status')).toHaveTextContent(/^Showing 1–/)
  await user.clear(search)
  await user.click(screen.getByRole('button', { name: 'Go to page 2' }))
  fireEvent.keyDown(
    screen.getByRole('slider', { name: 'Minimum starting bid' }),
    { key: 'ArrowRight' },
  )
  expect(screen.getByRole('status')).toHaveTextContent(/^Showing 1–/)
})

test('fuel type filters the full catalog, resets pagination, and clears while preserving search', async () => {
  const user = userEvent.setup()
  renderCatalog()
  const hybridCount = vehicles.filter(
    (vehicle) => vehicle.fuel_type === 'hybrid',
  ).length
  const fordHybridCount = vehicles.filter(
    (vehicle) => vehicle.fuel_type === 'hybrid' && vehicle.make === 'Ford',
  ).length

  await user.click(screen.getByRole('button', { name: 'Go to page 2' }))
  await user.click(screen.getByRole('combobox', { name: 'Fuel type' }))
  await user.click(
    within(screen.getByRole('listbox')).getByRole('option', { name: 'hybrid' }),
  )
  expect(screen.getByRole('status')).toHaveTextContent(
    `Showing 1–12 of ${hybridCount} vehicles`,
  )
  expect(screen.getByRole('button', { name: 'page 1' })).toHaveAttribute(
    'aria-current',
    'page',
  )

  await user.click(screen.getByRole('combobox', { name: 'Make' }))
  await user.click(
    within(screen.getByRole('listbox')).getByRole('option', { name: 'Ford' }),
  )
  expect(screen.getByRole('status')).toHaveTextContent(
    `of ${fordHybridCount} vehicles`,
  )
  const search = screen.getByRole('searchbox', { name: 'Search vehicles' })
  await user.type(search, 'Ford')
  expect(screen.getByRole('status')).toHaveTextContent(
    `of ${fordHybridCount} vehicles`,
  )
  await user.click(screen.getByRole('button', { name: 'Clear filters' }))
  expect(search).toHaveValue('Ford')
  await user.click(screen.getByRole('combobox', { name: 'Fuel type' }))
  expect(
    within(screen.getByRole('listbox')).getByRole('option', { name: 'All' }),
  ).toHaveAttribute('aria-selected', 'true')
  await user.keyboard('{Escape}')
  expect(screen.getByRole('button', { name: 'Clear filters' })).toBeDisabled()
  const fordCount = vehicles.filter((vehicle) =>
    [vehicle.year, vehicle.make, vehicle.model, vehicle.trim]
      .join(' ')
      .toLowerCase()
      .includes('ford'),
  ).length
  expect(screen.getByRole('status')).toHaveTextContent(
    `of ${fordCount} vehicles`,
  )
})

test('fuel type and make options reflect each other and All restores the catalog', async () => {
  const user = userEvent.setup()
  renderCatalog()
  await user.click(screen.getByRole('combobox', { name: 'Fuel type' }))
  await user.click(
    within(screen.getByRole('listbox')).getByRole('option', {
      name: 'electric',
    }),
  )
  await user.click(screen.getByRole('combobox', { name: 'Make' }))
  const makes = within(screen.getByRole('listbox'))
  expect(makes.getByRole('option', { name: 'Tesla' })).toBeInTheDocument()
  expect(makes.queryByRole('option', { name: 'Mazda' })).not.toBeInTheDocument()
  await user.click(makes.getByRole('option', { name: 'Tesla' }))
  await user.click(screen.getByRole('combobox', { name: 'Fuel type' }))
  const fuels = within(screen.getByRole('listbox'))
  expect(fuels.getByRole('option', { name: 'electric' })).toBeInTheDocument()
  expect(
    fuels.queryByRole('option', { name: 'gasoline' }),
  ).not.toBeInTheDocument()
  await user.click(fuels.getByRole('option', { name: 'All' }))
  await user.click(screen.getByRole('combobox', { name: 'Make' }))
  await user.click(
    within(screen.getByRole('listbox')).getByRole('option', { name: 'All' }),
  )
  expect(screen.getByRole('status')).toHaveTextContent(
    `Showing 1–12 of ${vehicles.length} vehicles`,
  )
  expect(screen.getByRole('button', { name: 'Clear filters' })).toBeDisabled()
})
