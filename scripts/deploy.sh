#!/usr/bin/env bash
set -euo pipefail

commit=$(git rev-parse --verify refs/heads/main)
refspec="$commit:refs/heads/main"

# A failed post-receive build does not change the exit status of git push.
confirm_publication() {
  local confirmed=false line
  while IFS= read -r line; do
    printf '%s\n' "$line"
    if [[ "$line" == "remote: ==> Deploy complete: https://vfd74.ru"* ]]; then
      confirmed=true
    fi
  done
  if [[ "$confirmed" != true ]]; then
    echo "No new publication confirmed by production. GitHub sync skipped." >&2
    return 1
  fi
}

git push --no-progress production "$refspec" 2>&1 | confirm_publication
if ! git push github "$refspec"; then
  echo "Site published. Retry GitHub sync separately: git push github $refspec" >&2
  exit 1
fi
