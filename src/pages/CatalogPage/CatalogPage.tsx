import Box from '@mui/material/Box'
import Container from '@mui/material/Container'
import Typography from '@mui/material/Typography'
import { useMemo, useState } from 'react'
import vehiclesJson from '../../../data/vehicles.json'
import { SearchBar } from '../../components/SearchBar/SearchBar'
import { SideBar } from '../../components/SideBar/SideBar'
import { PriceRange } from '../../components/Slider/Slider'
import { VehicleGrid } from '../../components/VehicleGrid/VehicleGrid'
import { VehicleOverview } from '../../types'
import { handleQuery } from '../../utils'

const vehicles = vehiclesJson as VehicleOverview[]
const startingBids = vehicles.map((vehicle) => vehicle.starting_bid)
const priceBounds: PriceRange = [Math.min(...startingBids), Math.max(...startingBids)]

type FilterField = 'make' | 'model' | 'year'
type FilterValues = Record<FilterField, string>

const emptyFilters: FilterValues = { make: '', model: '', year: '' }

const filterFields: { field: FilterField; label: string }[] = [
  { field: 'make', label: 'Make' },
  { field: 'model', label: 'Model' },
  { field: 'year', label: 'Year' },
]

const matchesFilters = (
  vehicle: VehicleOverview,
  filters: FilterValues,
  priceRange: PriceRange,
  excludedField?: FilterField,
) =>
  vehicle.starting_bid >= priceRange[0] &&
  vehicle.starting_bid <= priceRange[1] &&
  filterFields.every(({ field }) =>
    field === excludedField || filters[field] === '' || String(vehicle[field]) === filters[field],
  )

/**
 * The primary page and entry point of the application's vehicle catalog.
 * Renders a VehicleGrid along with other primary components.
 *
 * @returns The primary page content of the vehicle catalog.
 * @public
 */
export const CatalogPage = () => {
  const [searchQuery, setSearchQuery] = useState('')
  const [filters, setFilters] = useState<FilterValues>(emptyFilters)
  const [priceRange, setPriceRange] = useState<PriceRange>(priceBounds)

  const filterOptions = useMemo(() => {
    return filterFields.map(({ field }) => {
      const options = new Set(
        vehicles
          .filter((vehicle) => matchesFilters(vehicle, filters, priceRange, field))
          .map((vehicle) => String(vehicle[field])),
      )
      if (filters[field]) options.add(filters[field])
      return [...options].sort((a, b) =>
        field === 'year' ? Number(b) - Number(a) : a.localeCompare(b),
      )
    })
  }, [filters, priceRange])

  const filteredVehicles = useMemo(
    () => handleQuery(searchQuery, vehicles.filter((vehicle) => matchesFilters(vehicle, filters, priceRange))),
    [filters, priceRange, searchQuery],
  )

  return (
    <Container component="main" maxWidth="lg" sx={{ py: 4 }}>
      <Typography component="h1" variant="h4" sx={{ mb: 3 }}>
        Vehicle Catalog
      </Typography>
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: '240px minmax(0, 1fr)' },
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
            onChange: (value: string) => setFilters((current) => ({ ...current, [field]: value })),
          }))}
          priceRange={priceRange}
          priceBounds={priceBounds}
          onPriceChange={setPriceRange}
          onClear={() => {
            setFilters(emptyFilters)
            setPriceRange(priceBounds)
          }}
        />
        <Box sx={{ minWidth: 0 }}>
          <SearchBar value={searchQuery} onChange={setSearchQuery} />
          {filteredVehicles.length === 0 ? (
            <Typography role="status">No vehicles match your search and filters.</Typography>
          ) : (
            <VehicleGrid vehicles={filteredVehicles} />
          )}
        </Box>
      </Box>
    </Container>
  )
}