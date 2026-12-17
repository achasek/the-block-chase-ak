import Box from '@mui/material/Box'
import { useState } from 'react'

/**
 * A component that displays a vehicle photo with a fallback placeholder if the image fails to load.
 *
 * @param props - The component's properties.
 * @param props.src - The source URL of the image.
 * @param props.alt - The alt text for the image.
 * @param props.placeholder - The placeholder text to display if the image fails to load.
 * @returns A Box component containing the image or the placeholder.
 * @public
 */
export const VehiclePhoto = ({
  src,
  alt,
  placeholder,
}: {
  src: string
  alt: string
  placeholder: string
}) => {
  const [failed, setFailed] = useState(false)

  if (failed) {
    return (
      <Box
        component="svg"
        viewBox="0 0 800 600"
        role={alt ? 'img' : undefined}
        aria-label={
          alt ? `${alt} (placeholder; original image unavailable)` : undefined
        }
        aria-hidden={alt ? undefined : true}
        sx={{ display: 'block', width: '100%', height: '100%' }}
      >
        <rect width="800" height="600" fill="#1a1a2e" />
        <text
          x="400"
          y="300"
          fill="#eaeaea"
          fontSize={Math.min(36, 1100 / placeholder.length)}
          textAnchor="middle"
          dominantBaseline="middle"
        >
          {placeholder}
        </text>
      </Box>
    )
  }

  return (
    <Box
      component="img"
      src={src}
      alt={alt}
      onError={() => setFailed(true)}
      sx={{
        display: 'block',
        width: '100%',
        height: '100%',
        objectFit: 'contain',
      }}
    />
  )
}
