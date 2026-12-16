#!/bin/sh

git diff --cached --quiet --no-ext-diff --no-renames -- ':(top)package.json'
package_status=$?

case "$package_status" in
  0) exit 0 ;;
  1) ;;
  *)
    echo "Could not check staged package.json changes." >&2
    exit "$package_status"
    ;;
esac

git diff --cached --quiet --no-ext-diff --no-renames -- ':(top)package-lock.json'
lock_status=$?

case "$lock_status" in
  0)
    echo "Commit blocked: package.json is staged, but package-lock.json is not." >&2
    echo "Update and stage package-lock.json alongside package.json." >&2
    exit 1
    ;;
  1) exit 0 ;;
  *)
    echo "Could not check staged package-lock.json changes." >&2
    exit "$lock_status"
    ;;
esac