# Vibe Tribe

Walk a cloud city of ten project islands, each with eight explorable story buildings. Select a labelled island to turn its 3D studio, read its portfolio or browse its eight buildings. Choose **Walk here** to cross a timber bridge or board a skiff at the jetty. Each local guide opens the maker’s story, featured work and updates inside Vibe Tribe. Shared portfolios open directly at `/p/[slug]`. [Open the local world](http://127.0.0.1:3000/).

## Run locally

Use Node 24 and npm. Run `npm ci`, then `npm run dev -- --hostname 127.0.0.1`. The first visit opens the seeded world. SQLite persists local accounts, votes, drafts and artwork in the ignored `.data` directory. Choose Viewer, Builder or Moderator in **Account** at `/account`. Builders can also register through **Open a room**. Moderators sign in at `/admin/review` with a dedicated session. Only verified submissions are published to the city and public portfolio URLs.

Public moderator enrollment is open by default for judging. Anyone can join at `/admin/setup` using a new account or their existing member credentials. Judges can review other members’ submissions. To end public registration and temporary review access, including active judge sessions, set `JUDGE_SIGNUP_OPEN=0` and restart. After closing registration, use `ADMIN_SETUP_SECRET` at `/admin/setup` to provision a permanent moderator.

The optional rehearsal world is accessed from Account or Ctrl + Shift + M. It uses browser storage for fixtures, voting, furnished drafts, approval and trails. “Rehearse the first room” opens an empty plaza. Rehearsal credentials have no access to live API routes. Use the live service for eligibility testing.

## Build a brand island

Press **Start** to fly through the clouds to the overhead map. Choose **Skip intro** to go straight to the city. The first arrival opens the narrated tour. Each spoken stop advances its map pointer when playback ends. Visitors can pause, skip or close the tour, then replay it from the map. Eleven participant-supplied recordings are bundled in `public/tour-audio/`. Each MP3 is named after its `clip` in `lib/island-tour.json`. The tour works without an audio service account. To override individual recordings, set `VT_TOUR_AUDIO_DIR` to a directory of replacement MP3s. Device speech covers additional approved islands and playback failures. Browsers without speech use timed captions.

Select a + on the map to request a waterfront plot. Its location stays in the studio URL while you sign in. You can also open Member Studio from the title screen. Activate the simulated $10 listing, then connect an MCP client or make an authenticated request with a member key. The PDF and image tab downloads the art brief and creates a private draft from a transparent 1024 × 1024 PNG. The same studio lists drafts created by MCP and REST. Choose **New private draft** to start with eight empty plots. Select a townhouse, glasshouse or clocktower, then select a plot to place it. Name the building and choose its floors, facade material, paint and story. Move it to another plot to relocate it or swap it with an occupied plot. Pick a boat and plaza decorations, add the company details and featured work, then save privately or submit for moderation. A submitted design stays private until a moderator chooses a free tile and approves it at `/admin/review`. A published island keeps its address while later revisions are in review. Agents can read the optional `design` object under `customization` in the room template.

## Deploy with BreezeDeploy

1. Use the authenticated BreezeDeploy MCP server’s `deploy_source` with a clean copy of the current project’s production files. Exclude local accounts, credentials and build caches. The project targets a Node **web service**. Use Node 24, `npm ci`, `npm run build`, and `npm start`. Next listens on the platform’s PORT.
2. Attach persistent PostgreSQL. BreezeDeploy supplies `DATABASE_URL`. Configure `APP_ORIGIN` as the exact public HTTPS origin, and a strong random `ADMIN_SETUP_SECRET`. The database connection must be allowed to create the app’s two private tables. Start the deployment. Confirm the public map and authorization metadata resolve.
3. Room PNGs are persisted in the database by default. To use Supabase Storage, create a **private** bucket named `rooms` and configure `SUPABASE_URL` and the server-only `SUPABASE_SERVICE_ROLE_KEY`. Never enable unauthenticated reads of the application tables or the draft artwork bucket.
4. Provision judge accounts privately with `node --env-file=.env.local scripts/provision-judges.mjs` using the deployed APP_ORIGIN and its bootstrap secret. The script writes unique credentials to a mode-0600 file in `.data` and prints only its location. Run per judge as needed. Give each judge their member and admin credentials privately. Keep the bootstrap secret with the operator.
5. Repeat the four live checks below through the public hostname using an independent agent. Use the returned public HTTPS address for the judge walkthrough.

The portable service implements account sessions, hashed personal keys and PKCE account linking itself. When BreezeDeploy supplies `DATABASE_URL`, the app uses transactionally locked PostgreSQL records. Check `/api/v1/ready` for `"ready": true` and `"storage": "postgres"` after deploying. A response of `"storage": "sqlite"` means the app is using a local file, which a replacement container can lose. The map uses short polling for updates. Set optional model credentials from `.env.example` for enriched trail descriptions. The built-in recommendations work without model credentials.

## Judge walkthrough

1. Open Tommy’s studio, ask its host to show the work, copy the public portfolio link, and open it on another device without signing in. Close and reopen it from the island. With a member account, the first upvote takes Tommy from nine votes to ten and adds a level.
2. Register or sign in at `/studio`, simulate the $10 listing, and link an MCP client to the public `/mcp` address. Complete browser consent. Call `room_template`, then `create_draft` with its example. Also try `update_draft`, `preview_draft` and `submit_draft`.
3. Generate a personal API key in Studio. Request `GET /api/v1/template` with the Bearer key. Send the example JSON to `POST /api/v1/drafts`. Use `GET /api/v1/drafts/[id]`, `PATCH /api/v1/drafts/[id]`, and `POST /api/v1/drafts/[id]/submit`. A verified key request or authenticated MCP call unlocks room creation.
4. From the connected member account, download **Agent PDF** and **PNG template**. Upload a transparent 1024 × 1024 PNG of at most 5 MiB. Set the screen hotspot by tapping the private preview, check the phone layout, add a website and story, and submit.
5. In the separate admin account, open `/admin/review`, inspect a submitted revision, choose an available neighbour and approve. For subsequent edits, request changes with a note and verify the last approved portfolio stays public.
6. Choose an interest in Trails, visit the three portfolios and collect passport stamps. The field guide records visits, saved rooms and completed trails. Export a city snapshot from the camera control.

## Verification and handover

To check voting, open Tommy’s seeded island from the map or its public portfolio. It starts at nine net votes in a fresh world. A signed-in visitor’s upvote adds a second physical tile. A different member’s downvote returns it to one. The island keeps its coordinate, the bridges meet the new elevation and other open maps pick up the change. Selecting your current vote again withdraws it.

Run `npm run build`, then `npm test` for the isolated production integration tests. With Chrome installed, `BROWSER_TEST=1 npm test` also walks through submission and moderation, public portfolios, and the map on desktop and touch viewports. Separate host and visitor sessions exercise sharing, polls, guestbooks, live tours and the full donation and thank-you flow. The suite uses a temporary database on port 3101. Run `node scripts/studies.mjs` against the local preview to capture the desktop map, a selected studio and the mobile portfolio in `studies/`.

The passport records island visits as stamps and portfolio discoveries as illustrated cards. Open it from the map dock or the book control while walking. Progress, the issue date, and the explorer’s outfit are stored on this device.

The ten project islands surround Tribe Center on hexagonal foundations. Begin in the plaza, rotate the camera by dragging, and walk with WASD or the touch joystick. Hold Shift to run, press Space to jump, or use B to mount and dismount the bicycle. Open **Phone** or press **P** for the pocket atlas. Search an island or building to see your position, the footbridges to cross and the final door. **Walk route** follows the path on foot. Railings constrain the timber footbridges above the cloud banks. Each island directory can guide the explorer on foot to eight different story buildings or to its sky dock. Board a skiff at a jetty, steer with A/D and use W/S for throttle. Approach a jetty to step ashore. Each two- to five-storey shop has a furnished ground floor and an operating lift. Open an exhibit with E, a tap on its frame, or the on-screen button. Featured work and updates stay inside Vibe Tribe. Start the flight from the cloud-covered home screen to see each project’s sculpted 3D studio from above. Select an island to orbit the model, switch to its waterfront buildings or walk its eight streetside addresses. Each neighbourhood carries its own colours through the architecture, directory and portfolio. Devices without WebGL receive the illustrated map.

All ten seeded portfolios include captured website previews and original summaries from their public sources, checked on 5 December 2026. Their featured projects expand inside Vibe Tribe. Dated updates are distinguished from website snapshots. `assets/portfolio-sources/SOURCES.md` records capture origins and the unresolved third-party screenshot handover rights.

See `ATTRIBUTION.md` and `THIRD-PARTY-NOTICES.txt` for assets, packages, notices and remaining release review. Secrets, local accounts and user-uploaded content are excluded from Git. Provide the owner with the repository, hosting project and database access at handover.


## Portfolio sharing and community

Open a published island’s portfolio from the map. **Share, QR & embed** contains its public address, social sharing, a downloadable QR code and an iframe for the portfolio or an individual featured project. The map camera captures a PNG that visitors can download, copy or send through the device share sheet when supported.

- **Story** shows the maker’s approved availability and customer testimonials. Builders edit both in the studio. Each testimonial goes on its own line with its customer credit.
- **Updates** shows launches and reposts. Hosts publish launches. Members can add the author as a friend, then repost after the request is accepted.
- **Community** holds visitor polls, guided tours and the guestbook. Members choose tour stops in order. Starting a live tour lets guests follow the leader between islands. Published routes can also be walked independently.
- **Support** holds the coin form, community goals, public donation notes and the supporter wall. Hosts can send private thank-yous. Signed-in members can open **My donation history** to see contributions and replies across islands. Coins have no cash value.

The map’s **Community** button also opens these sections, including **Members** for friend requests and activity.
