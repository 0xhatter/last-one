-- Last One reference MySQL schema
-- Portable handoff: source/web/db/schema.ts is the implementation source of truth.
-- Apply through your migration tool after reviewing target MySQL defaults.

CREATE TABLE cigarette_entries (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  tracker_id VARCHAR(64) NOT NULL,
  day VARCHAR(10) NOT NULL,
  units INT NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY cigarette_entries_tracker_day_idx (tracker_id, day)
);

-- Recommended hardening for a new deployment, after confirming MySQL-version behavior:
-- ALTER TABLE cigarette_entries
--   ADD CONSTRAINT cigarette_entries_units_check CHECK (units IN (1, 2));
