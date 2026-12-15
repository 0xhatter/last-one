import { useEffect, useMemo, useState } from "react";
import {
  BatteryMedium,
  Check,
  RotateCcw,
  Signal,
  Wifi,
} from "lucide-react";
import { trpc } from "@/providers/trpc";
import "../App.css";

type Units = 1 | 2;

const pad = (value: number) => String(value).padStart(2, "0");
const toDayKey = (date: Date) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
const fromDayKey = (key: string) => {
  const [year, month, date] = key.split("-").map(Number);
  return new Date(year, month - 1, date);
};
const shiftDay = (key: string, amount: number) => {
  const date = fromDayKey(key);
  date.setDate(date.getDate() + amount);
  return toDayKey(date);
};
const formatCount = (units: number) =>
  units % 2 === 0 ? String(units / 2) : `${Math.floor(units / 2)}.5`;

function useClock() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 15000);
    return () => window.clearInterval(timer);
  }, []);
  return now;
}

function useTrackerId() {
  return useState(() => {
    try {
      const existing = window.localStorage.getItem("last-one-tracker");
      if (existing) return existing;
      const created = window.crypto.randomUUID();
      window.localStorage.setItem("last-one-tracker", created);
      return created;
    } catch {
      return window.crypto.randomUUID();
    }
  })[0];
}

export default function Home() {
  const now = useClock();
  const today = toDayKey(now);
  const trackerId = useTrackerId();
  const [notice, setNotice] = useState("");
  const queryInput = useMemo(
    () => ({ trackerId, startDay: shiftDay(today, -6), endDay: today }),
    [trackerId, today],
  );
  const summary = trpc.tracker.summary.useQuery(queryInput, {
    retry: 1,
    refetchOnWindowFocus: true,
  });
  const utils = trpc.useUtils();

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(""), 3500);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const add = trpc.tracker.add.useMutation({
    onMutate: async (entry) => {
      await utils.tracker.summary.cancel(queryInput);
      const previous = utils.tracker.summary.getData(queryInput);
      utils.tracker.summary.setData(queryInput, (old) => [
        ...(old ?? []),
        {
          id: -Date.now(),
          day: entry.day,
          units: entry.units,
          createdAt: new Date(),
        },
      ]);
      return { previous };
    },
    onError: (_error, _entry, context) => {
      utils.tracker.summary.setData(queryInput, context?.previous);
      setNotice("That entry didn’t save. Please try again.");
    },
    onSettled: () => utils.tracker.summary.invalidate(queryInput),
  });

  const undo = trpc.tracker.undo.useMutation({
    onMutate: async (entry) => {
      await utils.tracker.summary.cancel(queryInput);
      const previous = utils.tracker.summary.getData(queryInput);
      utils.tracker.summary.setData(queryInput, (old) => {
        if (!old) return old;
        const todayEntries = old.filter((item) => item.day === entry.day);
        const latest = todayEntries[todayEntries.length - 1];
        return latest ? old.filter((item) => item.id !== latest.id) : old;
      });
      return { previous };
    },
    onError: (_error, _entry, context) => {
      utils.tracker.summary.setData(queryInput, context?.previous);
      setNotice("Couldn’t undo that entry. Please try again.");
    },
    onSettled: () => utils.tracker.summary.invalidate(queryInput),
  });

  const week = useMemo(
    () =>
      Array.from({ length: 7 }, (_, index) => {
        const day = shiftDay(today, index - 6);
        return { day, date: fromDayKey(day) };
      }),
    [today],
  );
  const totals = useMemo(() => {
    const result = new Map<string, number>();
    for (const entry of summary.data ?? []) {
      result.set(entry.day, (result.get(entry.day) ?? 0) + entry.units);
    }
    return result;
  }, [summary.data]);
  const todayEntries = (summary.data ?? []).filter((entry) => entry.day === today);
  const todayUnits = totals.get(today) ?? 0;
  const maxWeekUnits = Math.max(2, ...week.map(({ day }) => totals.get(day) ?? 0));
  const busy = add.isPending || undo.isPending;
  const loading = summary.isLoading;
  const status = busy
    ? "Saving"
    : summary.isError
      ? "Offline"
      : loading
        ? "Opening"
        : "Saved";

  const logCigarette = (units: Units) => {
    if (busy || loading) return;
    if ("vibrate" in navigator) navigator.vibrate(12);
    add.mutate({ trackerId, day: today, units });
  };

  const undoLast = () => {
    if (busy || todayEntries.length === 0) return;
    if ("vibrate" in navigator) navigator.vibrate(8);
    undo.mutate({ trackerId, day: today });
  };

  return (
    <main className="stage">
      <section className="phone-shell" aria-label="Last One home screen widget">
        <div className="screen">
          <div className="wallpaper-grain" aria-hidden="true" />
          <div className="dynamic-island" aria-hidden="true" />

          <header className="status-bar" aria-label="Device status">
            <time dateTime={now.toISOString()}>
              {new Intl.DateTimeFormat("en-US", {
                hour: "2-digit",
                minute: "2-digit",
                hour12: false,
              }).format(now)}
            </time>
            <div className="status-icons" aria-hidden="true">
              <Signal size={16} strokeWidth={2.4} />
              <Wifi size={17} strokeWidth={2.5} />
              <BatteryMedium size={22} strokeWidth={2} />
            </div>
          </header>

          <div className="home-content">
            <p className="date-line">
              {new Intl.DateTimeFormat("en-US", {
                weekday: "long",
                month: "long",
                day: "numeric",
              }).format(now)}
            </p>

            <section className="tracker-widget" aria-labelledby="widget-title">
              <h1 id="widget-title" className="sr-only">Last One daily cigarette tracker</h1>
              <div className="widget-main">
                <div className="cigarette-case" aria-hidden="true">
                  <div className="pack-lid">
                    <span className="pack-lid-fold" />
                  </div>
                  <div className="case-chamber">
                    <div className="foil-lining" />
                    <div className="cigarette-row">
                      {todayEntries.slice(-8).map((entry) => (
                        <span
                          className={`cigarette ${entry.units === 1 ? "is-half" : "is-full"}`}
                          key={entry.id}
                        />
                      ))}
                    </div>
                    {todayEntries.length > 8 && (
                      <span className="case-overflow">+{todayEntries.length - 8}</span>
                    )}
                  </div>
                  <div className="case-sleeve">
                    <div className="pack-rooftop" />
                    <span className="pack-crest">PM</span>
                    <span className="pack-brand">Marlboro</span>
                    <span className="pack-variant">RED</span>
                    <span className="pack-bottom-fold" />
                  </div>
                </div>

                <div className="control-panel">
                  <div className="counter-row">
                    <div>
                      <span className="counter-kicker">TODAY</span>
                      <div className="counter-value-row">
                        <strong className="engraved-count" key={todayUnits}>
                          {loading ? "—" : formatCount(todayUnits)}
                        </strong>
                        <span className="counter-label">
                          {todayUnits === 2 ? "cigarette" : "cigarettes"}
                        </span>
                      </div>
                    </div>
                    <button
                      className="undo-button"
                      type="button"
                      onClick={undoLast}
                      disabled={busy || loading || todayEntries.length === 0}
                      aria-label="Undo last cigarette entry"
                      title="Undo last entry"
                    >
                      <RotateCcw size={16} strokeWidth={2} />
                    </button>
                  </div>

                  <div className="log-controls" aria-label="Log a cigarette">
                    <button
                      className="log-button log-half"
                      type="button"
                      onClick={() => logCigarette(1)}
                      disabled={busy || loading}
                      aria-label="Add half a cigarette"
                    >
                      <span className="log-amount">+½</span>
                      <span>Half</span>
                    </button>
                    <button
                      className="log-button log-full"
                      type="button"
                      onClick={() => logCigarette(2)}
                      disabled={busy || loading}
                      aria-label="Add one full cigarette"
                    >
                      <span className="log-amount">+1</span>
                      <span>Full</span>
                    </button>
                  </div>
                </div>
              </div>

              <p className="sr-only" aria-live="polite">
                {formatCount(todayUnits)} cigarettes logged today.
              </p>

              <footer className="week-footer">
                <ol className="week-strip" aria-label="Cigarettes logged over the last seven days">
                  {week.map(({ day, date }) => {
                    const units = totals.get(day) ?? 0;
                    const scale = units === 0 ? 0.12 : Math.max(0.2, units / maxWeekUnits);
                    return (
                      <li
                        className={day === today ? "is-today" : ""}
                        key={day}
                        aria-label={`${new Intl.DateTimeFormat("en-US", {
                          weekday: "long",
                        }).format(date)}: ${formatCount(units)} cigarettes`}
                      >
                        <span className="week-value">{units ? formatCount(units) : "0"}</span>
                        <span className="week-track" aria-hidden="true">
                          <span
                            className={`week-fill ${units === 0 ? "is-empty" : ""}`}
                            style={{ transform: `scaleX(${scale})` }}
                          />
                        </span>
                        <span className="week-day">
                          {new Intl.DateTimeFormat("en-US", { weekday: "narrow" }).format(date)}
                        </span>
                      </li>
                    );
                  })}
                </ol>
                <span className={`save-state ${summary.isError ? "is-offline" : ""}`}>
                  {status === "Saved" && <Check size={11} strokeWidth={2.5} />}
                  <span className="status-dot" aria-hidden="true" />
                  {status}
                </span>
              </footer>

              {summary.isError && (
                <div className="inline-error" role="alert">
                  <span>History unavailable.</span>
                  <button type="button" onClick={() => summary.refetch()}>
                    Retry
                  </button>
                </div>
              )}
            </section>

            <p className="widget-name">Last One</p>
            <p className="screen-note">A tally, not a target.</p>
          </div>

          {notice && (
            <div className="toast" role="alert">
              {notice}
            </div>
          )}
          <div className="home-indicator" aria-hidden="true" />
        </div>
      </section>
    </main>
  );
}
