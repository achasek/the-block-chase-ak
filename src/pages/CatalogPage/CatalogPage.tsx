import Container from '@mui/material/Container'
import Typography from '@mui/material/Typography'
import { VehicleTable } from '../../components/VehicleTable/VehicleTable'

export const CatalogPage = () => {
  return (
    <Container component="main" maxWidth="md" sx={{ py: 4 }}>
      <Typography component="h1" variant="h4" sx={{ mb: 3 }}>
        Vehicle Catalog
      </Typography>
      <VehicleTable />
    </Container>
  )
}