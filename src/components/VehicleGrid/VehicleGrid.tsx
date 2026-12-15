import Box from '@mui/material/Box'
import vehiclesJson from '../../../data/vehicles.json'
import { VehicleCard } from '../../components/VehicleCard/VehicleCard'
import { VehicleOverview } from '../../types'

const vehicles = vehiclesJson as VehicleOverview[]

export const VehicleGrid = () => {
  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: {
          xs: '1fr',
          sm: 'repeat(2, minmax(0, 1fr))',
          md: 'repeat(3, minmax(0, 1fr))',
        },
        gap: 3,
      }}
    >
      {vehicles.map((vehicle) => (
        <VehicleCard key={vehicle.id} vehicle={vehicle} />
      ))}
    </Box>
  )
}