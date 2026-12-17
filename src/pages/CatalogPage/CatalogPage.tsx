import Box from '@mui/material/Box'
import Container from '@mui/material/Container'
import Pagination from '@mui/material/Pagination'
import Typography from '@mui/material/Typography'
import { useMemo, useState } from 'react'
import vehiclesJson from '../../../data/vehicles.json'
import { SearchBar } from '../../components/SearchBar/SearchBar'
import { SideBar } from '../../components/SideBar/SideBar'
import { PriceRange } from '../../components/Slider/Slider'
import { VehicleGrid } from '../../components/VehicleGrid/VehicleGrid'
import { VehicleOverview, FilterField, FilterValues } from '../../types'
import { handleQuery } from '../../utils'

const vehicles = vehiclesJson as VehicleOverview[]
const startingBids = vehicles.map((vehicle) => vehicle.starting_bid)
const priceBounds: PriceRange = [
  Math.min(...startingBids),
  Math.max(...startingBids),
]
const PAGE_SIZE = 12

const emptyFilters: FilterValues = {
  make: '',
  model: '',
  year: '',
  fuel_type: '',
}

const filterFields: { field: FilterField; label: string }[] = [
  { field: 'make', label: 'Make' },
  { field: 'model', label: 'Model' },
  { field: 'year', label: 'Year' },
  { field: 'fuel_type', label: 'Fuel type' },
]

const matchesFilters = (
  vehicle: VehicleOverview,
  filters: FilterValues,
  priceRange: PriceRange,
  excludedField?: FilterField,
) =>
  vehicle.starting_bid >= priceRange[0] &&
  vehicle.starting_bid <= priceRange[1] &&
  filterFields.every(
    ({ field }) =>
      field === excludedField ||
      filters[field] === '' ||
      String(vehicle[field]) === filters[field],
  )

/**
 * Filters and searches the full catalog before displaying 12 results per page.
 * Limiting rendered cards reduces DOM and rendering work; changing search or
 * filters returns to the first page. Inventory is still loaded in full.
 *
 * @returns The primary page content of the vehicle catalog.
 * @public
 */
export const CatalogPage = () => {
  const [searchQuery, setSearchQuery] = useState('')
  const [filters, setFilters] = useState<FilterValues>(emptyFilters)
  const [priceRange, setPriceRange] = useState<PriceRange>(priceBounds)
  const [page, setPage] = useState(1)

  const filterOptions = useMemo(() => {
    return filterFields.map(({ field }) => {
      const options = new Set(
        vehicles
          .filter((vehicle) =>
            matchesFilters(vehicle, filters, priceRange, field),
          )
          .map((vehicle) => String(vehicle[field])),
      )
      if (filters[field]) options.add(filters[field])
      return [...options].sort((a, b) =>
        field === 'year' ? Number(b) - Number(a) : a.localeCompare(b),
      )
    })
  }, [filters, priceRange])

  const filteredVehicles = useMemo(
    () =>
      handleQuery(
        searchQuery,
        vehicles.filter((vehicle) =>
          matchesFilters(vehicle, filters, priceRange),
        ),
      ),
    [filters, priceRange, searchQuery],
  )
  const pageCount = Math.ceil(filteredVehicles.length / PAGE_SIZE)
  const currentPage = Math.min(page, Math.max(pageCount, 1))
  const startIndex = (currentPage - 1) * PAGE_SIZE
  const visibleVehicles = filteredVehicles.slice(
    startIndex,
    startIndex + PAGE_SIZE,
  )

  return (
    <Container component="main" maxWidth="lg" sx={{ py: 4 }}>
      <Typography component="h1" variant="h4" sx={{ mb: 3 }}>
        Vehicle Catalog
      </Typography>
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: {
            xs: 'minmax(0, 1fr)',
            md: '240px minmax(0, 1fr)',
          },
          gap: 3,
          alignItems: 'start',
        }}
      >
        <SideBar
          filters={filterFields.map(({ field, label }, index) => ({
            id: field,
            label,
            value: filters[field],
            options: filterOptions[index],
            onChange: (value: string) => {
              setFilters((current) => ({ ...current, [field]: value }))
              setPage(1)
            },
          }))}
          priceRange={priceRange}
          priceBounds={priceBounds}
          onPriceChange={(range) => {
            setPriceRange(range)
            setPage(1)
          }}
          onClear={() => {
            setFilters(emptyFilters)
            setPriceRange(priceBounds)
            setPage(1)
          }}
        />
        <Box sx={{ minWidth: 0 }}>
          <SearchBar
            value={searchQuery}
            onChange={(value) => {
              setSearchQuery(value)
              setPage(1)
            }}
          />
          {filteredVehicles.length === 0 ? (
            <Typography role="status">
              No vehicles match your search and filters.
            </Typography>
          ) : (
            <>
              <Typography
                role="status"
                variant="body2"
                color="text.secondary"
                sx={{ mb: 2 }}
              >
                Showing {startIndex + 1}–
                {Math.min(startIndex + PAGE_SIZE, filteredVehicles.length)} of{' '}
                {filteredVehicles.length} vehicles
              </Typography>
              <VehicleGrid vehicles={visibleVehicles} />
              {pageCount > 1 && (
                <Pagination
                  count={pageCount}
                  page={currentPage}
                  onChange={(_, nextPage) => setPage(nextPage)}
                  aria-label="Vehicle pages"
                  sx={{ display: 'flex', justifyContent: 'center', mt: 3 }}
                />
              )}
            </>
          )}
        </Box>
      </Box>
    </Container>
  )
}
