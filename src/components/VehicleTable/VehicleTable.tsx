import Paper from '@mui/material/Paper'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableContainer from '@mui/material/TableContainer'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import { KeyboardEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { VehicleOverview } from '../../types'
import vehiclesJson from '../../../data/vehicles.json'

const vehicles = vehiclesJson as VehicleOverview[]

export const VehicleTable = () => {
    const navigate = useNavigate()

    const handleRowKeyDown = (
        event: KeyboardEvent<HTMLTableRowElement>,
        vehicleId: string,
    ) => {
        if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault()
        navigate(`/vehicles/${vehicleId}`)
        }
    }

    return (
      <TableContainer component={Paper}>
        <Table aria-label="vehicle catalog">
          <TableHead>
            <TableRow>
              <TableCell>Year</TableCell>
              <TableCell>Make</TableCell>
              <TableCell>Model</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {vehicles.map((vehicle) => (
              <TableRow
                key={vehicle.id}
                hover
                role="link"
                tabIndex={0}
                onClick={() => navigate(`/vehicles/${vehicle.id}`)}
                onKeyDown={(event) => handleRowKeyDown(event, vehicle.id)}
                sx={{ cursor: 'pointer' }}
              >
                <TableCell>{vehicle.year}</TableCell>
                <TableCell>{vehicle.make}</TableCell>
                <TableCell>{vehicle.model}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    )
}