import assert from 'node:assert/strict'
import { createServer, request } from 'node:http'
import { mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, before, test } from 'node:test'
import { bidApi } from './bid-api.js'
import { createBidPersistence } from './bid-persistence.js'

let root
let file
let server
let baseUrl
const original = [
  {
    id: 'one',
    starting_bid: 50,
    current_bid: 100,
    bid_count: 2,
    other: 'unchanged',
  },
  { id: 'two', starting_bid: 300, current_bid: null, bid_count: 0 },
]

before(async () => {
  root = await mkdtemp(join(tmpdir(), 'block-bid-test-'))
  await mkdir(join(root, 'data'))
  file = join(root, 'data', 'vehicles.json')
  await writeFile(file, JSON.stringify(original))
  let handler
  bidApi().configureServer({
    config: { root, server: {} },
    middlewares: {
      use: (_path, middleware) => {
        handler = middleware
      },
    },
  })
  server = createServer((request, response) => handler(request, response))
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
  baseUrl = `http://127.0.0.1:${server.address().port}`
})

after(async () => {
  if (server)
    await new Promise((resolve, reject) =>
      server.close((error) => (error ? reject(error) : resolve())),
    )
  if (root) await rm(root, { recursive: true, force: true })
})

test('updates only the requested current bid and serializes concurrent writes', async () => {
  const update = createBidPersistence(file)
  assert.deepEqual(
    await Promise.all([update('one', 250), update('two', 300)]),
    [{ status: 'saved' }, { status: 'saved' }],
  )
  const result = JSON.parse(await readFile(file, 'utf8'))
  assert.deepEqual(result, [
    { ...original[0], current_bid: 250 },
    { ...original[1], current_bid: 300 },
  ])
  assert.deepEqual(await update('missing', 500), { status: 'not-found' })
  assert.deepEqual(JSON.parse(await readFile(file, 'utf8')), result)
})

test('a failed write does not block later attempts', async () => {
  const missingFile = join(root, 'retry.json')
  const update = createBidPersistence(missingFile)
  await assert.rejects(update('one', 250), { code: 'ENOENT' })
  await writeFile(missingFile, JSON.stringify(original))
  assert.deepEqual(await update('one', 250), { status: 'saved' })
  assert.equal(
    JSON.parse(await readFile(missingFile, 'utf8'))[0].current_bid,
    250,
  )
})

test('local endpoint validates requests and persists successful submissions', async () => {
  const post = (body, headers = {}) =>
    fetch(`${baseUrl}/api/bids`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...headers },
      body,
    })
  assert.equal((await post('null')).status, 400)
  assert.equal((await post('{')).status, 400)
  assert.equal(
    (await post(JSON.stringify({ vehicleId: 'one', amount: 0 }))).status,
    400,
  )
  assert.equal(
    (await post(JSON.stringify({ vehicleId: 'missing', amount: 200 }))).status,
    404,
  )
  assert.equal(
    (
      await post(JSON.stringify({ vehicleId: 'one', amount: 200 }), {
        Origin: 'https://example.com',
      })
    ).status,
    403,
  )
  const hostileHostStatus = await new Promise((resolve, reject) => {
    const req = request(
      `${baseUrl}/api/bids`,
      { method: 'POST', headers: { Host: 'attacker.example' } },
      (res) => {
        res.resume()
        resolve(res.statusCode)
      },
    )
    req.on('error', reject)
    req.end()
  })
  assert.equal(hostileHostStatus, 403)
  const conflict = await post(JSON.stringify({ vehicleId: 'one', amount: 250 }))
  assert.equal(conflict.status, 409)
  assert.deepEqual(await conflict.json(), {
    message: 'Bid is below the current minimum.',
    currentBid: 250,
  })
  assert.equal(
    (await post(JSON.stringify({ vehicleId: 'one', amount: 251 }))).status,
    200,
  )
  const vehicles = JSON.parse(await readFile(file, 'utf8'))
  assert.equal(vehicles[0].current_bid, 251)
  assert.equal(vehicles[0].bid_count, 2)
})

test('rejects below and equal current bids and enforces starting bid when no bid exists', async () => {
  const path = join(root, 'minimum.json')
  await writeFile(path, JSON.stringify(original))
  const update = createBidPersistence(path)
  assert.deepEqual(await update('one', 99), {
    status: 'too-low',
    currentBid: 100,
  })
  assert.deepEqual(await update('one', 100), {
    status: 'too-low',
    currentBid: 100,
  })
  assert.deepEqual(await update('two', 299), {
    status: 'too-low',
    currentBid: null,
  })
  assert.deepEqual(JSON.parse(await readFile(path, 'utf8')), original)
  assert.deepEqual(await update('two', 300), { status: 'saved' })
  assert.deepEqual(await update('one', 101), { status: 'saved' })
})

test('concurrent stale bids cannot overwrite a higher bid', async () => {
  const path = join(root, 'concurrent.json')
  await writeFile(path, JSON.stringify(original))
  const update = createBidPersistence(path)
  assert.deepEqual(
    await Promise.all([update('one', 300), update('one', 200)]),
    [{ status: 'saved' }, { status: 'too-low', currentBid: 300 }],
  )
  assert.equal(JSON.parse(await readFile(path, 'utf8'))[0].current_bid, 300)
})
