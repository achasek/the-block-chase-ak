import Button from '@mui/material/Button'
import Container from '@mui/material/Container'
import Box from '@mui/material/Box'
import { Link } from 'react-router-dom'
import heroImage from '../../assets/the_block_repo.png'

/**
 * The primary page and entry point of the application itself.
 * Renders a landing page with hero banner and button to explore catalog.
 * Routes to CatalogPage onClick
 *
 * @returns The initial landing page of the application.
 * @public
 */
export default function HomePage() {
  return (
    <Container
      component="main"
      maxWidth={false}
      disableGutters
      sx={{
        minHeight: '100vh',
        position: 'relative',
        display: 'grid',
        placeItems: 'end center',
        backgroundImage: `linear-gradient(to bottom, transparent 67%, rgba(0, 0, 0, 0.72) 100%), url(${heroImage})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
      }}
    >
      <Box
        sx={{
          mb: { xs: '18%', sm: '12%', md: '10%' },
          px: 2,
        }}
      >
        <Button
          component={Link}
          to="/vehicles"
          variant="contained"
          size="large"
          sx={{
            bgcolor: '#ffffff',
            color: '#111827',
            px: 4,
            py: 1.5,
            fontWeight: 700,
            boxShadow: '0 12px 32px rgba(0, 0, 0, 0.35)',
            border: '1px solid rgba(255, 255, 255, 0.7)',
            '&:hover': {
              bgcolor: '#f3f4f6',
              boxShadow: '0 16px 36px rgba(0, 0, 0, 0.42)',
            },
          }}
        >
          Explore inventory
        </Button>
      </Box>
    </Container>
  )
}
