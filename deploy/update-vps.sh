#!/usr/bin/env bash
set -euo pipefail

# ==============================================================================
# Safe, Non-Destructive VPS Update & Credential Script
# Shree Surbhi Kripa Pariwar
#
# Usage:
#   bash deploy/update-vps.sh                # Full safe update + PM2 reload
#   bash deploy/update-vps.sh --rotate-creds # Update .env admin credentials only
#
# Environment overrides:
#   APP_DIR=/var/www/project/go-seva-website-backup
#   PM2_APP_NAME=surbhi-kripa-pariwar
# ==============================================================================

APP_DIR="${APP_DIR:-/var/www/project/go-seva-website-backup}"
PM2_APP_NAME="${PM2_APP_NAME:-surbhi-kripa-pariwar}"
ROTATE_ONLY=false

for arg in "$@"; do
  case "$arg" in
    --rotate-creds)
      ROTATE_ONLY=true
      ;;
    *)
      echo "Unknown option: $arg" >&2
      echo "Usage: $0 [--rotate-creds]" >&2
      exit 1
      ;;
  esac
done

if [[ ! -d "$APP_DIR" ]]; then
  echo "Error: APP_DIR does not exist: $APP_DIR" >&2
  exit 1
fi

cd "$APP_DIR"

if ! command -v node >/dev/null 2>&1; then
  echo "Error: Node.js is not installed on this server." >&2
  exit 1
fi

generate_strong_password() {
  node -e '
    const crypto = require("crypto");
    const upper = "ABCDEFGHJKLMNPQRSTUVWXYZ";
    const lower = "abcdefghijkmnopqrstuvwxyz";
    const digits = "23456789";
    const symbols = "!@#$%^&*-_=+";
    const all = upper + lower + digits + symbols;
    const pick = (s) => s[crypto.randomInt(0, s.length)];
    const chars = [pick(upper), pick(lower), pick(digits), pick(symbols)];
    while (chars.length < 20) chars.push(pick(all));
    for (let i = chars.length - 1; i > 0; i--) {
      const j = crypto.randomInt(0, i + 1);
      [chars[i], chars[j]] = [chars[j], chars[i]];
    }
    process.stdout.write(chars.join(""));
  '
}

generate_session_secret() {
  node -e 'process.stdout.write(require("crypto").randomBytes(32).toString("hex"))'
}

upsert_env_key() {
  local file="$1"
  local key="$2"
  local value="$3"
  node -e '
    const fs = require("fs");
    const [file, key, value] = process.argv.slice(1);
    const lines = fs.existsSync(file) ? fs.readFileSync(file, "utf8").split(/\r?\n/) : [];
    const escaped = JSON.stringify(value);
    let found = false;
    const updated = lines.map((line) => {
      if (line.startsWith(key + "=")) {
        found = true;
        return `${key}=${escaped}`;
      }
      return line;
    });
    if (!found) {
      if (updated.length && updated[updated.length - 1] !== "") updated.push("");
      updated.push(`${key}=${escaped}`);
    }
    const tmp = `${file}.tmp.${process.pid}`;
    fs.writeFileSync(tmp, updated.join("\n").replace(/\n*$/, "\n"), { mode: 0o600 });
    fs.renameSync(tmp, file);
  ' "$file" "$key" "$value"
}

read_env_value() {
  local file="$1"
  local key="$2"
  node -e '
    const fs = require("fs");
    const [file, key] = process.argv.slice(1);
    if (!fs.existsSync(file)) process.exit(0);
    const lines = fs.readFileSync(file, "utf8").split(/\r?\n/);
    for (const line of lines) {
      if (line.startsWith(key + "=")) {
        let v = line.slice(key.length + 1).trim();
        if ((v.startsWith("\"") && v.endsWith("\"")) || (v.startsWith("\x27") && v.endsWith("\x27"))) {
          if (v.startsWith("\"")) { try { v = JSON.parse(v); } catch {} }
          else { v = v.slice(1, -1); }
        }
        process.stdout.write(v);
        break;
      }
    }
  ' "$file" "$key"
}

configure_credentials() {
  local env_file="$APP_DIR/.env"
  local existing_user
  existing_user="$(read_env_value "$env_file" "ADMIN_USERNAME")"
  local default_user="${existing_user:-admin@surbhikripapariwar.com}"

  local chosen_user="$default_user"
  local chosen_pass=""

  if [[ -t 0 ]]; then
    read -r -p "Admin username [$default_user]: " input_user || true
    if [[ -n "${input_user:-}" ]]; then
      chosen_user="$input_user"
    fi
    read -r -s -p "Admin password (leave blank to auto-generate a 20-char strong password): " input_pass || true
    echo ""
    chosen_pass="${input_pass:-}"
  fi

  if [[ -z "$chosen_pass" ]]; then
    chosen_pass="$(generate_strong_password)"
  fi

  local session_secret
  session_secret="$(generate_session_secret)"

  local existing_port
  existing_port="$(read_env_value "$env_file" "PORT")"
  local port_val="${existing_port:-3000}"

  local existing_host
  existing_host="$(read_env_value "$env_file" "HOST")"
  local host_val="${existing_host:-127.0.0.1}"

  if [[ ! -f "$env_file" ]]; then
    touch "$env_file"
    chmod 600 "$env_file"
  fi

  upsert_env_key "$env_file" "PORT" "$port_val"
  upsert_env_key "$env_file" "HOST" "$host_val"
  upsert_env_key "$env_file" "ADMIN_USERNAME" "$chosen_user"
  upsert_env_key "$env_file" "ADMIN_PASSWORD" "$chosen_pass"
  upsert_env_key "$env_file" "SESSION_SECRET" "$session_secret"
  chmod 600 "$env_file"

  echo "================================================================"
  echo "VPS Admin Credentials updated in $env_file (permissions: 600)"
  echo "  Username : $chosen_user"
  echo "  Password : $chosen_pass"
  echo "Save this password securely now. It will not be shown again."
  echo "================================================================"
}

# 1. Create a non-destructive backup before touching anything
BACKUP_PATH="${APP_DIR}.bak-$(date +%Y%m%d-%H%M%S)"
echo "Creating backup snapshot at $BACKUP_PATH ..."
mkdir -p "$BACKUP_PATH"
tar --exclude='node_modules' --exclude='.git' -cf - -C "$APP_DIR" . | tar -xf - -C "$BACKUP_PATH"
echo "Backup created."

# 2. Configure or rotate .env credentials without disturbing data/live-katha.json
if [[ "$ROTATE_ONLY" == "true" ]] || [[ ! -f "$APP_DIR/.env" ]] || [[ -z "$(read_env_value "$APP_DIR/.env" "ADMIN_PASSWORD")" ]]; then
  configure_credentials
else
  echo "Existing .env with ADMIN_PASSWORD preserved (use --rotate-creds to rotate)."
  chmod 600 "$APP_DIR/.env"
fi

if [[ "$ROTATE_ONLY" == "false" ]]; then
  # 3. Install dependencies cleanly based on Node version
  NODE_MAJOR="$(node -p "process.versions.node.split('.')[0]")"
  NODE_MINOR="$(node -p "process.versions.node.split('.')[1]")"
  if (( NODE_MAJOR > 22 || (NODE_MAJOR == 22 && NODE_MINOR >= 6) )); then
    echo "Node $(node -v) supports native TypeScript execution; installing production dependencies..."
    npm install --omit=dev
  else
    echo "Node $(node -v) detected; installing dependencies including tsx..."
    npm install
  fi
fi

# 4. Reload or start PM2 cleanly with updated environment
if command -v pm2 >/dev/null 2>&1; then
  if pm2 describe "$PM2_APP_NAME" >/dev/null 2>&1; then
    echo "Reloading existing PM2 process ($PM2_APP_NAME) with updated env..."
    pm2 reload "$APP_DIR/deploy/ecosystem.config.cjs" --update-env
  else
    echo "Starting PM2 process ($PM2_APP_NAME)..."
    pm2 start "$APP_DIR/deploy/ecosystem.config.cjs"
  fi
  pm2 save
else
  echo "Warning: pm2 not found in PATH. Start manually with: npm start"
fi

# 5. Validate Nginx config if installed (never overwrite existing SSL/domain configs)
if command -v nginx >/dev/null 2>&1; then
  echo "Checking existing Nginx configuration..."
  nginx -t
fi

# 6. Local health check
PORT_CHECK="$(read_env_value "$APP_DIR/.env" "PORT")"
PORT_CHECK="${PORT_CHECK:-3000}"
sleep 2
echo "Running local health check on http://127.0.0.1:${PORT_CHECK} ..."
curl -fsS "http://127.0.0.1:${PORT_CHECK}/api/live-katha" >/dev/null
curl -fsS "http://127.0.0.1:${PORT_CHECK}/api/admin/status"
echo ""
echo "VPS update complete. Existing data/ and Nginx SSL settings preserved."
