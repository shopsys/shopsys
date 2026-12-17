#!/usr/bin/env bash

set -uo pipefail

failed_groups=()
is_first_group=true

for group in "$@"; do
    if [[ "$is_first_group" == false ]]; then
        echo "Restoring demo data before Cypress tests for ${group}..."
        docker compose exec -T php-fpm php phing -D production.confirm.action=y demo-data || exit 1
    fi
    is_first_group=false

    echo "Running Cypress tests for ${group}..."
    if ! GROUP="$group" docker compose run cypress; then
        failed_groups+=("$group")
    fi

    for folder in videos screenshots snapshotDiffs; do
        if [[ -d "$folder" ]]; then
            mv "$folder" "${folder}-${group}"
        fi
    done
done

if [[ ${#failed_groups[@]} -gt 0 ]]; then
    echo "::error::Cypress tests failed for: ${failed_groups[*]}"
    exit 1
fi
