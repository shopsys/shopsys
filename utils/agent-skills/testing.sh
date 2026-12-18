#!/bin/bash

run_tests() {
    local TEST OUTPUT
    local PASSED_COUNT=0
    local FAILED_COUNT=0

    for TEST in $(grep -oE '^test_[a-z0-9_]+' "$0"); do
        if OUTPUT="$(run_test "$TEST" 2>&1)"; then
            PASSED_COUNT=$((PASSED_COUNT + 1))
            echo "ok   $(describe "$TEST")"
        else
            FAILED_COUNT=$((FAILED_COUNT + 1))
            echo "FAIL $(describe "$TEST")"
            echo "$OUTPUT"
        fi
    done

    echo "== $PASSED_COUNT passed, $FAILED_COUNT failed"
    [[ "$FAILED_COUNT" -eq 0 ]]
}

describe() {
    local NAME="${1#test_}"
    echo "${NAME//_/ }"
}

run_test() (
    TEST_FAILED=false
    enter_sandbox
    prepare > /dev/null 2>&1
    "$1"
    [[ "$TEST_FAILED" == false ]]
)

enter_sandbox() {
    SANDBOX="$(cd "$(mktemp -d)" && pwd -P)"
    trap 'rm -rf "$SANDBOX"' EXIT
    cd "$SANDBOX" || exit 1

    cat > "$SANDBOX/gitconfig" << 'GIT_CONFIG'
[protocol "file"]
    allow = always
[user]
    name = Test
    email = test@example.invalid
[init]
    defaultBranch = main
[advice]
    detachedHead = false
GIT_CONFIG

    export GIT_CONFIG_GLOBAL="$SANDBOX/gitconfig"
    export GIT_CONFIG_NOSYSTEM=1
    export GIT_EDITOR=true
}

expect() {
    if [[ "$2" != "$3" ]]; then
        TEST_FAILED=true
        echo "     $1: got [$2], expected [$3]"
    fi
}

expect_contains() {
    if [[ "$2" != *"$3"* ]]; then
        TEST_FAILED=true
        echo "     $1: [$2] does not contain [$3]"
    fi
}
