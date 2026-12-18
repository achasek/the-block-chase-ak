import { expect, test } from '@playwright/test'
import { galleryVehicle, title } from './vehicles'

test('landing page leads to the catalog and back', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('img', { name: 'OPENLANE' })).toHaveCount(0)
  await page.getByRole('link', { name: 'Explore inventory' }).click()

  await expect(page).toHaveURL(/\/vehicles$/)
  await expect(page.getByRole('img', { name: 'OPENLANE' })).toBeVisible()
  await expect(
    page.getByRole('complementary', { name: 'Vehicle filters' }),
  ).toBeVisible()
  await expect(page.getByRole('status')).toContainText(
    'Showing 1–12 of 200 vehicles',
  )
})

test('opens a vehicle from the catalog and returns to it', async ({ page }) => {
  await page.goto('/vehicles')
  await page
    .getByRole('searchbox', { name: 'Search vehicles' })
    .fill(title(galleryVehicle))
  await page
    .getByRole('heading', {
      name: `${galleryVehicle.year} ${galleryVehicle.make} ${galleryVehicle.model}`,
    })
    .first()
    .click()

  await expect(page).toHaveURL(new RegExp(`/vehicles/${galleryVehicle.id}$`))
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    title(galleryVehicle),
  )

  await page.getByRole('link', { name: 'Back to catalog' }).click()
  await expect(page).toHaveURL(/\/vehicles$/)
})

test('shows a not-found message for an unknown vehicle', async ({ page }) => {
  await page.goto('/vehicles/does-not-exist')
  await expect(
    page.getByRole('heading', { name: 'Vehicle not found' }),
  ).toBeVisible()
  await page.getByRole('link', { name: 'Back to catalog' }).click()
  await expect(page).toHaveURL(/\/vehicles$/)
})
