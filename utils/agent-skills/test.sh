#!/bin/bash

TESTS_DIRECTORY="$(cd "$(dirname "$0")" && pwd -P)"
TESTED_SCRIPT="$TESTS_DIRECTORY/../../project-base/scripts/agent-skills.sh"

source "$TESTS_DIRECTORY/testing.sh"

SKILLS_PATH=project-base/.agent-skills
SKILL_FILE=monorepo/skills/skill.md
SCRIPT=./project-base/scripts/agent-skills.sh

prepare() {
    git init -q --bare skills.git
    git clone -q skills.git skills-work
    (
        cd skills-work || exit 1
        mkdir -p monorepo/skills
        commit_skill P1
        commit_skill P2
        git push -q origin main
        git switch -q -c feature
        commit_skill S1
        git push -q origin feature
    )

    git init -q repository
    cd repository || exit 1
    mkdir -p .agents/skills project-base/scripts
    echo OLD > .agents/skills/skill.md
    printf 'a\nb\nc\n' > code
    git add .
    git commit -qm "skills tracked as files"
    git branch without-submodule

    git rm -qr .agents
    cp "$TESTED_SCRIPT" project-base/scripts/
    git submodule --quiet add -b main "$SANDBOX/skills.git" "$SKILLS_PATH"
    ln -s "$SKILLS_PATH/monorepo" .agents
    record_skills p1 "$(git -C "$SANDBOX/skills-work" rev-parse main~1)"
    record_skills p2 "$(git -C "$SANDBOX/skills-work" rev-parse main)"
    record_skills s1 "$(git -C "$SANDBOX/skills-work" rev-parse feature)"

    git switch -q -c code-change p2
    printf 'a\nBASE\nc\n' > code
    git commit -qm "code change" code

    git switch -q -c replaced-script p2
    printf '#!/bin/bash\ntouch "%s/script-was-run"\n' "$SANDBOX" > "$SCRIPT"
    git commit -qm "replaced script" "$SCRIPT"
    git switch -q p2

    cd "$SANDBOX" || exit 1
    git clone -q --template= repository clone
    cd clone || exit 1

    for BRANCH in without-submodule p1 p2 s1 code-change replaced-script; do
        git branch -q "$BRANCH" "origin/$BRANCH" 2> /dev/null
    done

    git switch -q p2
}

commit_skill() {
    echo "$1" > "$SKILL_FILE"
    git add "$SKILL_FILE"
    git commit -qm "$1"
}

record_skills() {
    git -C "$SKILLS_PATH" fetch -q origin feature
    git -C "$SKILLS_PATH" checkout -q "$2"
    git add .
    git commit -qm "$1"
    git branch "$1"
}

set_up_skills() {
    "$SCRIPT" setup > /dev/null 2>&1
}

checked_out_skill() {
    cat .agents/skills/skill.md 2> /dev/null
}

recorded_skill() {
    git -C "$SKILLS_PATH" show "$(git rev-parse "HEAD:$SKILLS_PATH"):$SKILL_FILE"
}

change_skill_in_submodule() {
    (
        cd "$SKILLS_PATH" || exit 1
        [[ -n "$2" ]] && git switch -q -c "$2"
        commit_skill "$1"
    ) > /dev/null 2>&1
}

test_setup_checks_out_the_recorded_skills_and_installs_the_hooks() {
    set_up_skills

    expect "checked out skill" "$(checked_out_skill)" P2
    expect "hooks" "$(cd .git/hooks && echo *)" "post-checkout post-commit post-index-change post-merge post-rewrite"
    expect "installed copy of the script" "$(cmp -s "$SCRIPT" .git/agent-skills.sh && echo same)" same
    expect "push check" "$(git config push.recurseSubmodules)" check
    expect "excluded submodule path" "$(grep -cx "/$SKILLS_PATH" .git/info/exclude)" 1
    expect "output of a second setup" "$("$SCRIPT" setup 2>&1)" ""
    expect "excluded submodule path after a second setup" "$(grep -cx "/$SKILLS_PATH" .git/info/exclude)" 1
}

test_switching_branches_checks_out_the_skills_recorded_in_each_branch() {
    set_up_skills

    git switch -q p1
    expect "skill on p1" "$(checked_out_skill)" P1
    git switch -q s1
    expect "skill on s1" "$(checked_out_skill)" S1
    git switch -q without-submodule 2> /dev/null
    expect "tracked skill on a branch without the submodule" "$(checked_out_skill)" OLD
    git switch -q p2
    expect "skill on p2" "$(checked_out_skill)" P2
    expect "status" "$(git status --short)" ""
}

test_a_skill_commit_that_is_not_recorded_yet_stays_checked_out() {
    set_up_skills
    change_skill_in_submodule S2 my-change

    OUTPUT="$(git switch -q p1 2>&1)"
    expect "skill after switching to p1" "$(checked_out_skill)" S2
    expect_contains "hint" "$OUTPUT" "git add $SKILLS_PATH"

    git add "$SKILLS_PATH"
    git commit -qm "skills: S2"
    expect "recorded skill" "$(recorded_skill)" S2
    git switch -q p2 > /dev/null 2>&1
    expect "skill on p2" "$(checked_out_skill)" P2
    git switch -q p1
    expect "skill back on p1" "$(checked_out_skill)" S2

    git init -q --bare "$SANDBOX/push-target.git"
    expect "push of a pointer to an unpushed skills commit" "$(git push -q --dry-run "$SANDBOX/push-target.git" p1 > /dev/null 2>&1 || echo refused)" refused
}

test_a_skill_commit_on_no_branch_is_kept_before_the_skills_move() {
    set_up_skills
    change_skill_in_submodule S3
    SKILL_COMMIT="$(git -C "$SKILLS_PATH" rev-parse HEAD)"
    git add "$SKILLS_PATH"
    git commit -qm "skills: S3"

    OUTPUT="$(git switch -q p1 2>&1)"
    expect "skill on p1" "$(checked_out_skill)" P1
    expect "kept branch" "$(git -C "$SKILLS_PATH" rev-parse "kept-${SKILL_COMMIT:0:12}")" "$SKILL_COMMIT"
    expect_contains "announcement" "$OUTPUT" "kept-${SKILL_COMMIT:0:12}"
}

test_rebase_and_reset_check_out_the_recorded_skills() {
    set_up_skills
    git switch -q -c topic p1
    echo topic > topic
    git add topic
    git commit -qm topic

    git rebase -q p2
    expect "skill after a rebase onto a newer pointer" "$(checked_out_skill)" P2
    git reset -q --hard p1
    expect "skill after reset --hard" "$(checked_out_skill)" P1

    printf 'a\nMINE\nc\n' > code
    git commit -qam "conflicting code"
    git rebase -q code-change > /dev/null 2>&1
    expect "skill during a rebase stopped on a conflict" "$(checked_out_skill)" P2
    git rebase --abort
    expect "skill after rebase --abort" "$(checked_out_skill)" P1
    expect "status" "$(git status --short)" ""
}

test_a_branch_with_a_replaced_script_does_not_run_it() {
    set_up_skills

    git switch -q replaced-script
    git switch -q p2
    git merge -q --no-ff -m merge replaced-script > /dev/null 2>&1

    expect "replaced script" "$(test -e "$SANDBOX/script-was-run" && echo ran || echo did not run)" "did not run"
}

test_ci_fetch_checks_out_the_recorded_skills_only_from_the_declared_repository() {
    OUTPUT="$(AGENT_SKILLS_TOKEN='' "$SCRIPT" ci-fetch 2>&1)"
    expect "status without the token" "$?" 1
    expect_contains "output without the token" "$OUTPUT" "AGENT_SKILLS_TOKEN is not set"

    OUTPUT="$(AGENT_SKILLS_TOKEN=token "$SCRIPT" ci-fetch 2>&1)"
    expect "status for another repository" "$?" 1
    expect_contains "output for another repository" "$OUTPUT" ".gitmodules has to declare one submodule and it has to point to https://github.com/shopsys/agent-skills."
    expect "fetched files after a refusal" "$(ls -A "$SKILLS_PATH" | wc -l | xargs)" 0

    AGENT_SKILLS_TOKEN=token AGENT_SKILLS_URL_PREFIX="$SANDBOX/skills" "$SCRIPT" ci-fetch > /dev/null 2>&1
    expect "status for the declared repository" "$?" 0
    expect "checked out skill" "$(checked_out_skill)" P2
    expect "stored credentials" "$(git config --get-regexp credential)$(git -C "$SKILLS_PATH" config --get-regexp credential)" ""
    expect "installed hooks" "$(ls .git/hooks 2> /dev/null | wc -l | xargs)" 0
}

run_tests
