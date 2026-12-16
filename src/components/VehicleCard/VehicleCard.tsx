import Card from '@mui/material/Card'
import CardActionArea from '@mui/material/CardActionArea'
import CardContent from '@mui/material/CardContent'
import CardMedia from '@mui/material/CardMedia'
import Typography from '@mui/material/Typography'
import Box from '@mui/material/Box'
import { useNavigate } from 'react-router-dom'
import { VehicleOverview } from '../../types'

interface VehicleCardProps {
  vehicle: VehicleOverview
}

/**
 * The individual component rendered per vehicle within the VehicleGrid
 *
 * @param props - The vehicle card's properties.
 * @param props.vehicles - An individual vehicle object (type VehicleOverview)
 * @returns A Material UI card.
 * @public
 */
export const VehicleCard = ({ vehicle }: VehicleCardProps) => {
  const navigate = useNavigate()
  const firstImage = vehicle.images?.[0]

  return (
    <Card sx={{ height: '100%' }}>
      <CardActionArea
        onClick={() => navigate(`/vehicles/${vehicle.id}`)}
        sx={{ height: '100%', alignItems: 'stretch' }}
      >
        {firstImage ? (
          <CardMedia
            component="img"
            image={firstImage}
            alt={`${vehicle.year} ${vehicle.make} ${vehicle.model}`}
            sx={{ aspectRatio: '4 / 3', objectFit: 'cover' }}
          />
        ) : (
          <Box
            role="img"
            aria-label="No image available"
            sx={{
              aspectRatio: '4 / 3',
              display: 'grid',
              placeItems: 'center',
              bgcolor: 'grey.200',
              color: 'text.secondary',
            }}
          >
            <Typography variant="body2">No image available</Typography>
          </Box>
        )}
        <CardContent>
          <Typography variant="h6" component="h2">
            {vehicle.year} {vehicle.make} {vehicle.model}
          </Typography>
        </CardContent>
      </CardActionArea>
    </Card>
  )
}