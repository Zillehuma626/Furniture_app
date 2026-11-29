# Mosfurex

A furniture shopping app. Two packages:

| Package              | What it is                                    |
| -------------------- | --------------------------------------------- |
| `mobile/`            | React Native app, Expo SDK 58, expo-router     |
| `furniture-backend/` | Express + MongoDB API                          |

The app was originally written in Flutter. That code has been fully ported and
removed; the history is in git if you need to look something up.

## Running it

Both halves need to be running, in two terminals.

### Backend

```sh
cd furniture-backend
npm install
cp .env.example .env     # then fill in the values
node server.js
```

`.env` needs `MONGODB_URI` and `JWT_SECRET`. Generate a secret with:

```sh
node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"
```

### App

```sh
cd mobile
npm install
cp .env.example .env     # then set your computer's LAN IP
npm start
```

Scan the QR code with Expo Go (Android) or the Camera app (iPhone). Your phone
and computer must be on the same Wi-Fi network.

`mobile/.env` holds one value:

```
EXPO_PUBLIC_API_URL=http://YOUR_LAN_IP:5000/api
```

Use the computer's LAN IP, not `localhost` — `localhost` on a phone means the
phone. Find it with `ipconfig` (Windows) or `ifconfig` (macOS/Linux), and
restart Expo after changing `.env`.

To run on an Android emulator use `npm run android`. iOS simulator builds need
macOS.

## Keeping secrets out

Run this once per clone, right after `git clone`:

```sh
git config core.hooksPath .githooks
```

That enables `.githooks/pre-commit`, which refuses to commit `.env` files,
keys and certificates, and scans staged content for database URIs carrying a
password, cloud access keys, private key blocks and hardcoded tokens.

It exists because `.gitignore` alone is not enough:

- `.gitignore` only applies to files git is **not already tracking**. Once a
  file has been committed even once, ignore rules no longer apply to it, and
  adding a rule later changes nothing.
- `.gitignore` matches on **path**. A connection string pasted into a `.js`
  file walks straight past it.

If the hook is ever wrong, `git commit --no-verify` skips it.

Also turn on **Settings → Code security → Push protection** on GitHub. That is
the server-side backstop: it rejects a push containing a recognised secret even
if the hook was bypassed or never enabled.

A secret that reaches a commit stays reachable in history even after you delete
it, so on a public repository treat it as compromised and rotate it.

## Checks

From `mobile/`:

```sh
npm run typecheck   # tsc --noEmit
npm run lint        # eslint
npm test            # node --test, no extra dependencies
```

## How the app is laid out

```
mobile/src/
  app/          screens; the file path is the route (expo-router)
  components/   shared UI
  constants/    theme tokens, product and bed-design data
  context/      auth, cart and saved-card state
  services/     HTTP client, zod schemas, one module per API area
  utils/        pure helpers, with tests alongside
```

Every API response is parsed with a zod schema in `services/schemas.ts`, so a
changed or malformed payload fails at the boundary rather than surfacing as
`undefined` inside a screen. `services/http.ts` attaches the bearer token and,
on a 401, clears the session and sends the user back to sign in.

## API

| Method | Route                   | Access         |
| ------ | ----------------------- | -------------- |
| POST   | `/api/users/register`   | public         |
| POST   | `/api/users/login`      | public         |
| PUT    | `/api/users/me`         | signed in      |
| GET    | `/api/products`         | public         |
| GET    | `/api/products/:id`     | public         |
| POST   | `/api/products`         | **admin**      |
| PUT    | `/api/products/:id`     | **admin**      |
| DELETE | `/api/products/:id`     | **admin**      |
| POST   | `/api/orders`           | signed in      |
| GET    | `/api/orders`           | signed in      |
| POST   | `/api/creditcards/store`| signed in      |
| GET    | `/api/creditcards`      | signed in      |

Routes marked *signed in* take the user from the verified token, never from the
request body, so one account cannot act on another's behalf.

No user is an admin by default. Grant it deliberately:

```js
db.users.updateOne({ email: "you@example.com" }, { $set: { role: "admin" } })
```

## Things worth knowing

- **Card details are not stored.** The app keeps only the brand, last four
  digits, holder name and expiry, in the device keychain. The full number and
  the security code are used to validate while typing and then dropped. Taking
  a real payment needs a gateway that exchanges the card for a token, which is
  what the backend's `Card.cardToken` field is for.
- **The product catalogue lives in the app**, in `mobile/src/constants/products.ts`,
  not in MongoDB. Order items therefore store a slug such as `luxury-sofa`
  rather than a product `ObjectId`.
- **Seven product photos are missing.** See
  `mobile/assets/images/MISSING-IMAGES.md` — those products show a placeholder
  until the real images are added.
- **The custom bed price is fixed** at £250 regardless of configuration. See
  `CUSTOM_BED_PRICE` in `mobile/src/constants/bedDesign.ts`.
- **Tokens last 7 days** and there is no refresh route, so sessions end rather
  than renew. Tune with `JWT_EXPIRES_IN`.
