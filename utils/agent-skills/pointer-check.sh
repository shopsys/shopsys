#!/bin/bash
set -eo pipefail

SUBMODULE_PATH=project-base/.agent-skills
SKILLS_URL="${AGENT_SKILLS_URL:-https://github.com/shopsys/agent-skills.git}"
LINKS_TO_SKILLS=(
    ".agents:project-base/.agent-skills/monorepo"
    "project-base/.agents:.agent-skills/project"
    ".claude/skills:../.agents/skills"
    ".claude/learnings.md:../.agents/learnings.md"
    ".cursor/rules:../.agents/cursor-rules"
    "project-base/.claude/skills:../.agents/skills"
)

main() {
    if nothing_about_the_skills_changed; then
        echo "The agent skills pointer has not changed."
        exit 0
    fi

    require_branch_of_this_repository

    HEAD_POINTER="$(recorded_skills_commit HEAD)"
    BASE_POINTER="$(recorded_skills_commit HEAD^1)"

    if [[ -z "$HEAD_POINTER" && -z "$BASE_POINTER" ]]; then
        echo "The branch has no agent skills submodule."
        exit 0
    fi

    require_submodule_kept
    require_links_into_submodule
    require_gitmodules_pointing_to_skills_repository
    require_same_version_branch_in_both_gitmodules
    require_version_branch_kept_or_renamed_to_base_branch
    fetch_recorded_skills
    require_pointer_containing_base_pointer
    require_pointer_merged_to_version_branch

    echo "The agent skills pointer is valid."
}

nothing_about_the_skills_changed() {
    git diff --quiet HEAD^1 HEAD -- .gitmodules project-base/.gitmodules "$SUBMODULE_PATH" "${LINKS_TO_SKILLS[@]%%:*}"
}

require_branch_of_this_repository() {
    if [[ "$FROM_FORK" == true ]]; then
        fail "The agent skills pointer, .gitmodules and the links to the skills can be changed only from a branch of this repository."
    fi
}

require_submodule_kept() {
    if [[ -z "$HEAD_POINTER" ]]; then
        fail "The pull request removes the agent skills submodule from $SUBMODULE_PATH. The AI jobs take their skills from it."
    fi
}

require_links_into_submodule() {
    local LINK_TO_SKILLS LINK_PATH LINK_TARGET

    for LINK_TO_SKILLS in "${LINKS_TO_SKILLS[@]}"; do
        LINK_PATH="${LINK_TO_SKILLS%%:*}"
        LINK_TARGET="${LINK_TO_SKILLS#*:}"

        if [[ "$(git ls-tree HEAD "$LINK_PATH" | cut -f 1)" != "120000 blob $(printf '%s' "$LINK_TARGET" | git hash-object --stdin)" ]]; then
            fail "$LINK_PATH has to be a symbolic link to $LINK_TARGET."
        fi
    done
}

require_gitmodules_pointing_to_skills_repository() {
    local GITMODULES_FILE

    for GITMODULES_FILE in .gitmodules project-base/.gitmodules; do
        if [[ "$(git config -f "$GITMODULES_FILE" --get-regexp '^submodule\..*\.url$' | cut -d ' ' -f 2-)" != "$SKILLS_URL" ]]; then
            fail "$GITMODULES_FILE has to declare one submodule and it has to point to $SKILLS_URL."
        fi
    done
}

require_same_version_branch_in_both_gitmodules() {
    if [[ "$(version_branch_in .gitmodules)" != "$(git config -f project-base/.gitmodules submodule..agent-skills.branch)" ]]; then
        fail ".gitmodules and project-base/.gitmodules differ in the branch of the agent skills submodule."
    fi
}

require_version_branch_kept_or_renamed_to_base_branch() {
    VERSION_BRANCH="$(version_branch_in .gitmodules)"
    BASE_VERSION_BRANCH="$(git config --blob "HEAD^1:.gitmodules" "submodule.$SUBMODULE_PATH.branch" 2> /dev/null || true)"

    if [[ -n "$BASE_VERSION_BRANCH" && "$VERSION_BRANCH" != "$BASE_VERSION_BRANCH" && "$VERSION_BRANCH" != "$BASE_REF" ]]; then
        fail ".gitmodules changes the version branch of the agent skills from $BASE_VERSION_BRANCH to $VERSION_BRANCH. It may change only to the name of the base branch of the pull request ($BASE_REF), which is how a new platform version starts."
    fi
}

fetch_recorded_skills() {
    if ! git \
        -c credential.helper= \
        -c http.https://github.com/.extraheader= \
        -c "credential.$SKILLS_URL.helper=!f() { echo username=oauth2; echo \"password=\${AGENT_SKILLS_TOKEN}\"; }; f" \
        submodule update --init --checkout "$SUBMODULE_PATH"; then
        fail "The agent skills could not be fetched. $SUBMODULE_PATH points to a commit that is not pushed to the skills repository, or AGENT_SKILLS_TOKEN cannot read it."
    fi
}

require_pointer_containing_base_pointer() {
    if [[ -n "$BASE_POINTER" ]] && ! git -C "$SUBMODULE_PATH" merge-base --is-ancestor "$BASE_POINTER" "$HEAD_POINTER"; then
        fail "$SUBMODULE_PATH points to a commit that does not contain $BASE_POINTER, the commit recorded on $BASE_REF. If you did not change a skill, check out $BASE_POINTER in $SUBMODULE_PATH, 'git add' it and commit. Otherwise merge origin/$VERSION_BRANCH into your skills branch first."
    fi
}

require_pointer_merged_to_version_branch() {
    if ! git -C "$SUBMODULE_PATH" merge-base --is-ancestor "$HEAD_POINTER" "origin/$VERSION_BRANCH"; then
        fail "$SUBMODULE_PATH points to a commit that is not merged to $VERSION_BRANCH of the skills repository yet."
    fi
}

recorded_skills_commit() {
    git ls-tree "$1" "$SUBMODULE_PATH" | awk '$1 == "160000" { print $3 }'
}

version_branch_in() {
    git config -f "$1" "submodule.$SUBMODULE_PATH.branch"
}

fail() {
    echo "::error::$1"
    exit 1
}

main
