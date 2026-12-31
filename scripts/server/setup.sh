#!/usr/bin/env bash
# One-time setup of upfilo.com (run as root on the server, from the cloned repo). Safe to re-run.
#
#   git clone https://github.com/empireonekw/upfilo.git /www/wwwroot/upfilo
#   bash /www/wwwroot/upfilo/scripts/server/setup.sh
#
# 1. Checks Node.js 20.19+ and PM2 (installs them if missing).
# 2. Uses the MongoDB that already runs on this server (127.0.0.1:27017, login required) and gives this site its own
#    database and a login that can only use that database.
# 3. Writes .env.local. Secrets are made here once and kept in /root/.upfilo-secrets.
# 4. Builds the site and runs it as PM2 app `upfilo` on 127.0.0.1 (the first free port from 4870).
# 5. Puts nginx in front for upfilo.com (Cloudflare connects on port 443, SSL/TLS mode "Full").
# Other sites are left untouched.
set -euo pipefail

main() {

APP=upfilo
DOMAIN=upfilo.com
DB=upfilo
APP_DIR="$(cd "$(dirname "$0")/../.." && pwd)"
ENV_FILE="$APP_DIR/.env.local"
ADMIN_CREDS=/root/.mongodb-sellpify   # this server's MongoDB admin login
SECRETS=/root/.upfilo-secrets
MARK='written by upfilo scripts/server/setup.sh'

say()  { printf '\n\033[1;32m==> %s\033[0m\n' "$*"; }
warn() { printf '\n\033[1;33m!!  %s\033[0m\n' "$*"; }
die()  { printf '\n\033[1;31mXX  %s\033[0m\n' "$*"; exit 1; }

[ "$(id -u)" = 0 ] || die "Please run this as root."
cd "$APP_DIR"
grep -q 'name: "UpFilo"' src/lib/site.ts 2>/dev/null || die "Run this from the UpFilo code folder (got $APP_DIR)."
command -v apt-get >/dev/null 2>&1 || die "This script supports Ubuntu only."

umask 077
TMP=$(mktemp -d)
trap 'rm -rf "$TMP"' EXIT

# --------------------------------------------------------------- 1. tools
say "1/5 Tools"
DEBIAN_FRONTEND=noninteractive apt-get install -y git curl openssl ca-certificates >/dev/null
node_ok() {
  command -v node >/dev/null 2>&1 &&
    node -e 'const [a,b]=process.versions.node.split(".").map(Number);process.exit(a>20||(a===20&&b>=19)?0:1)'
}
if node_ok; then
  echo "Node.js $(node -v) already installed"
else
  # Other sites run on this Node.js, so an old one is not replaced here.
  command -v node >/dev/null 2>&1 && die "Node.js 20.19+ is required but $(node -v) is active. Nothing was changed."
  echo "Installing Node.js 22"
  curl -fsSL https://deb.nodesource.com/setup_22.x | bash - >/dev/null
  DEBIAN_FRONTEND=noninteractive apt-get install -y nodejs >/dev/null
  hash -r
  node_ok || die "Installing Node.js failed."
fi
command -v pm2 >/dev/null 2>&1 || { echo "Installing PM2"; npm install -g pm2 >/dev/null; }

# --------------------------------------------------------------- 2. database
say "2/5 Database on this server's MongoDB"
command -v mongosh >/dev/null 2>&1 || die "MongoDB is not installed on this server."
[ -f "$ADMIN_CREDS" ] || die "$ADMIN_CREDS (the MongoDB admin password) is missing."
mongosh --quiet --eval 'db.runCommand({ ping: 1 }).ok' mongodb://127.0.0.1:27017/admin 2>/dev/null | grep -q 1 ||
  die "MongoDB is not answering on 127.0.0.1:27017. See: systemctl status mongod"
ADMIN_PW=$(grep -m1 '^ADMIN_PW=' "$ADMIN_CREDS" | cut -d= -f2- || true)
[ -n "$ADMIN_PW" ] || die "No ADMIN_PW in $ADMIN_CREDS."

# Made once. DOCUMENTS_KEY encrypts the customers' files: without it they can never be opened again.
[ -f "$SECRETS" ] || cat > "$SECRETS" <<EOF
# Secrets of $DOMAIN ($MARK). Keep a copy somewhere safe.
APP_PW=$(openssl rand -hex 24)
BETTER_AUTH_SECRET=$(openssl rand -hex 32)
DOCUMENTS_KEY=$(openssl rand -hex 32)
EOF
chmod 600 "$SECRETS"
secret() { grep -m1 "^$1=" "$SECRETS" | cut -d= -f2-; }
APP_PW=$(secret APP_PW)

ADMIN_PW="$ADMIN_PW" APP_PW="$APP_PW" DB="$DB" APP="$APP" mongosh --quiet mongodb://127.0.0.1:27017/admin --eval '
  db.auth("admin", process.env.ADMIN_PW);
  const d = db.getSiblingDB(process.env.DB);
  const roles = [{ role: "readWrite", db: process.env.DB }];
  if (d.getUser(process.env.APP)) d.updateUser(process.env.APP, { pwd: process.env.APP_PW, roles });
  else d.createUser({ user: process.env.APP, pwd: process.env.APP_PW, roles });' >/dev/null
URI="mongodb://$APP:$APP_PW@127.0.0.1:27017/$DB?authSource=$DB"
U="$URI" mongosh --quiet --nodb --eval 'connect(process.env.U).runCommand({ ping: 1 }).ok' 2>/dev/null | grep -q 1 || die "The new database login does not work."
echo "OK   login '$APP' can use database '$DB' only"

# --------------------------------------------------------------- 3. settings
say "3/5 Settings (.env.local)"
[ -f "$ENV_FILE" ] || printf '# %s production settings (%s)\n' "$DOMAIN" "$MARK" > "$ENV_FILE"
set_env() {
  if grep -q "^$1=" "$ENV_FILE"; then sed -i "s|^$1=.*|$1=$2|" "$ENV_FILE"; else printf '%s=%s\n' "$1" "$2" >> "$ENV_FILE"; fi
}
has_env() { grep -q "^$1=." "$ENV_FILE"; }
set_env NEXT_PUBLIC_SITE_URL "https://$DOMAIN"
set_env MONGODB_URI "$URI"
set_env BETTER_AUTH_SECRET "$(secret BETTER_AUTH_SECRET)"
set_env DOCUMENTS_KEY "$(secret DOCUMENTS_KEY)"
# Filled in by hand later.
for name in RESEND_API_KEY EMAIL_FROM ADMIN_EMAILS; do grep -q "^$name=" "$ENV_FILE" || echo "$name=" >> "$ENV_FILE"; done
# The port already chosen (re-runs), else the first free one.
PORT=$(grep -m1 '^PORT=' "$ENV_FILE" | cut -d= -f2 || true)
if [ -z "$PORT" ]; then
  for candidate in $(seq 4870 10 4990); do
    if ! ss -ltnH "sport = :$candidate" 2>/dev/null | grep -q .; then PORT=$candidate; break; fi
  done
  [ -n "$PORT" ] || die "No free port between 4870 and 4990."
  set_env PORT "$PORT"
fi
chmod 600 "$ENV_FILE"
echo "OK   $ENV_FILE (port $PORT)"

# --------------------------------------------------------------- 4. build + run
say "4/5 Building and starting (a few minutes)"
SKIP_PULL=1 bash scripts/deploy.sh
pm2 startup systemd -u root --hp /root >/dev/null 2>&1 || warn "Could not enable PM2 start-on-boot (run: pm2 startup)."

# --------------------------------------------------------------- 5. nginx
say "5/5 nginx for $DOMAIN"
NGINX=$(command -v nginx) || die "nginx is not installed."
CONF="/etc/nginx/conf.d/$DOMAIN.conf"
OWNER80=$(ss -ltnpH 'sport = :80' 2>/dev/null | grep -o '(("[^"]*"' | head -1 | tr -d '("' || true)
if [ -n "$OWNER80" ] && [ "$OWNER80" != nginx ]; then
  LISTEN="listen 443 ssl;"
  echo "Port 80 belongs to $OWNER80 (left untouched); nginx serves $DOMAIN on port 443"
else
  LISTEN="listen 80;
    listen 443 ssl;"
fi

# Certificate for the Cloudflare -> server hop (Cloudflare SSL/TLS mode "Full").
CERT_DIR=/etc/ssl/$APP
if [ ! -s "$CERT_DIR/fullchain.pem" ]; then
  mkdir -p "$CERT_DIR"
  openssl req -x509 -nodes -newkey rsa:2048 -days 3650 \
    -subj "/CN=$DOMAIN" -addext "subjectAltName=DNS:$DOMAIN,DNS:www.$DOMAIN" \
    -keyout "$CERT_DIR/privkey.pem" -out "$CERT_DIR/fullchain.pem" >/dev/null 2>&1
fi

# Trust CF-Connecting-IP only from Cloudflare's own ranges, so nobody can fake their IP by calling the server directly.
CF_REALIP=""
for list in ips-v4 ips-v6; do
  for range in $(curl -fsS --max-time 10 "https://www.cloudflare.com/$list" 2>/dev/null); do
    CF_REALIP="$CF_REALIP    set_real_ip_from $range;
"
  done
done
[ -n "$CF_REALIP" ] || warn "Could not fetch Cloudflare's IP ranges; visitor IPs will be Cloudflare's until you re-run this script."

cat > "$TMP/site.conf" <<EOF
# $DOMAIN -> Next.js on 127.0.0.1:$PORT ($MARK)
server {
    $LISTEN
    server_name www.$DOMAIN;
    ssl_certificate     $CERT_DIR/fullchain.pem;
    ssl_certificate_key $CERT_DIR/privkey.pem;
    return 301 https://$DOMAIN\$request_uri;
}

server {
    $LISTEN
    server_name $DOMAIN;
    ssl_certificate     $CERT_DIR/fullchain.pem;
    ssl_certificate_key $CERT_DIR/privkey.pem;
    server_tokens off;

$CF_REALIP    real_ip_header CF-Connecting-IP;

    client_max_body_size 12m; # uploads are 10 MB at most (src/server/files.ts)

    location / {
        proxy_pass http://127.0.0.1:$PORT;
        proxy_http_version 1.1;
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$remote_addr; # overwritten, never client-supplied: login limits rely on it
        proxy_set_header X-Forwarded-Proto \$scheme;
        proxy_read_timeout 120s;
    }
}
EOF
if [ -f "$CONF" ]; then cp -p "$CONF" "$TMP/old.conf"; fi
cat "$TMP/site.conf" > "$CONF"
chmod 644 "$CONF"
if ! "$NGINX" -t; then
  if [ -f "$TMP/old.conf" ]; then cat "$TMP/old.conf" > "$CONF"; else rm -f "$CONF"; fi
  die "nginx rejected the new config, so it was taken out again (other sites unaffected)."
fi
systemctl reload nginx || die "nginx did not reload. See: journalctl -u nginx -n 30"

# --------------------------------------------------------------- checks
say "Checking"
problems=0
code=000
for i in 1 2 3 4 5; do # nginx needs a moment to pick up the new config
  sleep 2
  code=$(curl -sk -m 10 -o /dev/null -w '%{http_code}' --resolve "$DOMAIN:443:127.0.0.1" "https://$DOMAIN/" || true)
  if [ "$code" = 200 ]; then break; fi
done
if [ "$code" = 200 ]; then echo "OK   $DOMAIN answers through nginx on port 443"; else warn "HTTPS through nginx returned $code"; problems=1; fi
if curl -s -m 30 "http://127.0.0.1:$PORT/api/health" | grep -q '"status":"ok"'; then
  echo "OK   site connected to its database"
else
  warn "Health check failed. See: pm2 logs $APP"; problems=1
fi
if [ -f /etc/cron.d/mongo-backup ]; then echo "OK   the nightly MongoDB backup covers database '$DB'"; else warn "No nightly MongoDB backup found (/etc/cron.d/mongo-backup)."; fi

echo
if [ "$problems" = 0 ]; then echo "$DOMAIN is running on this server. Cloudflare SSL/TLS mode must be Full."; else warn "Setup finished with the problems above."; fi
has_env RESEND_API_KEY && has_env EMAIL_FROM || echo "Sign-up is closed until RESEND_API_KEY and EMAIL_FROM are filled in: nano $ENV_FILE"
has_env ADMIN_EMAILS || echo "The staff area needs your account's email in ADMIN_EMAILS (same file)."
echo "After changing that file:  pm2 restart $APP"
echo "Future updates:            bash $APP_DIR/scripts/deploy.sh"
echo "Logs:                      pm2 logs $APP"
}

main "$@"
