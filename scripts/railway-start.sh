#!/bin/sh
# Railway start for this preview branch.
# Production `starter` sets DATABASE_URL (Postgres) and skips bootstrap.
# A preview service without DATABASE_URL uses SQLite; seed it on first boot
# so admin + catalog exist. Remount a volume at /data and set
# SQLITE_URL=file:/data/data.db if the SQLite file should survive deploys.
set -eu

if [ -z "${DATABASE_URL:-}" ]; then
	db="${SQLITE_URL:-file:./data.db}"
	db="${db#file:}"
	if [ ! -f "$db" ]; then
		echo "No DATABASE_URL and no SQLite file at $db; running npm run bootstrap"
		npm run bootstrap
	fi
fi

exec npm start
