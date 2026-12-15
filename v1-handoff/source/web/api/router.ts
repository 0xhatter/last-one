import { and, asc, desc, eq, gte, lte } from "drizzle-orm";
import { z } from "zod";
import { cigaretteEntries } from "@db/schema";
import { createRouter, publicQuery } from "./middleware";
import { getDb } from "./queries/connection";

const trackerId = z.string().regex(/^[a-f0-9-]{36,64}$/);
const day = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

const trackerRouter = createRouter({
  summary: publicQuery
    .input(z.object({ trackerId, startDay: day, endDay: day }))
    .query(async ({ input }) => {
      return getDb()
        .select({
          id: cigaretteEntries.id,
          day: cigaretteEntries.day,
          units: cigaretteEntries.units,
          createdAt: cigaretteEntries.createdAt,
        })
        .from(cigaretteEntries)
        .where(
          and(
            eq(cigaretteEntries.trackerId, input.trackerId),
            gte(cigaretteEntries.day, input.startDay),
            lte(cigaretteEntries.day, input.endDay),
          ),
        )
        .orderBy(asc(cigaretteEntries.id))
        .limit(1000);
    }),

  add: publicQuery
    .input(
      z.object({
        trackerId,
        day,
        units: z.union([z.literal(1), z.literal(2)]),
      }),
    )
    .mutation(async ({ input }) => {
      await getDb().insert(cigaretteEntries).values(input);
      return { ok: true };
    }),

  undo: publicQuery
    .input(z.object({ trackerId, day }))
    .mutation(async ({ input }) => {
      const db = getDb();
      const [latest] = await db
        .select({ id: cigaretteEntries.id })
        .from(cigaretteEntries)
        .where(
          and(
            eq(cigaretteEntries.trackerId, input.trackerId),
            eq(cigaretteEntries.day, input.day),
          ),
        )
        .orderBy(desc(cigaretteEntries.id))
        .limit(1);

      if (!latest) return { ok: false };

      await db
        .delete(cigaretteEntries)
        .where(eq(cigaretteEntries.id, latest.id));
      return { ok: true };
    }),
});

export const appRouter = createRouter({
  ping: publicQuery.query(() => ({ ok: true, ts: Date.now() })),
  tracker: trackerRouter,
});

export type AppRouter = typeof appRouter;
