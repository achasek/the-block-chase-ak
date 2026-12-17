import { randomUUID } from 'node:crypto'
import { readFile, rename, unlink, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'

export function createBidPersistence(filePath) {
  let pending = Promise.resolve()

  return function updateCurrentBid(vehicleId, amount) {
    const operation = pending.then(async () => {
      const contents = await readFile(filePath, 'utf8')
      const vehicles = JSON.parse(contents)
      if (!Array.isArray(vehicles))
        throw new Error('Vehicle data must be an array')
      const vehicle = vehicles.find((entry) => entry.id === vehicleId)
      if (!vehicle) return { status: 'not-found' }

      if (
        !Number.isSafeInteger(vehicle.starting_bid) ||
        vehicle.starting_bid <= 0 ||
        (vehicle.current_bid !== null &&
          (!Number.isSafeInteger(vehicle.current_bid) ||
            vehicle.current_bid <= 0))
      ) {
        throw new Error('Invalid vehicle bid data')
      }
      if (!Number.isSafeInteger(amount) || amount <= 0)
        throw new Error('Invalid bid amount')
      if (
        vehicle.current_bid === null
          ? amount < vehicle.starting_bid
          : amount <= vehicle.current_bid
      ) {
        return { status: 'too-low', currentBid: vehicle.current_bid }
      }

      vehicle.current_bid = amount
      const temporaryPath = join(
        dirname(filePath),
        `.vehicles-${randomUUID()}.tmp`,
      )
      try {
        await writeFile(
          temporaryPath,
          `${JSON.stringify(vehicles, null, 2)}\n`,
          { flag: 'wx' },
        )
        await rename(temporaryPath, filePath)
      } finally {
        await unlink(temporaryPath).catch((error) => {
          if (error.code !== 'ENOENT') throw error
        })
      }
      return { status: 'saved' }
    })
    pending = operation.then(
      () => undefined,
      () => undefined,
    )
    return operation
  }
}
