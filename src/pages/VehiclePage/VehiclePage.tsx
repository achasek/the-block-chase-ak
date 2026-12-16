import Container from '@mui/material/Container'
import Typography from '@mui/material/Typography'
import { useParams } from 'react-router-dom'

/**
 * The page and content of an individual vehicle's detailed view.
 * Routed from the CatalogPage
 *
 * @returns The detailed view of an individual vehicle object.
 * @public
 */
export default function VehiclePage() {
  const { vehicleId } = useParams()

  return (
    <Container component="main" maxWidth="md" sx={{ py: 4 }}>
      <Typography component="h1" variant="h4">
        Vehicle Details
      </Typography>
      <Typography sx={{ mt: 2 }}>Vehicle ID: {vehicleId}</Typography>
    </Container>
  )
}
