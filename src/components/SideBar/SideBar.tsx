import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import { Filter } from '../Filter/Filter'

interface FilterControl {
  id: string
  label: string
  value: string
  options: readonly string[]
  onChange: (value: string) => void
}

interface SideBarProps {
  filters: readonly FilterControl[]
  onClear: () => void
}

/**
 * A sidebar component for displaying vehicle filters.
 * Provides a clear button to reset all filters to their default state.
 * Renders on side for large viewports. Renders atop on small viewports.
 *
 * @param filters - The list of filter controls to display.
 * @param onClear - Callback function to clear all filters.
 * @returns The sidebar component with filters and a clear button.
 * @public
 */
export const SideBar = ({ filters, onClear }: SideBarProps) => (
  <Box component="aside" aria-label="Vehicle filters">
    <Typography component="h2" variant="h6" sx={{ mb: 2 }}>
      Filters
    </Typography>
    <Box sx={{ display: 'grid', gap: 2 }}>
      {filters.map(({ id, ...filter }) => (
        <Filter key={id} {...filter} />
      ))}
      <Button
        variant="outlined"
        disabled={!filters.some(({ value }) => value !== '')}
        onClick={onClear}
      >
        Clear filters
      </Button>
    </Box>
  </Box>
)