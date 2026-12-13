#!/usr/bin/env bash
# Local prerequisite for a Bash-based Telegram route. Never run the sender here.
set -eu
fail() { printf '%s\n' "Sender check failed: $1" >&2; exit 1; }
[ "$#" -gt 0 ] || fail 'pass the approved script path followed by any extra required commands'
sender=$1
shift
[ -f "$sender" ] && [ -r "$sender" ] || fail 'missing or unreadable sender'
for tool in bash curl grep head cut tr mktemp rm cat "$@"; do
  type -P -- "$tool" >/dev/null || fail "missing $tool"
done
bash -n -- "$sender" 2>/dev/null || fail 'invalid Bash syntax'
if LC_ALL=C grep -q $'\r$' -- "$sender"; then
  fail 'use LF line endings in the sender'
else
  [ "$?" -eq 1 ] || fail 'could not read the sender'
fi
curl -q --version >/dev/null 2>&1 || fail 'curl cannot start'
probe=$(mktemp) || fail 'temporary storage is unavailable'
rm -f -- "$probe" || fail 'cannot remove temporary probe'
printf '%s\n' 'Local sender prerequisites passed. Check actual route access separately. No message sent.'
