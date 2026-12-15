import {
  index,
  int,
  mysqlTable,
  serial,
  timestamp,
  varchar,
} from "drizzle-orm/mysql-core";

export const cigaretteEntries = mysqlTable(
  "cigarette_entries",
  {
    id: serial("id").primaryKey(),
    trackerId: varchar("tracker_id", { length: 64 }).notNull(),
    day: varchar("day", { length: 10 }).notNull(),
    units: int("units").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => ({
    trackerDayIdx: index("cigarette_entries_tracker_day_idx").on(
      table.trackerId,
      table.day,
    ),
  }),
);

export type CigaretteEntry = typeof cigaretteEntries.$inferSelect;
