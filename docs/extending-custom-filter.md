# Extending Catalog Filters

The catalog's reusable dropdown is defined in
[`Filter.tsx`](../src/components/Filter/Filter.tsx). Filter state, option
generation, matching, and pagination live in
[`CatalogPage.tsx`](../src/pages/CatalogPage/CatalogPage.tsx);
[`SideBar.tsx`](../src/components/SideBar/SideBar.tsx) renders the controls
and clear button. The examples below describe changes a contributor can make;
they are not additional filters already implemented.

## How the existing filters work

1. `filterFields` lists each dropdown's vehicle field and label.
   `FilterValues` stores the selected value as a string, with `''` meaning
   **All**.
2. `matchesFilters` combines the dropdown selections with the inclusive
   starting-bid range. It compares field values as strings, so numeric years
   work with the string-valued dropdown.
3. Each dropdown's options come from vehicles matching the price range and
   **other** dropdowns. The field currently being populated is excluded from
   matching, allowing users to change it. An already selected value is kept
   available even if no vehicles match the other filters.
4. Search applies to all filtered results, not just the visible page.
   Pagination then displays up to 12 matching vehicles. Changing a filter,
   price range, or search resets the page to one.
5. **Clear filters** resets dropdowns and price range, but preserves search.
   The clear button is disabled when all filter controls are at their defaults.

`Filter` is a controlled component: it receives a `label`, `value`, string
`options`, and `onChange` callback. It renders the **All** option itself; do
not add an empty string to the options array.

## Example: add a province dropdown

`province` is already present in `VehicleOverview` and the dataset. In
`CatalogPage.tsx`, extend the field union, defaults, and field list:

```ts
type FilterField = 'make' | 'model' | 'year' | 'fuel_type' | 'province'
type FilterValues = Record<FilterField, string>

const emptyFilters: FilterValues = {
  make: '',
  model: '',
  year: '',
  fuel_type: '',
  province: '',
}

const filterFields: { field: FilterField; label: string }[] = [
  { field: 'make', label: 'Make' },
  { field: 'model', label: 'Model' },
  { field: 'year', label: 'Year' },
  { field: 'fuel_type', label: 'Fuel type' },
  { field: 'province', label: 'Province' },
]
```

For a non-null field supporting exact string comparison, these changes are
enough to use the existing `matchesFilters`, dependent option generation,
sidebar rendering, clear action, and page reset. Options are sorted
alphabetically, except years, which are sorted numerically in descending order.
The `filterFields` list and generated `filterOptions` array use the same order;
keep them aligned if changing this mapping.

For example, selecting Ontario restricts results to vehicles in Ontario, and
the make options are derived from Ontario vehicles satisfying the remaining
filters and price range. Entering `Mazda` then searches within those results.
Clearing filters restores all provinces while leaving `Mazda` in the search
box.

## Example: use a dataset field not in `VehicleOverview`

To add a **Drivetrain** dropdown, first add the existing `drivetrain` property
to `VehicleOverview` in [`src/types.ts`](../src/types.ts):

```ts
drivetrain: string
```

Then add `'drivetrain'` to `FilterField`, `drivetrain: ''` to `emptyFilters`,
and `{ field: 'drivetrain', label: 'Drivetrain' }` to `filterFields`, following
the province example. Verify the dataset and type of any field before adding
it. The current generic matching and option generation stringify values, so
nullable, array, object, or specially formatted values need explicit handling
rather than relying on `String(...)`.

## When a filter needs different behavior

The dropdown pattern is for exact selections. A range, checkbox, or derived
filter needs its own typed state and UI, as the starting-bid slider does:

- Add its predicate to `matchesFilters`, so it affects both results and
  dependent dropdown options; account for excluding the filter itself if it
  also derives options from other filters.
- Update relevant `useMemo` dependencies so results and options recalculate.
- Reset pagination when the value changes. Extend `onClear` and the sidebar's
  disabled-state logic so the new control resets and enables **Clear filters**
  when active.
- Preserve filtering before search and pagination, and provide accessible
  labels and keyboard controls. Consider whether new state requires different
  empty, sorting, or missing-value behavior.

## Verify the change

Add focused coverage alongside
[`tests/CatalogPage.test.tsx`](../tests/CatalogPage.test.tsx) and, if the
control itself changes, [`tests/Filter.test.tsx`](../tests/Filter.test.tsx) or
[`tests/SideBar.test.tsx`](../tests/SideBar.test.tsx). Check selection and
**All**, combinations with other filters and price, dependent options,
retention of a selected option with no matches, search within filtered
results, empty results, page reset, and clearing filters while preserving
search.

Run the relevant suites and test type check from the repository root:

```sh
npm test -- --runInBand tests/CatalogPage.test.tsx tests/Filter.test.tsx tests/SideBar.test.tsx
npm run test:types
```
