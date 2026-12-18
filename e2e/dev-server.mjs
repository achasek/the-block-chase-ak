import { copyFile, mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createServer } from 'vite'

// Serves the app with the mock bid API writing to a temporary dataset copy,
// so e2e bids never modify data/vehicles.json.
const port = Number(process.env.E2E_PORT ?? 4173)
const directory = await mkdtemp(join(tmpdir(), 'block-e2e-'))
const dataFile = join(directory, 'vehicles.json')
await copyFile('data/vehicles.json', dataFile)
process.env.BID_DATA_FILE = dataFile

const server = await createServer({
  server: { host: '127.0.0.1', port, strictPort: true },
})
await server.listen()
server.printUrls()

const shutdown = async () => {
  await server.close()
  await rm(directory, { recursive: true, force: true })
  process.exit(0)
}
process.on('SIGINT', shutdown)
process.on('SIGTERM', shutdown)
