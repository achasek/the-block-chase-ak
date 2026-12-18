import { expect, test } from '@playwright/test'
import { vehicles } from './vehicles'

const status = (page: import('@playwright/test').Page) =>
  page.getByRole('status').first()

test.beforeEach(async ({ page }) => {
  await page.goto('/vehicles')
})

test('paginates through the catalog', async ({ page }) => {
  await expect(status(page)).toContainText(
    `Showing 1–12 of ${vehicles.length} vehicles`,
  )
  await page.getByRole('button', { name: 'Go to page 2' }).click()
  await expect(status(page)).toContainText(
    `Showing 13–24 of ${vehicles.length} vehicles`,
  )
  await page.getByRole('button', { name: 'Go to previous page' }).click()
  await expect(status(page)).toContainText('Showing 1–12')
})

test('searches by make and model and shows an empty state', async ({
  page,
}) => {
  const search = page.getByRole('searchbox', { name: 'Search vehicles' })
  const target = vehicles[0]
  const expected = vehicles.filter(
    (vehicle) => vehicle.make === target.make && vehicle.model === target.model,
  ).length

  await search.fill(`${target.make} ${target.model}`)
  await expect(status(page)).toContainText(`of ${expected} vehicle`)

  await search.fill('no-such-vehicle-xyz')
  await expect(
    page.getByText('No vehicles match your search and filters.'),
  ).toBeVisible()

  await search.clear()
  await expect(status(page)).toContainText(`of ${vehicles.length} vehicles`)
})

test('filters by fuel type and clears the filter', async ({ page }) => {
  const clear = page.getByRole('button', { name: 'Clear filters' })
  const electric = vehicles.filter(
    (vehicle) => vehicle.fuel_type === 'electric',
  )
  await expect(clear).toBeDisabled()

  await page.getByRole('combobox', { name: 'Fuel type' }).click()
  await page.getByRole('option', { name: 'electric' }).click()
  await expect(status(page)).toContainText(`of ${electric.length} vehicles`)
  await expect(clear).toBeEnabled()

  await clear.click()
  await expect(status(page)).toContainText(`of ${vehicles.length} vehicles`)
  await expect(clear).toBeDisabled()
})

test('combines a filter with search, and clearing keeps the search', async ({
  page,
}) => {
  const target = vehicles.find((vehicle) => vehicle.fuel_type === 'diesel')!
  const search = page.getByRole('searchbox', { name: 'Search vehicles' })
  const expected = vehicles.filter(
    (vehicle) => vehicle.fuel_type === 'diesel' && vehicle.make === target.make,
  ).length

  await page.getByRole('combobox', { name: 'Fuel type' }).click()
  await page.getByRole('option', { name: 'diesel' }).click()
  await search.fill(target.make)
  await expect(status(page)).toContainText(`of ${expected} vehicle`)

  await page.getByRole('button', { name: 'Clear filters' }).click()
  await expect(search).toHaveValue(target.make)
})

test('narrows the starting bid range with the keyboard', async ({ page }) => {
  const minimum = page.getByRole('slider', { name: 'Minimum starting bid' })
  const clear = page.getByRole('button', { name: 'Clear filters' })

  await minimum.focus()
  await minimum.press('End')
  await expect(clear).toBeEnabled()
  await expect(status(page)).not.toContainText(`of ${vehicles.length} vehicles`)

  await clear.click()
  await expect(status(page)).toContainText(`of ${vehicles.length} vehicles`)
})
