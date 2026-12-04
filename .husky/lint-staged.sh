#!/bin/sh
set -u

repo_root=$(git rev-parse --show-toplevel) || {
  echo "lint-staged: unable to locate the repository root" >&2
  exit 1
}
cd "$repo_root" || {
  echo "lint-staged: unable to enter $repo_root" >&2
  exit 1
}

temporary_directory=$(mktemp -d "${TMPDIR:-/tmp}/compsciquest-lint-staged.XXXXXX") || {
  echo "lint-staged: unable to create a temporary directory" >&2
  exit 1
}
staged_files="$temporary_directory/staged-files"
status_file="$temporary_directory/failures"

cleanup() {
  rm -rf "$temporary_directory"
}
trap cleanup 0
trap 'exit 1' HUP INT TERM

: >"$status_file" || {
  echo "lint-staged: unable to initialise the failure marker" >&2
  exit 1
}

if ! git diff --cached --name-only --diff-filter=ACMR -z >"$staged_files"; then
  echo "lint-staged: unable to list staged files" >&2
  exit 1
fi

# Staged symlinks are skipped: Prettier refuses a symlink operand, and a
# symlink's real content is linted when it is staged at its target path.
filtered_files="$temporary_directory/staged-files-regular"
: >"$filtered_files" || {
  echo "lint-staged: unable to initialise the regular-file list" >&2
  exit 1
}
xargs -0 -r -n1 sh -c '
  filtered=$1; shift
  for file do
    if [ ! -L "$file" ]; then
      printf "%s\0" "$file" >>"$filtered" || exit 1
    fi
  done
' filter "$filtered_files" <"$staged_files" || {
  echo "lint-staged: unable to filter staged symlinks" >&2
  exit 1
}

if [ -s "$filtered_files" ]; then
  echo "lint-staged: formatting staged files with Prettier"
  if ! xargs -0 -r npx --no-install prettier --write --ignore-unknown -- <"$filtered_files"; then
    echo "lint-staged: Prettier failed to format staged files" >&2
    exit 1
  fi
  if ! xargs -0 -r git add -- <"$filtered_files"; then
    echo "lint-staged: unable to restage files after Prettier" >&2
    exit 1
  fi
fi

if ! xargs -0 -r sh -c '
  status_file=$1
  shift
  for file do
    case $file in
      *.md)
        echo "lint-staged: linting Markdown $file"
        if npx --no-install markdownlint-cli2 --no-globs "$file"; then
          :
        else
          echo 1 >>"$status_file" || exit 1
        fi
        ;;
      *.js|*.ts)
        echo "lint-staged: linting $file"
        if git show ":$file" | npx --no-install eslint --stdin --stdin-filename "$file"; then
          :
        else
          echo 1 >>"$status_file" || exit 1
        fi
        ;;
    esac
  done
  exit 0
' lint-staged "$status_file" <"$filtered_files"; then
  echo "lint-staged: unable to lint every staged file" >&2
  exit 1
fi

if [ -s "$status_file" ]; then
  failure_count=$(wc -l <"$status_file" | tr -d ' ')
  echo "lint-staged: linting failed for $failure_count staged file(s)" >&2
  exit 1
fi

exit 0
