# PassOP

PassOP is a personal password manager built with React, Vite, Auth0 and MongoDB. Sign in with Google, unlock your vault with a separate master password, then search, copy and manage saved logins.

[How it works](#how-it-works) · [Security and encryption](#security-and-encryption) · [Vault features](#vault-features) · [Design](#design) · [Local setup](#local-setup) · [API reference](#api-reference)

> **Demo project.** Use fictional credentials. The API receives the master password during setup, verification and changes. Resetting the vault permanently deletes its saved logins.

## How it works

1. **Sign in.** The [React client](src/main.jsx) starts the Auth0 sign-in flow and requests an access token for the PassOP API. Google handles the account sign-in. The master password is separate.
2. **Identify the vault.** The [API](api/utils/verifyJwt.js) verifies the token signature, issuer and audience. It uses the token’s subject (`sub`) to identify the user. On first sign-in, [the user handler](api/users/index.js) creates a MongoDB record with a random 16-byte salt.
3. **Set up or unlock.** The [dashboard](src/pages/Dashboard.jsx) checks whether a master password exists. After successful setup or verification, the browser derives the vault key material from the master password and salt.
4. **Save a login.** The [vault editor](src/components/Manager.jsx) encrypts the password before sending the entry to the API. MongoDB stores the encrypted password alongside the website, username, owner ID and timestamps.
5. **Retrieve a login.** The API returns entries for the signed-in user. The browser decrypts the password values in memory so the user can copy or edit them. The list keeps passwords out of view.

## Security and encryption

| Mechanism | What PassOP does |
| --- | --- |
| Account isolation | [Password handlers](api/passwords) use the verified Auth0 identity to scope reads and check ownership before edits and deletion. |
| Master password verification | [Setup](api/master/set.js) stores a bcrypt hash with cost factor 10. [Verification](api/master/verify.js) compares the submitted password against that hash. |
| Key derivation | [Browser code](src/utils/crypto.js) runs PBKDF2 for 100,000 iterations with the user’s salt and produces 256 bits of key material. |
| Saved password encryption | The app passes that output as a hex string to [CryptoJS AES](https://cryptojs.gitbook.io/docs#the-cipher-input). CryptoJS treats it as a passphrase and derives the AES key and IV. The current format uses AES-256-CBC without an authentication tag. |
| Failed unlocks | Five failed master password checks trigger a 15-minute lockout on the verification endpoint. |
| Vault lock | **Lock vault** clears the key from dashboard state and closes the vault view. A 30-minute timer starts when the key is set. Activity does not extend it. Locking leaves the Auth0 session signed in. |

### What the server can see

Only the saved password field is encrypted by the client. Websites, usernames, owner IDs and timestamps remain readable. The API receives the master password over the network, so use HTTPS in deployment. This design requires trust in the server.

- **[Change master password](api/master/change.js)** verifies the old password, decrypts and re-encrypts each entry on the server, then replaces the bcrypt hash. This can change the modification dates of every entry.
- **[Reset vault](api/master/reset.js)** removes the signed-in user’s entries and clears the master password hash. It cannot recover a forgotten password or restore deleted entries.

## Vault features

| Task | How to use it |
| --- | --- |
| Manage logins | Choose **Add login** or **Edit** to open the editor. Show or hide the password there. Deleting an entry requires confirmation. |
| Find an account | Search websites and usernames without matching case. Sort by newest, recently modified or website A–Z. The heading shows the total login count. |
| Check dates | **Date added** shows when the entry was created. **Date modified** shows the last recorded update. Times use the browser’s local time zone. Missing dates are labeled instead of estimated. |
| Copy details | Copy the website, username or password independently. Copying a password puts it on the system clipboard. |
| Manage your account | Open **Profile** to see your name, email and verification status, change the master password or sign out. |

## Design

The [Organic Biophilic theme](src/index.css) pairs Georgia headings with system sans-serif text. Forest-green actions and linen backgrounds carry through sign-in, unlock, the vault and account dialogs. The [leaf illustration](public/sprig.svg) and [rolling hills](public/meadow.svg) frame the sign-in and unlock screens, leaving credential rows clear for scanning.

The vault uses a responsive grid, rounded panels, visible keyboard focus and reduced-motion styles.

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

## Vercel deployment

The [serverless handlers](api/) serve the production API on Vercel. [Express](server.js) provides a separate implementation for local development. Keep both implementations in sync when changing vault behavior.

Configure the environment variables above in Vercel, enable the Google connection for the Auth0 application and add the deployed origin to Auth0’s allowed callback URLs, logout URLs and web origins. Use `npm run build` for the frontend and `dist` as the output directory.

## API reference

All routes require an Auth0 bearer token. Paths below use the `/api` prefix.

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/users` | Find or create the user and return vault setup data |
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
