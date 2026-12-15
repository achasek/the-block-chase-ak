import Button from '@mui/material/Button'
import Container from '@mui/material/Container'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'

export default function VehicleMarketplaceExample() {
  return (
    <Container maxWidth="sm">
      <Stack
        component="main"
        alignItems="center"
        justifyContent="center"
        spacing={2}
        sx={{ minHeight: '100vh', textAlign: 'center' }}
      >
        <Typography component="h1" variant="h3">
          The Block
        </Typography>
        <Typography>
          Browse vehicles and place bids in the marketplace prototype.
        </Typography>
        <Button variant="contained" size="large">
          Explore inventory
        </Button>
      </Stack>
    </Container>
  )
}
