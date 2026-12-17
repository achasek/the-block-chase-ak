import Box from '@mui/material/Box'
import { useEffect, useState } from 'react'
import { VehicleCard } from '../../components/VehicleCard/VehicleCard'
import { VehicleOverview } from '../../types'
import { auctionCountdown } from '../../utils'

interface VehicleGridProps {
  vehicles: VehicleOverview[]
}

/**
 * A 3-wide grid rendering the entry point of the primary vehicle catalog.
 * Maps individual vehicles to a VehicleCard component.
 *
 * @param props - The vehicle grid's properties.
 * @param props.vehicles - An array of vehicle objects (type VehicleOverview)
 * @returns A Material UI text grid.
 * @public
 */
export const VehicleGrid = ({ vehicles }: VehicleGridProps) => {
  const [now, setNow] = useState(() => Date.now())
  const hasUpcomingAuction = vehicles.some(
    (vehicle) => auctionCountdown(vehicle.auction_start, now) !== null,
  )

  useEffect(() => {
    if (!hasUpcomingAuction) return
    const timer = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(timer)
  }, [hasUpcomingAuction])

  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: {
          xs: '1fr',
          sm: 'repeat(2, minmax(0, 1fr))',
          md: 'repeat(3, minmax(0, 1fr))',
        },
        gap: 3,
      }}
    >
      {vehicles.map((vehicle) => (
        <VehicleCard key={vehicle.id} vehicle={vehicle} now={now} />
      ))}
    </Box>
  )
}
