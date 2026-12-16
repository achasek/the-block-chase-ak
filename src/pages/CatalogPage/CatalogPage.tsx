import Container from '@mui/material/Container'
import Typography from '@mui/material/Typography'
import { useMemo, useState } from 'react'
import vehiclesJson from '../../../data/vehicles.json'
import { SearchBar } from '../../components/SearchBar/SearchBar'
import { VehicleGrid } from '../../components/VehicleGrid/VehicleGrid'
import { VehicleOverview } from '../../types'
import { handleQuery } from '../../utils'

const vehicles = vehiclesJson as VehicleOverview[]

/**
 * The primary page and entry point of the application's vehicle catalog.
 * Renders a VehicleGrid along with other primary components.
 *
 * @returns The primary page content of the vehicle catalog.
 * @public
 */
export const CatalogPage = () => {
  const [searchQuery, setSearchQuery] = useState('')

  const filteredVehicles = useMemo(
    () => handleQuery(searchQuery, vehicles),
    [searchQuery],
  )

  return (
    <Container component="main" maxWidth="lg" sx={{ py: 4 }}>
      <Typography component="h1" variant="h4" sx={{ mb: 3 }}>
        Vehicle Catalog
      </Typography>
      <SearchBar value={searchQuery} onChange={setSearchQuery} />
      <VehicleGrid vehicles={filteredVehicles} />
    </Container>
  )
}