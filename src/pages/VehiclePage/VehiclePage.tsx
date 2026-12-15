import Container from '@mui/material/Container'
import Typography from '@mui/material/Typography'
import { useParams } from 'react-router-dom'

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
