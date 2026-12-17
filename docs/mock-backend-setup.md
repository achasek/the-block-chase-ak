# Mock Bid Backend: Setup and Behavior

The mock backend is a **local development-only** bid endpoint built into the
Vite server. It updates synthetic inventory on disk; it is not an auction
service and does not submit real bids. The browser imports the inventory JSON
for catalog and detail views rather than fetching it from a backend API.

## Setup

1. Install Node.js 24 and npm, then install the project dependencies from the
   repository root:

   ```sh
   npm ci
   ```

2. Ensure [`data/vehicles.json`](../data/vehicles.json) exists and that the
   current user can read it and write to its containing directory. The server
   creates a temporary file alongside it before replacing the JSON file.
3. Start Vite from the repository root:

   ```sh
   npm run dev -- --host 127.0.0.1
   ```

4. Open the local URL printed by Vite, select **Explore inventory**, open a
   vehicle, and choose **Place Bid**. No separate backend process, database,
   credentials, or environment variables are required.

The server accepts the bid endpoint only from loopback connections with a
local host name and, when an `Origin` header is present, a matching origin.
Access the app using the local URL rather than a LAN address. Run it only on a
trusted machine; these checks are not a replacement for authentication or
production security.

**Confirming a bid modifies the repository's JSON file.** The updated
`current_bid` persists after restarting the server and appears in the Git
working tree. Inspect the diff before committing or otherwise changing the
file. No bid count, maximum bid, or notes are saved.

## How it works

1. [`vite.config.js`](../vite.config.js) registers the `bidApi` Vite plugin.
   Its `configureServer` hook installs the middleware from
   [`scripts/bid-api.js`](../scripts/bid-api.js) at `/api/bids` for the
   development server.
2. The bid dialog checks the amount and sends the vehicle ID and whole-dollar
   amount through `saveCurrentBid` in [`src/utils.ts`](../src/utils.ts). The
   optional maximum and notes are UI-only and are not sent.
3. The middleware checks the connection, host and origin, method, content
   type, body size, JSON shape, vehicle ID, and positive safe-integer amount.
4. [`scripts/bid-persistence.js`](../scripts/bid-persistence.js) queues writes
   within that server instance, reads the latest JSON, finds the vehicle, and
   validates its stored bid data. The amount must be greater than the current
   bid, or at least the starting bid if `current_bid` is `null`.
5. On success, the utility changes only that vehicle's `current_bid`, writes
   the complete array to a uniquely named temporary file, and renames it over
   the dataset. A failed operation does not block later queued attempts.
6. The UI displays the new current bid only after a successful response. If
   another submission has made the amount too low, the server returns the
   latest current bid and the dialog shows the revised minimum for a retry.
   Other save failures are displayed rather than reported as success.

The queue coordinates only requests handled by the same server instance; it
does not protect against multiple server processes or external file edits.
There is no bid history, automatic bidding, auction lifecycle enforcement,
account system, or transactional database.

## Endpoint

`POST /api/bids` expects an exact `Content-Type: application/json` header and a
JSON object such as:

```json
{
  "vehicleId": "an-existing-vehicle-id",
  "amount": 22000
}
```

Replace the example ID and amount with values from the local dataset. Amounts
are positive safe integers in whole dollars; the body is limited to 4,096
bytes. Submitting a valid request changes the local dataset.

Responses have a JSON `message` field and `Cache-Control: no-store`:

| Status | Meaning                                                                                                    |
| ------ | ---------------------------------------------------------------------------------------------------------- |
| `200`  | Bid saved locally.                                                                                         |
| `400`  | Malformed JSON or invalid vehicle ID/amount fields.                                                        |
| `403`  | Connection, host, or origin is not allowed.                                                                |
| `404`  | No vehicle has the supplied ID.                                                                            |
| `405`  | The method is not `POST`.                                                                                  |
| `409`  | The amount does not meet the latest minimum; the response also includes `currentBid` (a number or `null`). |
| `413`  | Request body exceeds 4,096 bytes.                                                                          |
| `415`  | Content type is not exactly `application/json`.                                                            |
| `500`  | The dataset could not be read, validated, or written; details are logged by the server.                    |

## Tests and limitations

Run the backend tests from the repository root:

```sh
node --test scripts/bid-persistence.test.js
```

The tests use temporary fixture files, not the repository's inventory. They
exercise the endpoint, input and bid validation, missing vehicles, concurrent
queued bids, and recovery after a failed write.

The plugin is installed only for the Vite development server. `npm run build`
and `npm run preview` do not provide this endpoint, and the production UI
disables the Place Bid button. Use a proper backend, transactional persistence,
authentication, authorization, and auditing before supporting real or
multi-user bidding.
