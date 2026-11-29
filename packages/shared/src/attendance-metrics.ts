/**
 * Canonical attendance metric definitions shared by HR Attendance Recap
 * (`attendance.service.ts`) and Performance Dashboard (`dashboard.service.ts`).
 *
 * Definitions:
 * - `attendedCount` = `presentCount + lateCount` (karyawan hadir, termasuk terlambat)
 * - `attendanceRate` = `(attendedCount / totalRecords) * 100`
 * - `onTimeRate` = `(presentCount / totalRecords) * 100`
 * - `lateRate` = `(lateCount / totalRecords) * 100`
 * - `absentRate` = `(absentCount / totalRecords) * 100`
 * - `leaveRate` = `(leaveCount / totalRecords) * 100`
 */
export const ATTENDANCE_METRICS_SPEC = {
  attendedStatuses: ["present", "late"] as const,
  allStatuses: ["present", "late", "absent", "leave"] as const,
  targetAttendanceRate: 95,
} as const;

export type AttendanceStatusCounts = {
  totalRecords: number;
  presentCount: number;
  lateCount: number;
  absentCount: number;
  leaveCount: number;
};

export type AttendanceRateMetrics = {
  attendedCount: number;
  // 1-decimal rates used across Dashboard Performa KPIs, charts, and trends
  attendanceRate: number;
  onTimeRate: number;
  lateRate: number;
  absentRate: number;
  leaveRate: number;
  // Whole-percent rates used by HR Rekap Kehadiran summaries
  attendanceRatePercent: number;
  presentPercentage: number;
  latePercentage: number;
  absentPercentage: number;
  leavePercentage: number;
};

export function roundOneDecimal(value: number): number {
  return Math.round(value * 10) / 10;
}

export function calculateAttendanceRates(
  counts: AttendanceStatusCounts,
): AttendanceRateMetrics {
  const attendedCount = counts.presentCount + counts.lateCount;
  if (counts.totalRecords <= 0) {
    return {
      attendedCount: 0,
      attendanceRate: 0,
      onTimeRate: 0,
      lateRate: 0,
      absentRate: 0,
      leaveRate: 0,
      attendanceRatePercent: 0,
      presentPercentage: 0,
      latePercentage: 0,
      absentPercentage: 0,
      leavePercentage: 0,
    };
  }

  const ratio = (numerator: number) => (numerator / counts.totalRecords) * 100;
  const attendedRatio = ratio(attendedCount);
  const presentRatio = ratio(counts.presentCount);
  const lateRatio = ratio(counts.lateCount);
  const absentRatio = ratio(counts.absentCount);
  const leaveRatio = ratio(counts.leaveCount);

  return {
    attendedCount,
    attendanceRate: roundOneDecimal(attendedRatio),
    onTimeRate: roundOneDecimal(presentRatio),
    lateRate: roundOneDecimal(lateRatio),
    absentRate: roundOneDecimal(absentRatio),
    leaveRate: roundOneDecimal(leaveRatio),
    attendanceRatePercent: Math.round(attendedRatio),
    presentPercentage: Math.round(presentRatio),
    latePercentage: Math.round(lateRatio),
    absentPercentage: Math.round(absentRatio),
    leavePercentage: Math.round(leaveRatio),
  };
}
