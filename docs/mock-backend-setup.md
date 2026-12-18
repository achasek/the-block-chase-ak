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

## Full-stack walkthrough: from the bid form to the JSON file

This traces one bid through every layer, in order.

```text
BidModal form ──► VehicleDetailsCard.onConfirm ──► saveCurrentBid (fetch)
                                                        │ POST /api/bids
                                                        ▼
      Vite dev server ──► bidApi middleware ──► createBidPersistence queue
                                                        │ read, check, write
                                                        ▼
UI state update ◄── 200 / 409 / error response ◄── data/vehicles.json
```

### 1. The form in `BidModal`

[`BidModal`](../src/components/BidModal/BidModal.tsx) is rendered by
[`VehicleDetailsCard`](../src/components/VehicleDetailsCard/VehicleDetailsCard.tsx)
when **Place Bid** is clicked. The button is disabled unless
`import.meta.env.DEV` is true, so production builds never open the modal.

- The modal receives `startingBid`, `currentBid`, and two callbacks:
  `onCancel` and `onConfirm(amount)`.
- The minimum bid is the starting bid when `currentBid` is `null`, otherwise
  `currentBid + 1`. The **Bid amount** field is pre-filled with that minimum.
- The amount, optional **Max bid amount**, and **Notes** are held in local
  React state as strings.
- On submit, the form (`noValidate`, so the browser does not intervene)
  calls `preventDefault` and marks the form as submitted. The amount is valid
  only if it matches `^[1-9]\d*$`, is a safe integer, and is at least the
  minimum. A maximum, if entered, must also be a whole number at least as
  large as the amount. Invalid fields show an error and nothing is sent.
- When valid, the modal sets `saving`, which disables **Cancel** and
  **Confirm Bid** and blocks closing and duplicate submissions, clears any
  earlier error, and calls `onConfirm(Number(amount))`. Only the amount
  leaves the modal; the maximum and notes stay in the browser.

### 2. The parent callback in `VehicleDetailsCard`

The `onConfirm` handler calls `saveCurrentBid(vehicle.id, amount)` and
awaits it:

- On success it stores the amount as the card's `currentBid` and
  `confirmedBid`, then closes the modal. `confirmedBid` drives the success
  alert ("Mock bid of … saved to the local dataset").
- On a `BidConflictError` it sets `currentBid` to the server's latest value,
  clears `confirmedBid`, and re-throws.
- Any other error is re-thrown unchanged.

### 3. The request from `saveCurrentBid`

[`saveCurrentBid`](../src/utils.ts) sends a same-origin `fetch` to the
relative URL `/api/bids` with `method: 'POST'`, an exact
`Content-Type: application/json` header, and the body
`{"vehicleId": "...", "amount": 22000}`. Using a relative URL means the
request goes to whichever Vite dev server served the page, so no CORS
configuration is needed. It then interprets the response:

- `409` with a valid `currentBid` (`null` or a positive safe integer) throws
  `BidConflictError`; a malformed `409` body throws a generic error.
- Any other non-2xx status throws `Could not save the bid (HTTP <status>).`
- A 2xx response resolves with nothing.

### 4. The Vite plugin and middleware

[`vite.config.js`](../vite.config.js) lists `bidApi()` next to the React
plugin. The plugin in [`scripts/bid-api.js`](../scripts/bid-api.js) has two
properties that define its scope:

- `apply: 'serve'` runs it only for the dev server, not `vite build`.
- `configureServer(server)` runs once at dev-server startup. It creates the
  persistence function for `<project root>/data/vehicles.json`, then mounts a
  Connect middleware on `server.middlewares` for the `/api/bids` prefix.
  Requests to any other path pass through to Vite as usual.

Because the middleware runs inside the Vite dev server process, the page and
the API share one port and there is no separate backend.

### 5. Request checks in the middleware

For each request, the handler runs these checks in order and returns a JSON
`{ message }` response with `Cache-Control: no-store` on the first failure:

1. Host and origin: the socket address must be loopback, the `Host` name must
   be `localhost`, `127.0.0.1`, or `[::1]`, and any `Origin` must match the
   server's own scheme and host. Otherwise `403`.
2. Method must be `POST` (`405`).
3. `Content-Type` must be exactly `application/json` (`415`).
4. The body is streamed and rejected once it exceeds 4,096 bytes (`413`).
5. The body must parse as JSON (`400`) and be a non-array object (`400`).
6. `vehicleId` must be a non-empty string and `amount` a positive safe
   integer (`400`).

Only then is `updateCurrentBid(vehicleId, amount)` called. An unexpected
exception is logged on the server and returned as `500`.

### 6. Persistence in `createBidPersistence`

[`scripts/bid-persistence.js`](../scripts/bid-persistence.js) holds a promise
chain (`pending`). Each call is appended to it, so bids are processed one at a
time in arrival order, and a failed operation does not stop the chain. Inside
a turn it:

1. Reads and parses the latest `data/vehicles.json` (it must be an array).
   Reading on every bid means the check uses the current on-disk value, not a
   cached copy.
2. Finds the vehicle by ID; if absent, returns `not-found`.
3. Validates the stored `starting_bid` and `current_bid`; corrupt data throws.
4. Compares the amount: with no current bid, it must be at least
   `starting_bid`; otherwise it must be strictly greater than `current_bid`.
   If not, it returns `too-low` with the latest `current_bid`.
5. Otherwise sets only `current_bid`, writes the full array
   (two-space-indented JSON plus a trailing newline) to a unique
   `.vehicles-<uuid>.tmp` file in the same directory using the exclusive `wx`
   flag, and `rename`s it over `vehicles.json`. Same-directory renames are
   atomic, so readers never see a partly written file. The temporary file is
   removed in a `finally` block if it still exists.
6. Returns `saved`.

### 7. The response and the UI update

The middleware maps the result to a status:

| Persistence result | Response                                   |
| ------------------ | ------------------------------------------ |
| `saved`            | `200`, `Bid saved locally.`                |
| `not-found`        | `404`, `Vehicle not found.`                |
| `too-low`          | `409`, `currentBid` set to the latest bid  |
| thrown error       | `500`, `Unable to save bid to the dataset` |

Back in the browser, the result travels up the same path:

- **Saved:** `currentBid` and `confirmedBid` update, the modal closes, and the
  card shows the new amount and the success alert.
- **Conflict (another bid won first):** `BidConflictError` is thrown. The card
  adopts the server's `currentBid`, and `BidModal` catches the error and
  shows its message in an alert. Because `currentBid` changed, the modal's
  minimum is recomputed, so the helper text shows the new minimum. The modal
  stays open and the user can adjust the amount. The amount field keeps its
  old value, so the user must edit it.
- **Any other failure:** the modal shows "Unable to save the bid. Please
  check that the local development server is running and try again." and
  stays open. Nothing is reported as saved.

### What the browser does not see

The page loads inventory by importing `data/vehicles.json` at build or
dev-server time; it does not fetch it from `/api/bids`. The updated
`current_bid` is therefore reflected in the card's React state immediately,
and other views read the updated value once the dev server serves the
modified JSON again (a page reload is the reliable way to confirm). The file
change also appears in `git status`.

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

The browser-level flow is also covered by the Playwright suite in
[`docs/e2e-testing.md`](e2e-testing.md). It sets `BID_DATA_FILE`, read by
`vite.config.js` and passed to `bidApi({ dataFile })`, so bids go to a
temporary copy of the dataset. Leave it unset for normal development.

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
