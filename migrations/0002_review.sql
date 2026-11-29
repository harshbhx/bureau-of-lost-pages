-- Postcards are reviewed before everyone sees them: a note is public only when approved = 1
-- (unless NOTES_MODE is "open"). The author still sees their own note from their own browser.
ALTER TABLE notes ADD COLUMN approved INTEGER NOT NULL DEFAULT 0;
CREATE INDEX IF NOT EXISTS notes_public ON notes (hidden, approved, created DESC);
