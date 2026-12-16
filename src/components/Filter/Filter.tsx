import MenuItem from '@mui/material/MenuItem'
import TextField from '@mui/material/TextField'

interface FilterProps {
  label: string
  value: string
  options: readonly string[]
  onChange: (value: string) => void
}

/**
 * A reusable filter component for selecting options from a dropdown.
 * 
 * Filtered vehicles take precendent over the SearchBar input.
 *
 * @param label - The label for the filter.
 * @param value - The currently selected value.
 * @param options - The available options for the filter.
 * @param onChange - Callback function when the selected value changes.
 * @returns The filter component.
 * @public
 */
export const Filter = ({ label, value, options, onChange }: FilterProps) => (
  <TextField
    select
    fullWidth
    label={label}
    value={value}
    onChange={(event) => onChange(event.target.value)}
  >
    <MenuItem value="">All</MenuItem>
    {options.map((option) => (
      <MenuItem key={option} value={option}>
        {option}
      </MenuItem>
    ))}
  </TextField>
)