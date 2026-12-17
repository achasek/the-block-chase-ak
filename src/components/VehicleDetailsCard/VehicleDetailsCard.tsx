import ChevronLeftIcon from '@mui/icons-material/ChevronLeft'
import ChevronRightIcon from '@mui/icons-material/ChevronRight'
import AccessTimeIcon from '@mui/icons-material/AccessTime'
import Box from '@mui/material/Box'
import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import Divider from '@mui/material/Divider'
import IconButton from '@mui/material/IconButton'
import Paper from '@mui/material/Paper'
import Typography from '@mui/material/Typography'
import { useEffect, useState } from 'react'
import { Vehicle } from '../../types'
import { VehiclePhoto } from '../VehiclePhoto/VehiclePhoto'
import { BidModal } from '../BidModal/BidModal'
import { VehiclesDetailBox } from '../VehiclesDetailBox/VehiclesDetailBox'
import {
  auctionDateFormatter,
  auctionCountdown,
  BidConflictError,
  bidFormatter,
  odometerFormatter,
  saveCurrentBid,
} from '../../utils'

/**
 * A component that displays the details of a vehicle, including photos and key information.
 *
 * @param param0 - The component's properties.
 * @param param0.vehicle - The vehicle object containing all relevant details.
 * @returns A Box component containing the vehicle photos and details.
 * @public
 */
export const VehicleDetailsCard = ({ vehicle }: { vehicle: Vehicle }) => {
  const [imageIndex, setImageIndex] = useState(0)
  const [bidModalOpen, setBidModalOpen] = useState(false)
  const [confirmedBid, setConfirmedBid] = useState<number | null>(null)
  const [currentBid, setCurrentBid] = useState(vehicle.current_bid)
  const [now, setNow] = useState(() => Date.now())
  const countdown = auctionCountdown(vehicle.auction_start, now, true)
  const hasUpcomingAuction = countdown !== null
  const title = `${vehicle.year} ${vehicle.make} ${vehicle.model} ${vehicle.trim}`
  const auctionStart = new Date(`${vehicle.auction_start}Z`)
  const auctionDate = Number.isNaN(auctionStart.getTime())
    ? 'Auction start unavailable'
    : auctionDateFormatter.format(auctionStart)

  // Used to update UI countdown every second until the auction starts.
  useEffect(() => {
    if (!hasUpcomingAuction) return
    const timer = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(timer)
  }, [hasUpcomingAuction])

  const selectImage = (index: number) => {
    setImageIndex(index)
  }

  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: {
          xs: 'minmax(0, 1fr)',
          md: 'minmax(0, 2fr) minmax(300px, 1fr)',
        },
        gap: 3,
        alignItems: 'start',
      }}
    >
      <Box component="section" aria-label="Vehicle photos" sx={{ minWidth: 0 }}>
        <Box
          sx={{
            position: 'relative',
            bgcolor: 'grey.900',
            aspectRatio: '4 / 3',
            display: 'grid',
            placeItems: 'center',
            overflow: 'hidden',
          }}
        >
          {vehicle.images.length > 0 ? (
            <VehiclePhoto
              key={imageIndex}
              src={vehicle.images[imageIndex]}
              alt={`${title}, photo ${imageIndex + 1} of ${vehicle.images.length}`}
              placeholder={`${vehicle.year} ${vehicle.make} ${vehicle.model} Photo ${imageIndex + 1}`}
            />
          ) : (
            <Typography sx={{ color: 'common.white', p: 2 }}>
              Photo unavailable
            </Typography>
          )}
          {countdown && (
            <Box
              sx={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                display: 'flex',
                alignItems: 'center',
                gap: 1,
                bgcolor: 'rgba(0, 0, 0, 0.75)',
                color: 'common.white',
                px: 2,
                py: 1,
              }}
            >
              <AccessTimeIcon fontSize="small" aria-hidden="true" />
              <Typography variant="body2" sx={{ fontWeight: 600 }}>
                Auction starts in {countdown}
              </Typography>
            </Box>
          )}
          {vehicle.images.length > 1 && (
            <Box
              sx={{
                position: 'absolute',
                bottom: 0,
                left: 0,
                right: 0,
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                bgcolor: 'rgba(0, 0, 0, 0.7)',
                color: 'common.white',
                px: 1,
              }}
            >
              <IconButton
                aria-label="Previous photo"
                sx={{ color: 'inherit' }}
                onClick={() =>
                  selectImage(
                    (imageIndex - 1 + vehicle.images.length) %
                      vehicle.images.length,
                  )
                }
              >
                <ChevronLeftIcon />
              </IconButton>
              <Typography variant="body2" aria-live="polite">
                {imageIndex + 1} / {vehicle.images.length}
              </Typography>
              <IconButton
                aria-label="Next photo"
                sx={{ color: 'inherit' }}
                onClick={() =>
                  selectImage((imageIndex + 1) % vehicle.images.length)
                }
              >
                <ChevronRightIcon />
              </IconButton>
            </Box>
          )}
        </Box>
        {vehicle.images.length > 1 && (
          <Box
            sx={{
              display: 'flex',
              gap: 1,
              overflowX: 'auto',
              bgcolor: 'grey.900',
              p: 1,
            }}
          >
            {vehicle.images.map((image, index) => (
              <Box
                component="button"
                key={`${image}-${index}`}
                type="button"
                aria-label={`Show photo ${index + 1}`}
                aria-pressed={index === imageIndex}
                onClick={() => selectImage(index)}
                sx={{
                  p: 0,
                  flex: '0 0 96px',
                  aspectRatio: '4 / 3',
                  cursor: 'pointer',
                  border: '2px solid',
                  borderColor:
                    index === imageIndex ? 'primary.light' : 'transparent',
                  bgcolor: 'grey.800',
                  '&:focus-visible': {
                    outline: '3px solid',
                    outlineColor: 'primary.light',
                    outlineOffset: '-3px',
                  },
                }}
              >
                <VehiclePhoto
                  src={image}
                  alt=""
                  placeholder={`${vehicle.year} ${vehicle.make} ${vehicle.model} Photo ${index + 1}`}
                />
              </Box>
            ))}
          </Box>
        )}
      </Box>

      <Paper
        component="section"
        aria-labelledby="vehicle-title"
        variant="outlined"
        sx={{ p: 3, minWidth: 0 }}
      >
        <Typography
          id="vehicle-title"
          component="h1"
          variant="h4"
          sx={{ overflowWrap: 'anywhere' }}
        >
          {title}
        </Typography>
        <Typography color="text.secondary" sx={{ mt: 1 }}>
          {odometerFormatter.format(vehicle.odometer_km)} km
        </Typography>
        <Typography sx={{ mt: 1 }}>Auction starts: {auctionDate}</Typography>
        <Typography variant="body2" color="text.secondary">
          Auction time shown as provided; timezone not specified.
        </Typography>
        <Divider sx={{ my: 2 }} />
        <Typography component="h2" variant="h6" sx={{ mb: 1.5 }}>
          Auction
        </Typography>
        <Box
          component="dl"
          sx={{
            display: 'grid',
            gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
            gap: 2,
            m: 0,
          }}
        >
          <VehiclesDetailBox
            label="Starting bid"
            value={bidFormatter.format(vehicle.starting_bid)}
          />
          <VehiclesDetailBox
            label="Current bid"
            value={
              currentBid === null
                ? 'No bids yet'
                : bidFormatter.format(currentBid)
            }
          />
          <VehiclesDetailBox
            label="Bid count"
            value={String(vehicle.bid_count)}
          />
          {vehicle.buy_now_price !== null && (
            <VehiclesDetailBox
              label="Buy now price"
              value={bidFormatter.format(vehicle.buy_now_price)}
            />
          )}
        </Box>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
          Auction data is synthetic; bids are for demonstration only.
        </Typography>
        <Divider sx={{ my: 2 }} />
        <Typography component="h2" variant="h6" sx={{ mb: 1.5 }}>
          Vehicle details
        </Typography>
        <Box
          component="dl"
          sx={{
            display: 'grid',
            gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
            gap: 2,
            m: 0,
          }}
        >
          <VehiclesDetailBox label="Engine" value={vehicle.engine} />
          <VehiclesDetailBox label="Drivetrain" value={vehicle.drivetrain} />
          <VehiclesDetailBox
            label="Transmission"
            value={vehicle.transmission}
          />
          <VehiclesDetailBox label="Fuel" value={vehicle.fuel_type} />
          <VehiclesDetailBox label="Body style" value={vehicle.body_style} />
          <VehiclesDetailBox
            label="Exterior colour"
            value={vehicle.exterior_color}
          />
          <VehiclesDetailBox
            label="Interior colour"
            value={vehicle.interior_color}
          />
          <VehiclesDetailBox label="VIN" value={vehicle.vin} />
          <VehiclesDetailBox label="Lot" value={vehicle.lot} />
          <VehiclesDetailBox
            label="Location"
            value={`${vehicle.city}, ${vehicle.province}`}
          />
          <VehiclesDetailBox
            label="Selling dealership"
            value={vehicle.selling_dealership}
          />
        </Box>
        <Divider sx={{ my: 2 }} />
        <Typography component="h2" variant="h6" sx={{ mb: 1.5 }}>
          Condition
        </Typography>
        <Box
          component="dl"
          sx={{
            display: 'grid',
            gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
            gap: 2,
            m: 0,
          }}
        >
          <VehiclesDetailBox
            label="Condition grade"
            value={`${vehicle.condition_grade} / 5`}
          />
          <VehiclesDetailBox
            label="Title status"
            value={vehicle.title_status}
          />
        </Box>
        <Typography sx={{ mt: 2 }}>{vehicle.condition_report}</Typography>
        <Typography component="h3" variant="subtitle2" sx={{ mt: 2 }}>
          Damage notes
        </Typography>
        {vehicle.damage_notes.length > 0 ? (
          <Box component="ul" sx={{ pl: 2.5, mb: 0, mt: 0.5 }}>
            {vehicle.damage_notes.map((note, index) => (
              <li key={`${note}-${index}`}>{note}</li>
            ))}
          </Box>
        ) : (
          <Typography variant="body2">No damage notes listed.</Typography>
        )}
        <Divider sx={{ my: 2 }} />
        <Typography component="h2" variant="h6">
          Market data
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Market valuations are not available in this prototype.
        </Typography>
        <Divider sx={{ my: 2 }} />
        <Typography component="h2" variant="h6">
          Vehicle history
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Owner and accident history reports are not available in this
          prototype.
        </Typography>
        <Divider sx={{ my: 2 }} />
        <Box sx={{ display: 'grid', gap: 2 }}>
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'baseline',
              gap: 2,
            }}
          >
            <Typography>
              {currentBid === null ? 'Starting bid' : 'Current bid'}
            </Typography>
            <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
              {bidFormatter.format(currentBid ?? vehicle.starting_bid)}
            </Typography>
          </Box>
          {confirmedBid !== null && (
            <Alert severity="success" role="status">
              Mock bid of {bidFormatter.format(confirmedBid)} saved to the local
              dataset. No real bid was submitted.
            </Alert>
          )}
          <Button
            variant="contained"
            fullWidth
            disabled={!import.meta.env.DEV}
            onClick={() => setBidModalOpen(true)}
            sx={{ bgcolor: '#2454d3', '&:hover': { bgcolor: '#183fa8' } }}
          >
            Place Bid
          </Button>
          {!import.meta.env.DEV && (
            <Typography variant="body2" color="text.secondary">
              Saving mock bids is available only through the local development
              server.
            </Typography>
          )}
        </Box>
        {bidModalOpen && (
          <BidModal
            startingBid={vehicle.starting_bid}
            currentBid={currentBid}
            onCancel={() => setBidModalOpen(false)}
            onConfirm={async (amount) => {
              try {
                await saveCurrentBid(vehicle.id, amount)
              } catch (error) {
                if (error instanceof BidConflictError) {
                  setCurrentBid(error.currentBid)
                  setConfirmedBid(null)
                }
                throw error
              }
              setCurrentBid(amount)
              setConfirmedBid(amount)
              setBidModalOpen(false)
            }}
          />
        )}
      </Paper>
    </Box>
  )
}
