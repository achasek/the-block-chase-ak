import Box from '@mui/material/Box'
import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import InputAdornment from '@mui/material/InputAdornment'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import { useState } from 'react'
import { BidConflictError, bidFormatter } from '../../utils'

interface BidModalProps {
  startingBid: number
  currentBid: number | null
  onCancel: () => void
  onConfirm: (amount: number) => Promise<void>
}

/**
 * A modal dialog for placing a mock bid on a vehicle.
 *
 * @param startingBid - The initial bid amount for the vehicle.
 * @param currentBid - The current highest bid, or null if no bids have been placed.
 * @param onCancel - Callback invoked when the user cancels the bid.
 * @param onConfirm - Callback invoked with the bid amount when the user confirms the bid.
 * @returns The bid modal component.
 * @public
 */
export const BidModal = ({
  startingBid,
  currentBid,
  onCancel,
  onConfirm,
}: BidModalProps) => {
  const minimumBid = currentBid === null ? startingBid : currentBid + 1
  const canBid = Number.isSafeInteger(minimumBid)
  const [amount, setAmount] = useState(String(canBid ? minimumBid : currentBid))
  const [maximum, setMaximum] = useState('')
  const [notes, setNotes] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState('')

  const validAmount =
    canBid &&
    /^[1-9]\d*$/.test(amount) &&
    Number.isSafeInteger(Number(amount)) &&
    Number(amount) >= minimumBid
  const validMaximum =
    maximum === '' ||
    (/^[1-9]\d*$/.test(maximum) &&
      Number.isSafeInteger(Number(maximum)) &&
      Number(maximum) >= Number(amount))

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSubmitted(true)
    if (!validAmount || !validMaximum || saving) return
    setSaving(true)
    setSaveError('')
    try {
      await onConfirm(Number(amount))
    } catch (error) {
      console.error('Unable to save bid:', error)
      setSaveError(
        error instanceof BidConflictError
          ? error.message
          : 'Unable to save the bid. Please check that the local development server is running and try again.',
      )
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog
      open
      onClose={saving ? undefined : onCancel}
      fullWidth
      maxWidth="sm"
      aria-labelledby="bid-dialog-title"
    >
      <Box component="form" onSubmit={handleSubmit} noValidate>
        <DialogTitle id="bid-dialog-title">Place a mock bid</DialogTitle>
        <DialogContent>
          <Typography color="text.secondary" sx={{ mb: 2 }}>
            {currentBid === null
              ? `Starting bid: ${bidFormatter.format(startingBid)}.`
              : `Current bid: ${bidFormatter.format(currentBid)}.`}{' '}
            This demonstration saves the bid to the local dataset; no real bid
            will be placed.
          </Typography>
          <Box sx={{ display: 'grid', gap: 2 }}>
            {saveError && (
              <Alert severity="error" role="alert">
                {saveError}
              </Alert>
            )}
            <TextField
              autoFocus
              fullWidth
              required
              label="Bid amount"
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              error={submitted && !validAmount}
              helperText={
                canBid
                  ? `Enter a whole-dollar amount of at least ${bidFormatter.format(minimumBid)}.`
                  : 'No higher whole-dollar bid can be entered.'
              }
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">$</InputAdornment>
                  ),
                },
                htmlInput: { inputMode: 'numeric' },
              }}
            />
            <TextField
              fullWidth
              label="Max bid amount (optional)"
              value={maximum}
              onChange={(event) => setMaximum(event.target.value)}
              error={submitted && !validMaximum}
              helperText={
                submitted && !validMaximum
                  ? 'Enter a whole-dollar amount at least as large as your bid.'
                  : 'For display only; no automatic bidding occurs.'
              }
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">$</InputAdornment>
                  ),
                },
                htmlInput: { inputMode: 'numeric' },
              }}
            />
            <TextField
              fullWidth
              multiline
              minRows={2}
              label="Notes (optional)"
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              helperText="Notes are not saved or sent."
            />
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 3 }}>
          <Button onClick={onCancel} variant="outlined" disabled={saving}>
            Cancel
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={saving || !canBid}
            sx={{ bgcolor: '#2454d3', '&:hover': { bgcolor: '#183fa8' } }}
          >
            {saving ? 'Saving...' : 'Confirm Bid'}
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  )
}
