# PassOP

A React password manager with Auth0 sign-in, a separate master password and a MongoDB vault. Users can add, reveal, copy, edit and delete entries.

[Local setup](#local-setup) · [Vault behavior](#vault-behavior) · [API reference](#api-reference)

## How the vault works

1. [React](src/main.jsx) signs the user in through Auth0 and requests an access token for the configured API audience.
2. [Express](server.js) validates the token and uses the Auth0 subject to scope vault operations.
3. The client derives a key using PBKDF2 and a per-user salt, then encrypts password values with AES before saving them.
4. The server receives the master password during setup and verification. It stores a bcrypt hash for comparison. This design requires trust in the server.

Use synthetic credentials when evaluating the project. Keep the MongoDB connection string on the server.

## Local setup

Install Node.js and npm. Prepare a MongoDB database, an Auth0 single-page application and an Auth0 API.

```bash
git clone https://github.com/AshutoshBunkar/PassOP-.git
cd PassOP-
npm install
```

### Configure Auth0 and MongoDB

Allow `http://localhost:5173` in the Auth0 application's callback URLs, logout URLs and web origins. For a local production build, also allow `http://localhost:3000`.

Create `.env` in the repository root. Replace the sample values. Use the same domain and API identifier on both sides, and enter the domain without the URL scheme.

```dotenv
MONGO_URI=your_mongodb_uri
DB_NAME=passop_dev
AUTH0_DOMAIN=your-tenant.auth0.com
AUTH0_AUDIENCE=https://passop-api
VITE_AUTH0_DOMAIN=your-tenant.auth0.com
VITE_AUTH0_CLIENT_ID=your_spa_client_id
VITE_AUTH0_AUDIENCE=https://passop-api
```

Vite exposes `VITE_*` settings to the browser. Keep secrets out of those variables and leave `.env` untracked.

### Start the app

| Terminal | Command | Purpose |
| --- | --- | --- |
| 1 | `npm run server` | Start Express on port 3000. |
| 2 | `npm run dev` | Start [Vite](http://localhost:5173) with the [API proxy](vite.config.js). |

To preview a production build, stop both processes, run `npm run build`, then `npm run server`. Open [the Express app](http://localhost:3000).

## Vault behavior

- **First sign-in** — Set a test master password and save a fictional entry. Sign out, return and unlock the vault to check persistence.
- **Verification** — Repeated failed attempts trigger a temporary lockout.
- **Change** — Verify the old password and check that the sample entry still opens after the change.
- **Reset** — Resetting deletes the user's saved entries. Use a disposable account to test this flow.

## API reference

All paths below use the `/api` prefix. See [server.js](server.js) for request handling.

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/users` | User information |
| GET | `/master/status` | Check master password setup |
| POST | `/master/set` | Create the master password |
| POST | `/master/verify` | Check the supplied password |
| POST | `/master/change` | Replace the master password |
| POST | `/master/reset` | Reset the vault and remove entries |
| GET, POST | `/passwords` | List or create entries |
| PUT, DELETE | `/passwords/:id` | Update or remove one entry |

## Author

[Ashutosh Bunkar](https://github.com/AshutoshBunkar)

## License

MIT License
