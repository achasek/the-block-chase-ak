import Container from '@mui/material/Container'
import Typography from '@mui/material/Typography'
import { VehicleGrid } from '../../components/VehicleGrid/VehicleGrid'

export const CatalogPage = () => {
  return (
    <Container component="main" maxWidth="lg" sx={{ py: 4 }}>
      <Typography component="h1" variant="h4" sx={{ mb: 3 }}>
        Vehicle Catalog
      </Typography>
      <VehicleGrid />
    </Container>
  )
}