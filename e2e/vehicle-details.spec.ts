import { expect, test } from '@playwright/test'
import {
  bidVehicle,
  conflictVehicle,
  galleryVehicle,
  minimumBid,
  money,
  title,
} from './vehicles'

test('shows vehicle details and navigates the photo gallery', async ({
  page,
}) => {
  await page.goto(`/vehicles/${galleryVehicle.id}`)

  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    title(galleryVehicle),
  )
  for (const heading of ['Auction', 'Vehicle details', 'Condition']) {
    await expect(
      page.getByRole('heading', { level: 2, name: heading }),
    ).toBeVisible()
  }
  await expect(
    page.getByText(money(galleryVehicle.starting_bid)).first(),
  ).toBeVisible()

  const count = galleryVehicle.images.length
  await expect(page.getByText(`1 / ${count}`)).toBeVisible()
  await page.getByRole('button', { name: 'Next photo' }).click()
  await expect(page.getByText(`2 / ${count}`)).toBeVisible()
  await page.getByRole('button', { name: 'Previous photo' }).click()
  await page.getByRole('button', { name: 'Previous photo' }).click()
  await expect(page.getByText(`${count} / ${count}`)).toBeVisible()
  await page.getByRole('button', { name: 'Show photo 1' }).click()
  await expect(page.getByText(`1 / ${count}`)).toBeVisible()
})

test('shows a live auction countdown for an upcoming auction', async ({
  page,
}) => {
  // A fixed past date keeps the auction upcoming whenever the suite runs.
  await page.clock.install({ time: new Date('2020-01-01T00:00:00Z') })
  await page.goto(`/vehicles/${galleryVehicle.id}`)
  const banner = page.getByText(/^Auction starts in /)
  await expect(banner).toBeVisible()
  const first = await banner.textContent()
  await expect
    .poll(async () => banner.textContent(), { timeout: 5000 })
    .not.toBe(first)
})

test.describe('placing a mock bid', () => {
  test('validates the amount before sending', async ({ page }) => {
    await page.goto(`/vehicles/${bidVehicle.id}`)
    await page.getByRole('button', { name: 'Place Bid' }).click()

    const dialog = page.getByRole('dialog', { name: 'Place a mock bid' })
    await expect(
      dialog.getByRole('textbox', { name: /^Bid amount/ }),
    ).toHaveValue(String(minimumBid(bidVehicle)))

    await dialog
      .getByRole('textbox', { name: /^Bid amount/ })
      .fill(String(minimumBid(bidVehicle) - 1))
    await dialog.getByRole('button', { name: 'Confirm Bid' }).click()
    await expect(
      dialog.getByText(/Enter a whole-dollar amount of at least/),
    ).toBeVisible()
    await expect(dialog).toBeVisible()

    await dialog.getByRole('button', { name: 'Cancel' }).click()
    await expect(dialog).toBeHidden()
  })

  test('saves a bid through the dev server and updates the page', async ({
    page,
  }) => {
    const amount = minimumBid(bidVehicle) + 500
    await page.goto(`/vehicles/${bidVehicle.id}`)
    await page.getByRole('button', { name: 'Place Bid' }).click()

    const dialog = page.getByRole('dialog', { name: 'Place a mock bid' })
    await dialog
      .getByRole('textbox', { name: /^Bid amount/ })
      .fill(String(amount))
    await dialog.getByRole('button', { name: 'Confirm Bid' }).click()

    await expect(dialog).toBeHidden()
    await expect(
      page.getByRole('status').filter({ hasText: 'Mock bid of' }),
    ).toContainText(money(amount))
    await expect(page.getByText('Current bid').last()).toBeVisible()
    await expect(page.getByText(money(amount)).last()).toBeVisible()
  })

  test('reports a conflict and lets the user retry with a higher amount', async ({
    page,
    request,
  }) => {
    await page.goto(`/vehicles/${conflictVehicle.id}`)
    await page.getByRole('button', { name: 'Place Bid' }).click()
    const dialog = page.getByRole('dialog', { name: 'Place a mock bid' })

    // Another bidder wins first, after this page has loaded.
    const rival = minimumBid(conflictVehicle) + 1000
    const response = await request.post('/api/bids', {
      data: { vehicleId: conflictVehicle.id, amount: rival },
    })
    expect(response.status()).toBe(200)

    await dialog.getByRole('button', { name: 'Confirm Bid' }).click()
    await expect(dialog.getByRole('alert')).toContainText(
      'The current bid changed',
    )
    await expect(dialog.getByText(`at least ${money(rival + 1)}`)).toBeVisible()

    await dialog
      .getByRole('textbox', { name: /^Bid amount/ })
      .fill(String(rival + 1))
    await dialog.getByRole('button', { name: 'Confirm Bid' }).click()
    await expect(dialog).toBeHidden()
    await expect(
      page.getByRole('status').filter({ hasText: 'Mock bid of' }),
    ).toContainText(money(rival + 1))
  })
})
