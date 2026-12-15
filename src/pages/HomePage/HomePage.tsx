import Button from '@mui/material/Button'
import Container from '@mui/material/Container'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import { Link } from 'react-router-dom'

export default function HomePage() {
  return (
    <Container component="main" maxWidth="sm">
      <Box
        sx={{
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 2,
          textAlign: 'center',
        }}
      >
        <Typography component="h1" variant="h3">
          The Block
        </Typography>
        <Typography>
          Browse vehicles and place bids in the marketplace prototype.
        </Typography>
        <Button component={Link} to="/vehicles" variant="contained" size="large">
          Explore inventory
        </Button>
      </Box>
    </Container>
  )
}
