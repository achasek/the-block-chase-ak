# Extending the Vehicle Details Card

The vehicle page is rendered by
[`VehiclePage.tsx`](../src/pages/VehiclePage/VehiclePage.tsx), which looks up
a vehicle by route ID and renders
[`VehicleDetailsCard.tsx`](../src/components/VehicleDetailsCard/VehicleDetailsCard.tsx).
Individual label/value pairs use
[`VehiclesDetailBox.tsx`](../src/components/VehiclesDetailBox/VehiclesDetailBox.tsx).
The examples below describe changes a contributor can make; they are not
features already implemented. For the bid flow behind **Place Bid**, see the
[mock backend guide](mock-backend-setup.md). For catalog filters, see the
[filter guide](extending-custom-filter.md).

## How the card is organized

`VehicleDetailsCard` takes one prop, `vehicle: Vehicle`. The type in
[`src/types.ts`](../src/types.ts) is inferred from
[`data/vehicles.json`](../data/vehicles.json), so the dataset is the source of
truth for available fields. The card renders a two-column grid (stacked on
small screens):

| Area                 | Contents                                                                                                                                                                     |
| -------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Left: photos         | Main photo (`VehiclePhoto`), the live countdown banner across its top, previous/next controls, and a thumbnail strip. `imageIndex` state drives selection.                   |
| Right: summary panel | Title, odometer, auction start, then sections separated by `Divider`: **Auction**, **Vehicle details**, **Condition** (with damage notes), market data, history, bid action. |
| Right: bid action    | Current/starting bid, success alert, **Place Bid** button, and `BidModal`.                                                                                                   |

Conventions to follow:

- Each section is an `h2` (`Typography component="h2" variant="h6"`) followed
  by a `dl` grid of `VehiclesDetailBox` items. `VehiclesDetailBox` renders a
  `dt`/`dd` pair and requires a **string** `value`; convert numbers, booleans,
  and nulls before passing them in.
- Format numbers with the shared formatters in
  [`src/utils.ts`](../src/utils.ts) (`bidFormatter`, `odometerFormatter`)
  rather than ad hoc formatting.
- Local state (`imageIndex`, `currentBid`, `confirmedBid`, `now`) lives in the
  card. `currentBid` is copied from the vehicle so a saved bid can update the
  display without reloading. If you show a value that bids can change, read it
  from state, not from `vehicle`.
- The card is keyed by vehicle ID in `VehiclePage`, so its state resets when
  the route changes to another vehicle.
- Auction times have no timezone. The card treats the clock time as UTC for
  the displayed date and uses local time for the countdown; keep new
  time-based UI consistent with that note.

## Example: add a field that already exists in the dataset

Most dataset fields are already displayed. `reserve_price` and `id` are not,
and `reserve_price` is intentionally hidden from bidders, so do not surface it
without a product decision. To add a field, place a `VehiclesDetailBox` in the
matching `dl` of `VehicleDetailsCard.tsx`. For example, a `Lot` row already
sits in **Vehicle details**:

```tsx
<VehiclesDetailBox label="Lot" value={vehicle.lot} />
```

Add new rows the same way, converting non-string values with `String(...)` or
a formatter. Avoid showing the same value in two places.

## Example: show a derived value

Derived values belong in [`src/utils.ts`](../src/utils.ts) as small pure
functions that are easy to test, not inline in JSX. For example, an odometer
in miles:

```ts
const KM_PER_MILE = 1.609344

export const kilometresToMiles = (km: number) => Math.round(km / KM_PER_MILE)
```

```tsx
<VehiclesDetailBox
  label="Odometer (miles)"
  value={`${odometerFormatter.format(kilometresToMiles(vehicle.odometer_km))} mi`}
/>
```

Add the row to the **Vehicle details** `dl`. Test the helper directly (see
the `auctionCountdown` tests in
[`tests/VehicleDetailsCard.test.tsx`](../tests/VehicleDetailsCard.test.tsx))
and test the rendered label and value.

## Example: show an optional or nullable value

Follow the existing `buy_now_price` pattern: render the row only when the
value exists, and convert to a string.

```tsx
{
  vehicle.buy_now_price !== null && (
    <VehiclesDetailBox
      label="Buy now price"
      value={bidFormatter.format(vehicle.buy_now_price)}
    />
  )
}
```

For arrays, follow the damage notes pattern: render a list when non-empty and
an explicit empty message otherwise, and use stable keys.

## Example: add a new dataset field

To add a field such as `seller_notes: string | null`:

1. Add it to every vehicle in `data/vehicles.json`. If the dataset is
   produced by a script, update the generator as well. Prettier ignores the
   JSON file, and the mock backend rewrites it with two-space indentation, so
   keep that format.
2. Because `Vehicle` is inferred from the JSON, TypeScript will pick up the
   field. Run `npm run test:types` to find consumers affected by the change.
   If the catalog needs it, also update `VehicleOverview` in
   [`src/types.ts`](../src/types.ts).
3. Render it in the card. Handle `null` and empty strings explicitly:

   ```tsx
   <Typography component="h2" variant="h6">
     Seller notes
   </Typography>
   <Typography variant="body2" color="text.secondary">
     {vehicle.seller_notes ?? 'No seller notes provided.'}
   </Typography>
   ```

4. [`tests/fixtures.ts`](../tests/fixtures.ts) spreads the first dataset
   vehicle, so the new field is present in tests. Override it there or per test
   to cover `null` and populated values.

## Example: add a new section

Add a heading and content between existing `Divider` elements so spacing and
heading levels stay consistent (`h2` sections; `h3` for sub-headings):

```tsx
<Divider sx={{ my: 2 }} />
<Typography component="h2" variant="h6" sx={{ mb: 1.5 }}>
  Inspection
</Typography>
<Box component="dl" sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 2, m: 0 }}>
  <VehiclesDetailBox label="Condition grade" value={`${vehicle.condition_grade} / 5`} />
</Box>
```

If a section grows beyond a few rows or needs its own state, extract it to a
component under `src/components/<Name>/<Name>.tsx` that receives only the props
it needs (for example, `vehicle` or a few fields), with its own test file in
`tests/`. Keep bid-related state in `VehicleDetailsCard` so the bid flow stays
in one place.

## Example: add behavior to the photo area

The photo column already hosts overlays. The countdown banner is absolutely
positioned at the top of the photo container and appears only while
`auctionCountdown(...)` returns a value; the gallery controls sit at the
bottom. A new overlay should:

- Be conditional on its data, as the countdown is.
- Not cover the gallery controls, and keep text readable over photos.
- Clean up timers in `useEffect` return functions. The countdown interval
  runs only while an auction is upcoming; follow that pattern and cover the
  cleanup with fake timers, as the existing tests do.
- Be hidden from assistive technology when purely decorative
  (`aria-hidden="true"`, as on the clock icon).

## Adding a new field to the bid flow

Fields sent to the backend are a separate concern. The modal collects an
optional maximum bid and notes, but they are UI-only. Persisting anything new
requires coordinated changes to `BidModal`, `saveCurrentBid`, the plugin in
[`scripts/bid-api.js`](../scripts/bid-api.js), the persistence module, and the
endpoint tests. Follow the
[mock backend guide](mock-backend-setup.md) and keep the changes dev-only.

## Accessibility and layout checklist

- Use real headings, `dl`/`dt`/`dd`, and lists, not styled `div`s.
- Provide accessible names for icon buttons and live regions for updates
  (existing patterns: `aria-label`, `aria-live`, `role="status"`).
- Check narrow (mobile) and wide layouts; long values such as VINs and
  dealership names should wrap (`VehiclesDetailBox` uses
  `overflowWrap: 'anywhere'`).
- Handle missing images, missing bids, and past or invalid auction times.

## Verify the change

Add or update tests in
[`tests/VehicleDetailsCard.test.tsx`](../tests/VehicleDetailsCard.test.tsx)
and, if you change the row component,
[`tests/VehiclesDetailBox.test.tsx`](../tests/VehiclesDetailBox.test.tsx).
Cover populated, empty, and `null` values; changing photos; and state updates
after a saved or conflicting bid when your change displays bid data.

Run from the repository root:

```sh
npm test -- --runInBand tests/VehicleDetailsCard.test.tsx tests/VehiclesDetailBox.test.tsx tests/BidModal.test.tsx
npm run test:types
```

For a visual change, also open a vehicle page on the dev server at desktop
and mobile widths. Do not confirm test bids against the real
`data/vehicles.json` without intending to modify it.
