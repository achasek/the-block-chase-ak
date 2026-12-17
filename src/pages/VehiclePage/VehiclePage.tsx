import ArrowBackIcon from '@mui/icons-material/ArrowBack'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Container from '@mui/material/Container'
import Typography from '@mui/material/Typography'
import { Link as RouterLink, useParams } from 'react-router-dom'
import { VehicleDetailsCard } from '../../components/VehicleDetailsCard/VehicleDetailsCard'
import vehicles from '../../../data/vehicles.json'

export default function VehiclePage() {
  const { vehicleId } = useParams()
  const vehicle = vehicles.find((entry) => entry.id === vehicleId)

  return (
    <Container component="main" maxWidth="xl" sx={{ py: 4 }}>
      <Button
        component={RouterLink}
        to="/vehicles"
        startIcon={<ArrowBackIcon />}
        sx={{ mb: 2 }}
      >
        Back to catalog
      </Button>
      {vehicle ? (
        <VehicleDetailsCard key={vehicle.id} vehicle={vehicle} />
      ) : (
        <Box>
          <Typography component="h1" variant="h4">
            Vehicle not found
          </Typography>
          <Typography sx={{ mt: 1 }}>
            This vehicle is not available in the catalog.
          </Typography>
        </Box>
      )}
    </Container>
  )
}
