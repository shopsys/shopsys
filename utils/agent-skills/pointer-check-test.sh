#!/bin/bash

TESTS_DIRECTORY="$(cd "$(dirname "$0")" && pwd -P)"
TESTED_SCRIPT="$TESTS_DIRECTORY/pointer-check.sh"

source "$TESTS_DIRECTORY/testing.sh"

SKILLS_PATH=project-base/.agent-skills

prepare() {
    git init -q --bare skills.git
    git init -q -b 21.0 skills-work
    (
        cd skills-work || exit 1
        git remote add origin "$SANDBOX/skills.git"
        commit_skill older
        commit_skill recorded
        git push -q origin 21.0 21.0:22.0
        git switch -q -c feature
        commit_skill unmerged
        git push -q origin feature
        git switch -q -c local-only
        commit_skill unpushed
    )
    OLDER_SKILLS="$(git -C skills-work rev-parse 21.0~1)"
    RECORDED_SKILLS="$(git -C skills-work rev-parse 21.0)"
    UNMERGED_SKILLS="$(git -C skills-work rev-parse feature)"
    UNPUSHED_SKILLS="$(git -C skills-work rev-parse local-only)"

    git init -q -b 21.0 repository
    cd repository || exit 1
    mkdir project-base
    echo code > code
    git add code
    git commit -qm "without the submodule"
    git branch without-submodule

    git submodule --quiet add -b 21.0 "$SANDBOX/skills.git" "$SKILLS_PATH"
    git -C "$SKILLS_PATH" checkout -q "$RECORDED_SKILLS"
    printf '[submodule ".agent-skills"]\n\tpath = .agent-skills\n\turl = %s\n\tbranch = 21.0\n' "$SANDBOX/skills.git" > project-base/.gitmodules
    mkdir .claude .cursor project-base/.claude
    ln -s project-base/.agent-skills/monorepo .agents
    ln -s .agent-skills/project project-base/.agents
    ln -s ../.agents/skills .claude/skills
    ln -s ../.agents/learnings.md .claude/learnings.md
    ln -s ../.agents/cursor-rules .cursor/rules
    ln -s ../.agents/skills project-base/.claude/skills
    git add .
    git commit -qm "with the submodule"
    git branch base
}

commit_skill() {
    echo "$1" > skill
    git add skill
    git commit -qm "$1"
}

start_pull_request() {
    git switch -q -c pull-request "${1:-base}"
}

record_skills() {
    git update-index --cacheinfo "160000,$1,$SKILLS_PATH"
    git commit -qm "skills: $1"
}

set_version_branch() {
    git config -f .gitmodules "submodule.$SKILLS_PATH.branch" "$1"
    git config -f project-base/.gitmodules submodule..agent-skills.branch "$1"
    git commit -qm "version branch $1" .gitmodules project-base/.gitmodules
}

run_check() {
    local BASE_BRANCH="${1:-21.0}" FROM_FORK="${2:-false}" CHECKOUT
    git switch -q --detach "${MERGE_TARGET:-base}"
    git merge -q --no-ff -m "merge the pull request" pull-request
    CHECKOUT="$(mktemp -d "$SANDBOX/checkout.XXXXXX")"
    git clone -q "$SANDBOX/repository" "$CHECKOUT"
    git -C "$CHECKOUT" checkout -q "$(git rev-parse HEAD)"
    OUTPUT="$(cd "$CHECKOUT" && AGENT_SKILLS_URL="$SANDBOX/skills.git" AGENT_SKILLS_TOKEN=token BASE_REF="$BASE_BRANCH" FROM_FORK="$FROM_FORK" bash "$TESTED_SCRIPT" 2>&1)"
    STATUS=$?
}

test_a_code_change_passes() {
    start_pull_request
    echo changed > code
    git commit -qam "code change"

    run_check
    expect "status" "$STATUS" 0
    expect_contains "output" "$OUTPUT" "has not changed"
}

test_a_pointer_to_a_newer_merged_skills_commit_passes() {
    git switch -q base
    record_skills "$OLDER_SKILLS"
    MERGE_TARGET="$(git rev-parse HEAD)"
    start_pull_request "$MERGE_TARGET"
    record_skills "$RECORDED_SKILLS"

    run_check
    expect "status" "$STATUS" 0
    expect_contains "output" "$OUTPUT" "pointer is valid"
}

test_adding_the_submodule_passes() {
    git switch -q -c pull-request base
    MERGE_TARGET=without-submodule

    run_check
    expect "status" "$STATUS" 0
    expect_contains "output" "$OUTPUT" "pointer is valid"
}

test_removing_the_submodule_fails() {
    start_pull_request
    git rm -q --cached "$SKILLS_PATH"
    git rm -q .gitmodules project-base/.gitmodules
    git commit -qm "removed the submodule"

    run_check
    expect "status" "$STATUS" 1
    expect_contains "output" "$OUTPUT" "removes the agent skills submodule"
}

test_a_link_that_does_not_lead_into_the_submodule_fails() {
    start_pull_request
    ln -sfn ../own-skills .claude/skills
    git commit -qm "own skills" .claude/skills

    run_check
    expect "status" "$STATUS" 1
    expect_contains "output" "$OUTPUT" ".claude/skills has to be a symbolic link to ../.agents/skills"
}

test_a_pointer_to_an_older_skills_commit_fails() {
    start_pull_request
    record_skills "$OLDER_SKILLS"

    run_check
    expect "status" "$STATUS" 1
    expect_contains "output" "$OUTPUT" "does not contain $RECORDED_SKILLS"
}

test_a_pointer_to_a_skills_commit_that_is_not_merged_fails() {
    start_pull_request
    record_skills "$UNMERGED_SKILLS"

    run_check
    expect "status" "$STATUS" 1
    expect_contains "output" "$OUTPUT" "is not merged to 21.0"
}

test_a_pointer_to_an_unpushed_skills_commit_fails() {
    start_pull_request
    record_skills "$UNPUSHED_SKILLS"

    run_check
    expect "status" "$STATUS" 1
    expect_contains "output" "$OUTPUT" "could not be fetched"
}

test_a_submodule_from_another_repository_fails() {
    start_pull_request
    git config -f .gitmodules "submodule.$SKILLS_PATH.url" https://example.invalid/skills.git
    git commit -qm "another repository" .gitmodules

    run_check
    expect "status" "$STATUS" 1
    expect_contains "output" "$OUTPUT" ".gitmodules has to declare one submodule and it has to point to"
}

test_differing_gitmodules_files_fail() {
    start_pull_request
    git config -f project-base/.gitmodules submodule..agent-skills.branch 22.0
    git commit -qm "another branch in the project" project-base/.gitmodules

    run_check
    expect "status" "$STATUS" 1
    expect_contains "output" "$OUTPUT" "differ in the branch"
}

test_the_version_branch_changes_only_to_the_base_branch_of_the_pull_request() {
    start_pull_request
    set_version_branch 22.0

    run_check 22.0
    expect "status with the base branch 22.0" "$STATUS" 0

    run_check 21.0
    expect "status with the base branch 21.0" "$STATUS" 1
    expect_contains "output with the base branch 21.0" "$OUTPUT" "changes the version branch of the agent skills from 21.0 to 22.0"
}

test_a_pull_request_from_a_fork_cannot_change_the_skills_but_can_change_code() {
    start_pull_request
    echo changed > code
    git commit -qam "code change"

    run_check 21.0 true
    expect "status for a code change" "$STATUS" 0

    git switch -q pull-request
    ln -sfn ../own-skills .claude/skills
    git commit -qm "own skills" .claude/skills

    run_check 21.0 true
    expect "status for a changed link" "$STATUS" 1
    expect_contains "output for a changed link" "$OUTPUT" "only from a branch of this repository"
}

run_tests
