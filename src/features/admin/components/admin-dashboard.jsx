"use client";

import { useCallback, useEffect, useState } from "react";
import { parseISODate, todayISO } from "@/lib/dates";
import { useAdminApi } from "@/features/admin/use-admin-api";
import { DaySchedule } from "@/features/schedule/components/day-schedule";
import { MonthCards } from "@/features/stats/components/month-cards";
import { BookingsChart } from "@/features/stats/components/bookings-chart";
import { DesignsManager } from "@/features/designs/components/designs-manager";
import { useNotify } from "./admin-shell";

// The nail tech's dashboard. Each section owns its own data; this file wires them together.
// Settings (socials, time slots) live on their own page: /admin/settings.
export function AdminDashboard({ initialDesigns, slots }) {
  const call = useAdminApi();
  const notify = useNotify();
  const [date, setDate] = useState("");
  const [designs, setDesigns] = useState(initialDesigns);
  const [stats, setStats] = useState(null);
  const [chartYear, setChartYear] = useState(null);
  const [chartStats, setChartStats] = useState(null);

  useEffect(() => setDate(todayISO()), []); // client clock

  // Cards follow the month of the day being viewed; the chart follows its own year picker.
  const loadStats = useCallback(async () => {
    if (!date) return;
    const d = parseISODate(date);
    const year = chartYear ?? d.getFullYear();
    const today = todayISO(); // the chart picks days, weeks or months from this
    try {
      const [month, chart] = await Promise.all([
        call(`/api/admin/stats?year=${d.getFullYear()}&month=${d.getMonth()}&today=${today}`),
        year === d.getFullYear() ? null : call(`/api/admin/stats?year=${year}&today=${today}`),
      ]);
      setStats(month);
      setChartStats(chart ?? month);
    } catch (err) {
      notify(err.message, "error");
    }
  }, [call, date, chartYear, notify]);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  // Wide screens: schedule on the left; month cards above the chart on the right; designs full width below.
  return (
    <main className="mx-auto grid max-w-[1280px] items-start gap-3 px-3 py-3 sm:px-5 sm:py-5 lg:grid-cols-2 lg:gap-4">
      {date ? (
        <DaySchedule date={date} onDateChange={setDate} slots={slots} onChanged={loadStats} notify={notify} />
      ) : (
        <div className="admin-card h-96" />
      )}
      <div className="grid gap-3 lg:gap-4">
        <MonthCards stats={stats} />
        <BookingsChart stats={chartStats} onYearChange={setChartYear} />
      </div>
      <div className="lg:col-span-2">
        <DesignsManager designs={designs} onDesignsChange={setDesigns} notify={notify} />
      </div>
    </main>
  );
}
