-- Shared layer for the post office: single letters only (the Dead Letter Jar) and short postcards.
CREATE TABLE IF NOT EXISTS letters (
  night TEXT NOT NULL,              -- 'YYYY-MM-DD' in UTC: one night shift for the whole world
  ch TEXT NOT NULL,                 -- one character: a-z, 0-9 or '-'
  kind TEXT NOT NULL CHECK (kind IN ('dropped', 'extra')),
  count INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (night, ch, kind)
);

CREATE TABLE IF NOT EXISTS notes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  text TEXT NOT NULL,               -- at most 80 characters, filtered
  lang TEXT NOT NULL,               -- en | hi | es
  created INTEGER NOT NULL,         -- unix ms
  hidden INTEGER NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS notes_visible ON notes (hidden, created DESC);
