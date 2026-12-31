#!/usr/bin/env bash
set -euo pipefail

upstream=InvoiceShelf/InvoiceShelf
tag=$(gh api "repos/$upstream/releases?per_page=100" --jq '[.[] | select(.draft == false and (.tag_name | test("^v?3[.]"))) ] | max_by(.published_at) | .tag_name // empty')
[[ "$tag" =~ ^v?3[.][0-9]+[.][0-9]+([-+][a-zA-Z0-9.+-]+)?$ ]] || { echo "No valid 3.x release"; exit 1; }
git fetch --no-tags "https://github.com/$upstream.git" "refs/tags/$tag"
release=$(git rev-parse 'FETCH_HEAD^{commit}')
echo "Upstream [$tag](https://github.com/$upstream/releases/tag/$tag) at $release" >> "$GITHUB_STEP_SUMMARY"
if git merge-base --is-ancestor "$release" HEAD; then
  echo 'Already included. Testing the current branch.' >> "$GITHUB_STEP_SUMMARY"
  exit 0
fi
branch="updates/$tag-${release:0:10}-${GITHUB_SHA:0:10}"
if git show-ref --verify --quiet "refs/remotes/origin/$branch"; then
  candidate=$(git rev-parse "refs/remotes/origin/$branch")
  test "$(git show -s --format=%P "$candidate")" = "$GITHUB_SHA $release"
else
  git config user.name 'github-actions[bot]'
  git config user.email '41898282+github-actions[bot]@users.noreply.github.com'
  git merge --no-ff -m "Review InvoiceShelf $tag for Kontor" "$release"
  candidate=$(git rev-parse HEAD)
  git diff --exit-code "$GITHUB_SHA" "$candidate" -- .github/workflows .github/scripts/kontor-update.sh
  git push origin "HEAD:refs/heads/$branch"
fi
echo "candidate=$candidate" >> "$GITHUB_OUTPUT"
echo "Testing [$branch](https://github.com/$GITHUB_REPOSITORY/compare/kontor...$branch) at $candidate. Review only after both jobs pass." >> "$GITHUB_STEP_SUMMARY"
