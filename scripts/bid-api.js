import { resolve } from 'node:path'
import { createBidPersistence } from './bid-persistence.js'

export function bidApi({ dataFile } = {}) {
  return {
    name: 'local-bid-api',
    apply: 'serve',
    configureServer(server) {
      const updateCurrentBid = createBidPersistence(
        dataFile ?? resolve(server.config.root, 'data/vehicles.json'),
      )

      server.middlewares.use('/api/bids', async (request, response) => {
        const reply = (status, message, extra = {}) => {
          response.writeHead(status, {
            'Content-Type': 'application/json',
            'Cache-Control': 'no-store',
          })
          response.end(JSON.stringify({ message, ...extra }))
        }

        const host = request.headers.host
        const origin = request.headers.origin
        const localAddresses = ['127.0.0.1', '::1', '::ffff:127.0.0.1']
        let hostUrl
        try {
          hostUrl = new URL(`http://${host}`)
        } catch {
          return reply(403, 'Local requests only.')
        }
        if (
          !localAddresses.includes(request.socket.remoteAddress) ||
          !['localhost', '127.0.0.1', '[::1]'].includes(hostUrl.hostname) ||
          (origin &&
            origin !==
              `${server.config.server.https ? 'https' : 'http'}://${host}`)
        ) {
          return reply(403, 'Local requests only.')
        }
        if (request.method !== 'POST') return reply(405, 'Method not allowed.')
        if (request.headers['content-type'] !== 'application/json') {
          return reply(415, 'Expected application/json.')
        }

        let body = ''
        try {
          for await (const chunk of request) {
            body += chunk
            if (Buffer.byteLength(body) > 4096)
              return reply(413, 'Request is too large.')
          }
          let payload
          try {
            payload = JSON.parse(body)
          } catch (error) {
            if (error instanceof SyntaxError) return reply(400, 'Invalid JSON.')
            throw error
          }
          if (
            !payload ||
            typeof payload !== 'object' ||
            Array.isArray(payload)
          ) {
            return reply(
              400,
              'A vehicle ID and positive whole-dollar bid are required.',
            )
          }
          const { vehicleId, amount } = payload
          if (
            typeof vehicleId !== 'string' ||
            !vehicleId ||
            !Number.isSafeInteger(amount) ||
            amount <= 0
          ) {
            return reply(
              400,
              'A vehicle ID and positive whole-dollar bid are required.',
            )
          }
          const updated = await updateCurrentBid(vehicleId, amount)
          if (updated.status === 'not-found')
            return reply(404, 'Vehicle not found.')
          if (updated.status === 'too-low') {
            return reply(409, 'Bid is below the current minimum.', {
              currentBid: updated.currentBid,
            })
          }
          return reply(200, 'Bid saved locally.')
        } catch (error) {
          console.error('Unable to save bid:', error)
          return reply(500, 'Unable to save bid to the local dataset.')
        }
      })
    },
  }
}
