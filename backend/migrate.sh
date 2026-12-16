#!/bin/sh
# Entry point of the Docker "migrate" service: applies the EF Core migrations before the backend starts.
set -eu

# The backend refuses to start with a missing or short signing key (Program.cs). Saying so here, before the
# migrations, points straight at the .env value instead of at a backend that never becomes healthy.
MIN_SIGNING_KEY_LENGTH=32
has_short_key=false

for name in TokenSigningKey RefreshTokenSigningKey CsrfSigningKey; do
    value="$(printenv "$name" || true)"

    if [ "${#value}" -lt "$MIN_SIGNING_KEY_LENGTH" ]; then
        echo "ERROR: $name is missing or shorter than $MIN_SIGNING_KEY_LENGTH characters. Set it in .env, e.g. with: openssl rand -hex 48" >&2
        has_short_key=true
    fi
done

if [ "$has_short_key" = true ]; then
    exit 1
fi

exec ./efbundle --connection "$ConnectionStrings__DefaultConnection"
