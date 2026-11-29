-- The Dead Letter Office museum: near-miss addresses that Mothball forwarded (never anything else),
-- plus a tiny key/value table for the engine room (last nightly tidy-up, letters by email).
CREATE TABLE IF NOT EXISTS exhibits (
  id INTEGER PRIMARY KEY AUTOINCREMENT,  -- the exhibit number
  path TEXT NOT NULL UNIQUE,             -- e.g. /prcing (at most 3 letters from a real page)
  target TEXT NOT NULL,                  -- the real page it was forwarded to
  kind TEXT NOT NULL,                    -- dropped | extra | swapped | wrong | several | alias
  detail TEXT NOT NULL DEFAULT '',       -- the letter(s) involved, a-z 0-9 - only
  seen INTEGER NOT NULL DEFAULT 1,
  first INTEGER NOT NULL,                -- unix ms
  last INTEGER NOT NULL,
  office TEXT NOT NULL DEFAULT ''        -- the Cloudflare sorting office that first saw it
);
CREATE INDEX IF NOT EXISTS exhibits_last ON exhibits (last DESC);

CREATE TABLE IF NOT EXISTS meta (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);
