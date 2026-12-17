#!/bin/bash
set -e

GREEN='\033[0;32m'
YELLOW='\033[0;33m'
RED='\033[0;31m'
NC='\033[0m'

BUILD=false
NO_CACHE=""
for arg in "$@"; do
    case $arg in
        --build) BUILD=true ;;
        --no-cache) NO_CACHE="--no-cache" ;;
    esac
done

if [[ "$BUILD" == true ]]; then
    echo -e "${YELLOW}Building images${NO_CACHE:+ without cache}...${NC}"
    docker compose build $NO_CACHE
fi

echo -e "${YELLOW}Starting Mutagen sidecar containers...${NC}"
docker compose up -d mutagen-php-fpm mutagen-storefront

echo -e "${YELLOW}Cleaning up any existing mutagen sessions...${NC}"
mutagen project terminate 2>/dev/null || true

echo -e "${YELLOW}Starting mutagen sync...${NC}"
mutagen project start

echo -e "${YELLOW}Waiting for initial sync...${NC}"
# a container started before every session finishes its first cycle would install its dependencies from files
# that are still being copied; "mutagen project flush" is not used, it forces another full scan of both sides
PROJECT_SELECTOR="io.mutagen.project=$(cat mutagen.yml.lock)"
UNSYNCED_SESSIONS_TEMPLATE='{{range .}}{{if eq .SuccessfulCycles 0}}{{.Name}}{{if and .LastError (not (and .Alpha.Connected .Beta.Connected))}}: {{.LastError}}{{end}}{{"\n"}}{{end}}{{end}}'
POLL_INTERVAL_SECONDS=2
TOLERATED_DISCONNECTION_SECONDS=60
DISCONNECTED_SECONDS=0
while true; do
    UNSYNCED_SESSIONS="$(mutagen sync list --label-selector "$PROJECT_SELECTOR" --template "$UNSYNCED_SESSIONS_TEMPLATE")"
    if [[ -z "$UNSYNCED_SESSIONS" ]]; then
        break
    fi
    if [[ "$UNSYNCED_SESSIONS" == *": "* ]]; then
        DISCONNECTED_SECONDS=$((DISCONNECTED_SECONDS + POLL_INTERVAL_SECONDS))
    else
        DISCONNECTED_SECONDS=0
    fi
    if (( DISCONNECTED_SECONDS > TOLERATED_DISCONNECTION_SECONDS )); then
        echo -e "${RED}Mutagen sync failed and did not reconnect, the remaining containers were not (re)started.${NC}" >&2
        echo "$UNSYNCED_SESSIONS" >&2
        echo "Fix the reported problem and run this script again." >&2
        exit 1
    fi
    sleep "$POLL_INTERVAL_SECONDS"
done

echo -e "${YELLOW}Starting all containers...${NC}"
docker compose up -d --force-recreate

echo -e "${GREEN}Done${NC}"
