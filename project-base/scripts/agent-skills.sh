#!/bin/bash
set -e

SCRIPT_DIRECTORY="$(cd "$(dirname "$0")" && pwd -P)"
HOOK_NAMES=(post-checkout post-merge post-rewrite post-commit post-index-change)
NOT_AVAILABLE_MESSAGE="The agent skills commit recorded in this branch is not available locally. Run 'make agent-skills' to fetch it."

main() {
    forget_git_variables_of_the_calling_hook
    locate_repository

    case "${1:-}" in
        setup) set_up ;;
        install) install ;;
        sync) sync_skills "$@" ;;
        ci-fetch) fetch_in_ci ;;
        update) update_to_newest_skills ;;
        *)
            echo "Usage: $0 setup|install|sync|ci-fetch|update"
            exit 1
            ;;
    esac
}

set_up() {
    require_work_tree_script_and_submodule
    keep_current_commit_reachable
    git submodule update --init --checkout "$SUBMODULE_PATH"
    module_git rev-parse HEAD > "$SYNCED_COMMIT_FILE"
    follow_default_branch_of_origin
    install_script_and_hooks
}

install() {
    require_work_tree_script_and_submodule
    install_script_and_hooks
}

sync_skills() {
    local HOOK_NAME="${2:-}" SYNCED_COMMIT LEFT_BRANCH

    install_changed_script_of_default_branch "$@"
    warn_about_skill_changes_left_out_of_commit "$HOOK_NAME"

    if [[ "$HOOK_NAME" == post-commit ]]; then
        rm -f "$REPORTED_STATE_FILE"
    fi

    RECORDED_COMMIT="$(git rev-parse --verify --quiet ":$SUBMODULE_PATH" || true)"

    if [[ -z "$RECORDED_COMMIT" ]]; then
        return 0
    fi

    if [[ ! -e "$SUBMODULE_PATH/.git" ]]; then
        fill_submodule_from_main_checkout
        return 0
    fi

    CURRENT_COMMIT="$(module_git rev-parse --verify --quiet HEAD 2> /dev/null || true)"

    if [[ -z "$CURRENT_COMMIT" ]]; then
        return 0
    fi

    copy_commit_to_main_checkout "$CURRENT_COMMIT"

    if [[ "$CURRENT_COMMIT" == "$RECORDED_COMMIT" ]]; then
        echo "$RECORDED_COMMIT" > "$SYNCED_COMMIT_FILE"
        rm -f "$REPORTED_STATE_FILE"
        return 0
    fi

    if has_operation_in_progress; then
        return 0
    fi

    has_commit "$RECORDED_COMMIT" || fetch_from_main_checkout

    if ! has_commit "$RECORDED_COMMIT"; then
        report_once_for_checked_out_commits "$NOT_AVAILABLE_MESSAGE"
        return 0
    fi

    SYNCED_COMMIT="$(cat "$SYNCED_COMMIT_FILE" 2> /dev/null || true)"

    if [[ "$CURRENT_COMMIT" == "$SYNCED_COMMIT" ]] || module_git merge-base --is-ancestor "$CURRENT_COMMIT" "$RECORDED_COMMIT"; then
        LEFT_BRANCH="$(module_git symbolic-ref --quiet --short HEAD || true)"
        keep_current_commit_reachable

        if check_out_recorded_commit; then
            if [[ -n "$LEFT_BRANCH" ]]; then
                echo "Agent skills in $SUBMODULE_PATH left the branch $LEFT_BRANCH and are on the commit recorded in this branch."
            fi

            return 0
        fi
    fi

    report_once_for_checked_out_commits "Agent skills in $SUBMODULE_PATH are not on the commit recorded in this branch. Run 'git add $SUBMODULE_PATH' to record your skill change, or 'make agent-skills' to check out the recorded commit."
}

fetch_in_ci() {
    local URL_PREFIX CREDENTIAL_HELPER

    require_work_tree_script_and_submodule

    if [[ -z "${AGENT_SKILLS_TOKEN:-}" ]]; then
        echo "AGENT_SKILLS_TOKEN is not set."
        exit 1
    fi

    URL_PREFIX="${AGENT_SKILLS_URL_PREFIX:-https://github.com/shopsys/agent-skills}"
    require_gitmodules_declaring_only "$URL_PREFIX"
    CREDENTIAL_HELPER="!f() { echo username=oauth2; echo \"password=\${AGENT_SKILLS_TOKEN}\"; }; f"

    git \
        -c credential.helper= \
        -c "credential.$URL_PREFIX.helper=$CREDENTIAL_HELPER" \
        -c "credential.$URL_PREFIX.git.helper=$CREDENTIAL_HELPER" \
        submodule update --init --checkout "$SUBMODULE_PATH"
}

update_to_newest_skills() {
    require_work_tree_script_and_submodule
    keep_current_commit_reachable
    follow_default_branch_of_origin
    git submodule update --remote --checkout "$SUBMODULE_PATH"
    git status --short
}

forget_git_variables_of_the_calling_hook() {
    local LOCAL_GIT_VARIABLE

    for LOCAL_GIT_VARIABLE in $(git rev-parse --local-env-vars); do
        case "$LOCAL_GIT_VARIABLE" in
            GIT_CONFIG_PARAMETERS | GIT_CONFIG_COUNT) ;;
            *) unset "$LOCAL_GIT_VARIABLE" ;;
        esac
    done
}

locate_repository() {
    local REPOSITORY_DIRECTORY SCRIPT_PREFIX

    if [[ -f "$SCRIPT_DIRECTORY/HEAD" && -d "$SCRIPT_DIRECTORY/objects" ]]; then
        RUNS_FROM_WORK_TREE=false
        REPOSITORY_DIRECTORY=.
    else
        RUNS_FROM_WORK_TREE=true
        REPOSITORY_DIRECTORY="$SCRIPT_DIRECTORY"
    fi

    {
        IFS= read -r TOP_LEVEL_DIRECTORY
        IFS= read -r COMMON_DIRECTORY
        IFS= read -r WORK_TREE_GIT_DIRECTORY
        IFS= read -r SCRIPT_PREFIX
    } < <(git -C "$REPOSITORY_DIRECTORY" rev-parse --path-format=absolute --show-toplevel --git-common-dir --git-dir --show-prefix 2> /dev/null) || true

    if [[ ! -d "$TOP_LEVEL_DIRECTORY" || ! -d "$COMMON_DIRECTORY" ]]; then
        echo "This script has to run inside a git work tree, with git 2.31 or newer."
        exit 1
    fi

    cd "$TOP_LEVEL_DIRECTORY"

    if [[ "$RUNS_FROM_WORK_TREE" == true ]]; then
        SUBMODULE_PATH="${SCRIPT_PREFIX%scripts/}.agent-skills"
    else
        SUBMODULE_PATH="$(git config agent-skills.path || true)"
    fi

    if [[ -z "$SUBMODULE_PATH" ]]; then
        exit 0
    fi

    MODULE_DIRECTORY="$WORK_TREE_GIT_DIRECTORY/modules/$SUBMODULE_PATH"
    MAIN_CHECKOUT_MODULE_DIRECTORY="$COMMON_DIRECTORY/modules/$SUBMODULE_PATH"
    SYNCED_COMMIT_FILE="$MODULE_DIRECTORY/agent-skills-synced"
    REPORTED_STATE_FILE="$WORK_TREE_GIT_DIRECTORY/agent-skills-reported"
    INSTALLED_SCRIPT="$COMMON_DIRECTORY/agent-skills.sh"
}

require_work_tree_script_and_submodule() {
    if [[ "$RUNS_FROM_WORK_TREE" != true ]]; then
        echo "Run this command through the script in the repository."
        exit 1
    fi

    if ! git ls-files -s -- "$SUBMODULE_PATH" | grep -q '^160000 '; then
        echo "The agent skills submodule $SUBMODULE_PATH is not part of this repository."
        exit 1
    fi
}

require_gitmodules_declaring_only() {
    local DECLARED_URL
    DECLARED_URL="$(git config -f .gitmodules --get-regexp '^submodule\..*\.url$' 2> /dev/null | cut -d ' ' -f 2-)"

    if [[ "$DECLARED_URL" != "$1" && "$DECLARED_URL" != "$1.git" ]]; then
        echo ".gitmodules has to declare one submodule and it has to point to $1."
        exit 1
    fi
}

module_git() {
    git --git-dir="$MODULE_DIRECTORY" "$@"
}

has_commit() {
    module_git cat-file -e "$1^{commit}" 2> /dev/null
}

has_operation_in_progress() {
    local STATE_FILE

    for STATE_FILE in MERGE_HEAD CHERRY_PICK_HEAD REVERT_HEAD BISECT_LOG rebase-merge rebase-apply; do
        if [[ -e "$MODULE_DIRECTORY/$STATE_FILE" ]]; then
            return 0
        fi
    done

    return 1
}

keep_current_commit_reachable() {
    local CURRENT_COMMIT
    CURRENT_COMMIT="$(module_git rev-parse --verify --quiet HEAD 2> /dev/null || true)"

    if [[ -z "$CURRENT_COMMIT" || -n "$(module_git for-each-ref --count=1 --contains "$CURRENT_COMMIT")" ]]; then
        return 0
    fi

    module_git branch "kept-${CURRENT_COMMIT:0:12}" "$CURRENT_COMMIT"
    echo "The agent skills commit ${CURRENT_COMMIT:0:12} was on no branch, it is kept as the branch kept-${CURRENT_COMMIT:0:12} in $SUBMODULE_PATH."
}

check_out_recorded_commit() {
    [[ -d "$MODULE_DIRECTORY" ]] || return 1
    git submodule --quiet update --no-fetch --checkout "$SUBMODULE_PATH" 2> /dev/null || return 1
    module_git rev-parse HEAD > "$SYNCED_COMMIT_FILE"
    rm -f "$REPORTED_STATE_FILE"
}

report_once_for_checked_out_commits() {
    local REPORTED_STATE
    REPORTED_STATE="${CURRENT_COMMIT:-} $RECORDED_COMMIT"

    if [[ "$(cat "$REPORTED_STATE_FILE" 2> /dev/null || true)" == "$REPORTED_STATE" ]]; then
        return 0
    fi

    echo "$1"
    echo "$REPORTED_STATE" > "$REPORTED_STATE_FILE"
}

follow_default_branch_of_origin() {
    local FOLLOW_REMOTE_HEAD
    FOLLOW_REMOTE_HEAD="$(git config --local --get remote.origin.followRemoteHEAD || true)"

    git remote set-head origin --auto > /dev/null 2>&1 || true

    if [[ -n "$FOLLOW_REMOTE_HEAD" ]]; then
        git config remote.origin.followRemoteHEAD "$FOLLOW_REMOTE_HEAD"
    else
        git config --local --unset remote.origin.followRemoteHEAD 2> /dev/null || true
    fi
}

fill_submodule_from_main_checkout() {
    local URL PATH_IN_GITMODULES MODULE_DIRECTORY_EXISTED=false

    URL="$(git config "submodule.$SUBMODULE_PATH.url" || true)"
    PATH_IN_GITMODULES="$(git config -f .gitmodules "submodule.$SUBMODULE_PATH.path" 2> /dev/null || true)"

    if [[ -z "$URL" || ! -d "$MAIN_CHECKOUT_MODULE_DIRECTORY" || "$PATH_IN_GITMODULES" != "$SUBMODULE_PATH" ]]; then
        return 0
    fi

    if [[ -d "$MODULE_DIRECTORY" ]]; then
        MODULE_DIRECTORY_EXISTED=true
    fi

    git -c "url.$MAIN_CHECKOUT_MODULE_DIRECTORY.insteadOf=$URL" -c protocol.allow=never -c protocol.file.allow=always \
        submodule --quiet update --init --checkout "$SUBMODULE_PATH" 2> /dev/null || true

    if [[ "$MODULE_DIRECTORY_EXISTED" == false && "$MODULE_DIRECTORY" != "$MAIN_CHECKOUT_MODULE_DIRECTORY" && -d "$MODULE_DIRECTORY" && -d "$MAIN_CHECKOUT_MODULE_DIRECTORY" ]]; then
        take_over_remote_tracking_branches_of_main_checkout
    fi

    fetch_from_main_checkout

    if ! check_out_recorded_commit; then
        CURRENT_COMMIT="$(module_git rev-parse --verify --quiet HEAD 2> /dev/null || true)"
        report_once_for_checked_out_commits "$NOT_AVAILABLE_MESSAGE"
    fi
}

copy_commit_to_main_checkout() {
    if [[ "$MODULE_DIRECTORY" == "$MAIN_CHECKOUT_MODULE_DIRECTORY" || ! -d "$MAIN_CHECKOUT_MODULE_DIRECTORY" ]]; then
        return 0
    fi

    if git --git-dir="$MAIN_CHECKOUT_MODULE_DIRECTORY" cat-file -e "$1^{commit}" 2> /dev/null; then
        return 0
    fi

    git --git-dir="$MAIN_CHECKOUT_MODULE_DIRECTORY" -c protocol.file.allow=always fetch --quiet "$MODULE_DIRECTORY" \
        "+HEAD:refs/worktree-commits/$1" 2> /dev/null || true
}

fetch_from_main_checkout() {
    if [[ "$MODULE_DIRECTORY" == "$MAIN_CHECKOUT_MODULE_DIRECTORY" || ! -d "$MAIN_CHECKOUT_MODULE_DIRECTORY" || ! -d "$MODULE_DIRECTORY" ]]; then
        return 0
    fi

    module_git -c protocol.file.allow=always fetch --quiet --prune "$MAIN_CHECKOUT_MODULE_DIRECTORY" \
        '+refs/remotes/origin/*:refs/remotes/main-checkout/*' '+refs/heads/*:refs/main-checkout/*' '+refs/worktree-commits/*:refs/worktree-commits/*' 2> /dev/null || true
}

take_over_remote_tracking_branches_of_main_checkout() {
    module_git -c protocol.file.allow=always fetch --quiet --prune "$MAIN_CHECKOUT_MODULE_DIRECTORY" \
        '+refs/remotes/origin/*:refs/remotes/origin/*' 2> /dev/null || true
}

install_script_and_hooks() {
    configure_git_for_the_skills
    install_copy_of_the_script
    exclude_submodule_path
    install_hooks
}

configure_git_for_the_skills() {
    git config --get push.recurseSubmodules > /dev/null || git config push.recurseSubmodules check

    if git config --get remote.origin.url > /dev/null && ! git config --get remote.origin.followRemoteHEAD > /dev/null; then
        git config remote.origin.followRemoteHEAD always
    fi

    git config agent-skills.path "$SUBMODULE_PATH"
}

install_copy_of_the_script() {
    cp "$SCRIPT_DIRECTORY/$(basename "$0")" "$INSTALLED_SCRIPT.new"
    chmod +x "$INSTALLED_SCRIPT.new"
    mv "$INSTALLED_SCRIPT.new" "$INSTALLED_SCRIPT"
}

exclude_submodule_path() {
    local EXCLUDE_FILE="$COMMON_DIRECTORY/info/exclude"

    mkdir -p "$(dirname "$EXCLUDE_FILE")"
    grep -qxF "/$SUBMODULE_PATH" "$EXCLUDE_FILE" 2> /dev/null || printf '\n%s\n' "/$SUBMODULE_PATH" >> "$EXCLUDE_FILE"
}

install_hooks() {
    local HOOKS_DIRECTORY HOOK_NAME
    HOOKS_DIRECTORY="$(git rev-parse --git-path hooks)"

    for HOOK_NAME in "${HOOK_NAMES[@]}"; do
        install_hook "$HOOKS_DIRECTORY/$HOOK_NAME" "$(sync_line_for_hook "$HOOK_NAME")"
    done
}

sync_line_for_hook() {
    local SYNC_COMMAND="AGENT_SKILLS_SCRIPT=\"\$(git rev-parse --path-format=absolute --git-common-dir)/agent-skills.sh\" && [ -x \"\$AGENT_SKILLS_SCRIPT\" ] && \"\$AGENT_SKILLS_SCRIPT\" sync \"\${0##*/}\" < /dev/null || true"

    if [[ "$1" == post-index-change ]]; then
        echo "[ \"\$1\" = 1 ] && $SYNC_COMMAND"
    else
        echo "$SYNC_COMMAND"
    fi
}

install_hook() {
    local HOOK_FILE="$1" HOOK_LINE="$2"

    if grep -qxF "$HOOK_LINE" "$HOOK_FILE" 2> /dev/null; then
        return 0
    fi

    if hooks_are_managed_here && [[ ! -e "$HOOK_FILE" && ! -L "$HOOK_FILE" ]]; then
        create_hook "$HOOK_FILE" "$HOOK_LINE"
    elif hooks_are_managed_here && is_shell_script "$HOOK_FILE"; then
        add_line_to_shell_hook "$HOOK_FILE" "$HOOK_LINE"
    elif ! grep -qF "/agent-skills.sh" "$HOOK_FILE" 2> /dev/null; then
        echo "Add this line to the hook $HOOK_FILE:"
        echo "$HOOK_LINE"
    fi
}

hooks_are_managed_here() {
    [[ -z "$(git config core.hooksPath || true)" ]]
}

is_shell_script() {
    [[ -f "$1" && ! -L "$1" ]] && head -n 1 "$1" | grep -qE '^#! *[^ ]*/(env +)?(ba|da|k|z)?sh( |$)'
}

create_hook() {
    mkdir -p "$(dirname "$1")"
    printf '#!/bin/sh\n%s\n' "$2" > "$1"
    chmod +x "$1"
}

add_line_to_shell_hook() {
    local HOOK_FILE="$1" HOOK_LINE="$2" HOOK_WITH_LINE EXISTING_LINE
    HOOK_WITH_LINE="$(mktemp)"

    if grep -qF "/agent-skills.sh" "$HOOK_FILE"; then
        while IFS= read -r EXISTING_LINE || [[ -n "$EXISTING_LINE" ]]; do
            if [[ "$EXISTING_LINE" == *"/agent-skills.sh"* ]]; then
                printf '%s\n' "$HOOK_LINE"
            else
                printf '%s\n' "$EXISTING_LINE"
            fi
        done < "$HOOK_FILE" > "$HOOK_WITH_LINE"
    else
        {
            head -n 1 "$HOOK_FILE"
            printf '%s\n' "$HOOK_LINE"
            tail -n +2 "$HOOK_FILE"
        } > "$HOOK_WITH_LINE"
        echo "Added the agent skills line to the hook $HOOK_FILE."
    fi

    cat "$HOOK_WITH_LINE" > "$HOOK_FILE"
    rm "$HOOK_WITH_LINE"
}

install_changed_script_of_default_branch() {
    local TRACKED_SCRIPT DEFAULT_BRANCH_SCRIPT
    TRACKED_SCRIPT="${SUBMODULE_PATH%.agent-skills}scripts/agent-skills.sh"

    if [[ ! -f "$TRACKED_SCRIPT" || ! -f "$INSTALLED_SCRIPT" ]] || cmp -s "$TRACKED_SCRIPT" "$INSTALLED_SCRIPT"; then
        return 0
    fi

    DEFAULT_BRANCH_SCRIPT="$(git rev-parse --verify --quiet "refs/remotes/origin/HEAD:$TRACKED_SCRIPT" || true)"

    if [[ -z "$DEFAULT_BRANCH_SCRIPT" || "$(git hash-object "$TRACKED_SCRIPT")" != "$DEFAULT_BRANCH_SCRIPT" ]]; then
        return 0
    fi

    bash "$TRACKED_SCRIPT" install || true

    if cmp -s "$TRACKED_SCRIPT" "$INSTALLED_SCRIPT"; then
        echo "The changed agent skills script was installed."
        exec "$INSTALLED_SCRIPT" "$@"
    fi
}

warn_about_skill_changes_left_out_of_commit() {
    if [[ "$1" != post-commit || ! -e "$SUBMODULE_PATH/.git" || -d "$WORK_TREE_GIT_DIRECTORY/rebase-merge" || -d "$WORK_TREE_GIT_DIRECTORY/rebase-apply" ]]; then
        return 0
    fi

    if [[ -n "$(git -C "$SUBMODULE_PATH" status --porcelain 2> /dev/null)" ]]; then
        echo "Agent skills in $SUBMODULE_PATH have changes that are not part of this commit. Commit them inside $SUBMODULE_PATH and record the new commit with 'git add $SUBMODULE_PATH'."
    fi
}

main "$@"
