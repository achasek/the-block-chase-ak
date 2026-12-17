import AccessTimeIcon from '@mui/icons-material/AccessTime'
import LocationOnIcon from '@mui/icons-material/LocationOn'
import Card from '@mui/material/Card'
import CardActionArea from '@mui/material/CardActionArea'
import CardContent from '@mui/material/CardContent'
import CardMedia from '@mui/material/CardMedia'
import Tooltip from '@mui/material/Tooltip'
import Typography from '@mui/material/Typography'
import Box from '@mui/material/Box'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { VehicleOverview } from '../../types'
import {
  odometerFormatter,
  auctionDateFormatter,
  auctionCountdown,
  bidFormatter,
} from '../../utils'

interface VehicleCardProps {
  vehicle: VehicleOverview
  now: number
}

/**
 * The individual component rendered per vehicle within the VehicleGrid
 *
 * @param props - The vehicle card's properties.
 * @param props.vehicle - An individual vehicle object (type VehicleOverview)
 * @returns A Material UI card.
 * @public
 */
export const VehicleCard = ({ vehicle, now }: VehicleCardProps) => {
  const navigate = useNavigate()
  const [dateOverflow, setDateOverflow] = useState(false)
  const firstImage = vehicle.images?.[0]
  // The dataset's timestamps have no timezone; preserve their stated clock time.
  const auctionStart = new Date(`${vehicle.auction_start}Z`)
  const formattedAuctionStart = Number.isNaN(auctionStart.getTime())
    ? 'Auction start unavailable'
    : `Auction starts ${auctionDateFormatter.format(auctionStart)}`
  const countdown = auctionCountdown(vehicle.auction_start, now)

  return (
    <Card
      sx={{ height: { xs: '100%', xl: 'auto' }, alignSelf: { xl: 'start' } }}
    >
      <CardActionArea
        onClick={() => navigate(`/vehicles/${vehicle.id}`)}
        sx={{
          height: { xs: '100%', xl: 'auto' },
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'stretch',
        }}
      >
        <Box sx={{ position: 'relative' }}>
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
          <Tooltip
            title={dateOverflow ? formattedAuctionStart : ''}
            disableFocusListener
            disableTouchListener
          >
            <Box
              onMouseEnter={(event) => {
                const text = event.currentTarget.querySelector('span')
                setDateOverflow(
                  Boolean(text && text.scrollWidth > text.clientWidth),
                )
              }}
              sx={{
                position: 'absolute',
                bottom: 8,
                left: 8,
                right: 8,
                display: 'flex',
                alignItems: 'center',
                gap: 0.5,
                width: 'fit-content',
                maxWidth: 'calc(100% - 16px)',
                boxSizing: 'border-box',
                bgcolor: 'background.paper',
                borderRadius: 1,
                px: 1,
                py: 0.5,
              }}
            >
              <AccessTimeIcon
                fontSize="small"
                aria-hidden="true"
                sx={{ flexShrink: 0 }}
              />
              <Typography
                component="span"
                variant="caption"
                noWrap
                sx={{ minWidth: 0 }}
              >
                {formattedAuctionStart}
              </Typography>
            </Box>
          </Tooltip>
        </Box>
        <CardContent
          sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column' }}
        >
          <Typography variant="h6" component="h2">
            {vehicle.year} {vehicle.make} {vehicle.model}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {vehicle.engine} | {odometerFormatter.format(vehicle.odometer_km)}{' '}
            km
          </Typography>
          {countdown && (
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 0.5,
                mt: 1,
                color: 'text.secondary',
              }}
            >
              <AccessTimeIcon fontSize="small" aria-hidden="true" />
              <Typography variant="body2">Starts in {countdown}</Typography>
            </Box>
          )}
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 0.5,
              mt: 1,
              color: 'text.secondary',
            }}
          >
            <LocationOnIcon fontSize="small" aria-hidden="true" />
            <Typography variant="body2">
              {vehicle.city}, {vehicle.province}
            </Typography>
          </Box>
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'baseline',
              gap: 2,
              mt: 'auto',
              pt: { xs: 2, xl: 1 },
              color: 'primary.main',
            }}
          >
            <Typography variant="body2">Starts</Typography>
            <Typography
              component="span"
              variant="h6"
              sx={{ fontWeight: 'bold' }}
            >
              {bidFormatter.format(vehicle.starting_bid)}
            </Typography>
          </Box>
        </CardContent>
      </CardActionArea>
    </Card>
  )
}
