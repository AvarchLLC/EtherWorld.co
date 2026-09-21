# Deploying EtherWorld next to Ghost (Ubuntu + ghost-cli + nginx)

```
                 etherworld.co  (nginx :443)
                        │
   /ghost/ /members/ /content/ /p/ …        everything else
                        ▼                        ▼
                Ghost  127.0.0.1:2368     Next.js  127.0.0.1:3000
        (admin, login, images, comments)      (the public site)
```

Ghost's public URL does **not** change. Editors still use `https://etherworld.co/ghost/`. Login, Portal and comments work
because Ghost and the site share one origin (and one session cookie).

Every step before "Cut over" is invisible to visitors. Cutting over — and undoing it — is one nginx edit.

## 1. One-time server setup

```bash
# a locked-down user for the front-end
sudo useradd --system --create-home --home-dir /var/www/etherworld-web --shell /usr/sbin/nologin etherworld-web

# Node ≥ 22 (check: node -v). e.g. via NodeSource if missing.

# Keep the site's server-side calls to Ghost on loopback instead of going out to the internet and back.
# (Node's fetch can't override the Host header, so we do it at the resolver.) Safe: nginx listens on 443 locally too.
echo "127.0.0.1 etherworld.co www.etherworld.co" | sudo tee -a /etc/hosts
```

## 2. Configuration

Create `/etc/etherworld-web.env` (`sudo chmod 600`, owner root):

```ini
GHOST_URL=https://etherworld.co
GHOST_CONTENT_API_KEY=<Content API key>
NEXT_PUBLIC_SITE_URL=https://etherworld.co
REVALIDATE_SECRET=<long random string:  openssl rand -hex 24>
NEXT_PUBLIC_UMAMI_WEBSITE_ID=d77d4365-737a-4372-92c6-7a279fe0b930

# Only needed so signed-in members can read members-only posts. Ghost Admin → Settings → Integrations → your custom
# integration → Admin API key. Rotate the one that was shared in chat first.
GHOST_ADMIN_API_KEY=<id>:<secret>
```

## 3. Ship the code and build

From your machine (no `node_modules`, `.next` or local env files):

```bash
rsync -az --delete --exclude node_modules --exclude .next --exclude '.env*' ./ you@server:/tmp/etherworld-web/
ssh you@server 'sudo rsync -a --delete /tmp/etherworld-web/ /var/www/etherworld-web/ && sudo chown -R etherworld-web: /var/www/etherworld-web'
```

On the server:

```bash
sudo -u etherworld-web bash /var/www/etherworld-web/deploy/update.sh      # npm ci + build
sudo cp /var/www/etherworld-web/deploy/etherworld-web.service /etc/systemd/system/
sudo systemctl daemon-reload && sudo systemctl enable --now etherworld-web
curl -sI http://127.0.0.1:3000/ | head -1                                 # → HTTP/1.1 200 OK
```

If the build is killed for lack of memory, build on your machine instead and rsync the `.next` folder too.

## 4. Look at it before anyone else does

```bash
ssh -L 3000:127.0.0.1:3000 you@server     # then open http://localhost:3000
```

Layout, articles, search, dark mode, EIP cards should all be there. (Sign-in and comments only work once
the site is served from `etherworld.co` itself — that's step 5.)

## 5. Cut over

```bash
sudo cp /etc/nginx/sites-available/etherworld.co-ssl.conf ~/etherworld.co-ssl.conf.bak     # backup!
sudo nano /etc/nginx/sites-available/etherworld.co-ssl.conf
#   → replace the single `location / { … }` block with deploy/nginx-locations.conf
sudo nginx -t && sudo systemctl reload nginx
```

**Rollback (10 seconds):** `sudo cp ~/etherworld.co-ssl.conf.bak /etc/nginx/sites-available/etherworld.co-ssl.conf && sudo systemctl reload nginx`

## 6. Check it

```bash
curl -sI https://etherworld.co/                       # 200, served by Next.js
curl -sI https://etherworld.co/ghost/ | head -1       # Ghost admin still there (200/302)
curl -s -o /dev/null -w "%{http_code}\n" https://etherworld.co/members/api/member/   # 204 when signed out
curl -sI https://etherworld.co/content/images/2026/02/EtherWorld.Co--2-.png | head -1 # 200
curl -sI https://etherworld.co/sitemap.xml | head -1
```

Then in a browser: **Sign in** opens the Portal modal → email link → header shows **Account** → a members-only post
opens in full → you can post a comment. Signed out, the same post shows the preview and the "members" card.

## 7. Instant updates when editors publish

Ghost Admin → Settings → Advanced → Integrations → *Add custom integration* → add one webhook:

| Event | Target URL |
| --- | --- |
| **Site changed (rebuild)** | `https://etherworld.co/api/revalidate/?secret=<REVALIDATE_SECRET>` |

That single event fires for any post, page, tag or setting change. Without it, pages still refresh within 5 minutes.

## Day-to-day

| | |
| --- | --- |
| Deploy an update | step 3 (rsync → `update.sh` → `sudo systemctl restart etherworld-web`) |
| Logs | `journalctl -u etherworld-web -f` |
| Restart | `sudo systemctl restart etherworld-web` |
| Ghost | unchanged: `ghost restart`, `ghost update` … |

## Gotchas

- **`ghost setup nginx ssl` and Ghost upgrades regenerate the nginx file** and remove the split. Re-apply `deploy/nginx-locations.conf`
  afterwards (keep your `.bak`), or put the routing in a separate file and `include` it from the ghost-cli file.
- The old **Crimson theme stays installed but is no longer used** for visitors. Leave it — Ghost requires an active theme, and it renders
  the emails and the Portal fallback pages.
- Ghost's **Portal / comments scripts** load from jsDelivr; their versions live in `src/lib/site.ts`. If Ghost is upgraded a lot,
  bump them to match what the Ghost theme's `{{ghost_head}}` outputs (view-source on any Ghost page).
- **Code injection** in Ghost settings (Umami, `GLOBAL` config for the old theme) no longer applies to the new front-end; Umami is
  handled by `NEXT_PUBLIC_UMAMI_WEBSITE_ID`.
