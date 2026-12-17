#!/bin/sh
set -eu

fail() {
  printf '%s\n' "$1" >&2
  exit 1
}

[ "$(git branch --show-current)" = main ] || fail "Deploy from main."
changes=$(git status --porcelain --untracked-files=normal)
[ -z "$changes" ] || fail "Commit or stash your changes before deploying."

head=$(git rev-parse --verify HEAD)
remote=$(git rev-parse --verify refs/remotes/origin/main)
git merge-base --is-ancestor "$remote" "$head" ||
  fail "Local main does not contain origin/main. Reconcile the branches first."

# Omitting parents creates a root commit with exactly the committed files.
snapshot=$(git commit-tree "$head^{tree}" -m "Initial commit")
git -c push.followTags=false push --force-with-lease="refs/heads/main:$remote" \
  origin "$snapshot:refs/heads/main"

# Only move local main if it still points at the snapshot's source.
git update-ref -m "deploy: squash main" refs/heads/main "$snapshot" "$head" ||
  fail "Published $snapshot, but local main could not be updated. Check git status."
