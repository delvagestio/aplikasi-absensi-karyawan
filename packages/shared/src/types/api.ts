// The JSON contract between the API and the mobile app. Timestamps cross the wire
// as ISO strings, so these are the shapes the app actually receives.

export type ApiErrorBody = {
  error: {
    code: string;
    message: string;
    details?: { field: string; message: string }[];
  };
};

export type PageMeta = { limit: number; offset: number; hasMore: boolean };

export type Paginated<T> = { data: T[]; meta: PageMeta };

export type DataResponse<T> = { data: T };

export type NoteDto = {
  id: string;
  title: string;
  content: string;
  createdAt: string;
  updatedAt: string;
};

export type AdminNoteDto = NoteDto & { ownerName: string; ownerEmail: string };

export type AttendanceDisplayState =
  "not_clocked_in" | "present" | "late" | "clocked_out";

export type AttendanceSource = "mobile" | "web";

export type EmployeeSummaryDto = {
  id: string;
  employeeCode: string;
  fullName: string;
  position: string;
  status: "active" | "inactive";
  division: {
    id: string;
    code: string;
    name: string;
  };
};

export type ShiftSummaryDto = {
  id: string;
  name: string;
  startTime: string;
  endTime: string;
  lateToleranceMinutes: number;
  workDays: string[];
};

export type OfficeLocationSummaryDto = {
  id: string;
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  radiusMeters: number;
  maxGpsAccuracyMeters?: number;
  timezone: string;
};

export type TodayAttendanceRecordDto = {
  id: string;
  attendanceDate: string;
  clockInAt: string | null;
  clockOutAt: string | null;
  clockInLat: number | null;
  clockInLng: number | null;
  clockOutLat: number | null;
  clockOutLng: number | null;
  clockInPhotoUrl: string | null;
  clockOutPhotoUrl: string | null;
  status: "present" | "late" | "absent" | "leave";
  lateMinutes: number;
  workMinutes: number | null;
  elapsedWorkMinutes?: number | null;
  overtimeMinutes: number;
  source: AttendanceSource;
  notes: string | null;
  withinOfficeRadius: boolean;
  distanceMeters: number | null;
  clockOutDistanceMeters?: number | null;
};

export type TodayAttendanceSummaryDto = {
  date: string;
  serverTime: string;
  attendanceState: AttendanceDisplayState;
  employee: EmployeeSummaryDto;
  shift: ShiftSummaryDto;
  officeLocation: OfficeLocationSummaryDto;
  record: TodayAttendanceRecordDto | null;
};

export type HrAttendanceDetailDto = {
  id: string;
  attendanceDate: string;
  employee: EmployeeSummaryDto & {
    email: string;
    phone: string;
    joinDate: string;
    managerName: string | null;
  };
  shift: ShiftSummaryDto;
  officeLocation: OfficeLocationSummaryDto;
  record: TodayAttendanceRecordDto;
};

export type HrAttendanceEvidenceStageDto = {
  recordedAt: string | null;
  photoUrl: string | null;
  hasPhoto: boolean;
  latitude: number | null;
  longitude: number | null;
  hasCoordinates: boolean;
  distanceMeters: number | null;
  withinOfficeRadius: boolean | null;
};

export type HrAttendanceEvidenceVerificationDto = {
  completeness: "complete" | "partial" | "missing";
  hasClockInPhoto: boolean;
  hasClockOutPhoto: boolean;
  withinOfficeRadius: boolean;
  officeRadiusMeters: number;
  source: AttendanceSource;
  notes: string | null;
};

export type HrAttendanceEvidenceDto = HrAttendanceDetailDto & {
  evidence: {
    clockIn: HrAttendanceEvidenceStageDto;
    clockOut: HrAttendanceEvidenceStageDto;
    verification: HrAttendanceEvidenceVerificationDto;
  };
};

export type HrAttendanceRecapSummaryDto = {
  totalRecords: number;
  presentCount: number;
  lateCount: number;
  absentCount: number;
  leaveCount: number;
  clockedOutCount: number;
  stillWorkingCount: number;
  totalLateMinutes: number;
  totalWorkMinutes: number;
  totalOvertimeMinutes: number;
};

export type HrAttendanceListResponseDto = Paginated<HrAttendanceDetailDto> & {
  summary: HrAttendanceRecapSummaryDto;
};

export type HrAttendanceStatusBreakdownItemDto = {
  status: "present" | "late" | "leave" | "absent";
  count: number;
  percentage: number;
};

export type HrAttendanceStatusSummaryMetricsDto = {
  presentPercentage: number;
  latePercentage: number;
  leavePercentage: number;
  absentPercentage: number;
  attendanceRatePercent: number;
  averageLateMinutes: number;
  averageWorkMinutes: number;
};

export type HrAttendanceStatusSummaryDto = HrAttendanceRecapSummaryDto & {
  employeeCount: number;
  metrics: HrAttendanceStatusSummaryMetricsDto;
  breakdown: HrAttendanceStatusBreakdownItemDto[];
};

export type HrAttendanceStatusSummaryResponseDto = {
  data: HrAttendanceStatusSummaryDto;
  baseSummary: HrAttendanceRecapSummaryDto;
};

export type HrMonthlyEmployeeRecapItemDto = {
  employee: HrAttendanceDetailDto["employee"];
  shiftName: string;
  totalDays: number;
  presentDays: number;
  lateDays: number;
  leaveDays: number;
  absentDays: number;
  stillWorkingDays: number;
  totalLateMinutes: number;
  totalWorkMinutes: number;
  totalOvertimeMinutes: number;
  attendanceRatePercent: number;
  latestRecordId: string;
  latestAttendanceDate: string;
};

export type HrMonthlyAttendanceRecapSummaryDto = HrAttendanceRecapSummaryDto & {
  employeeCount: number;
  attendanceRatePercent: number;
};

export type HrMonthlyAttendanceRecapResponseDto = {
  month: string;
  monthLabel: string;
  data: HrMonthlyEmployeeRecapItemDto[];
  summary: HrMonthlyAttendanceRecapSummaryDto;
};

export type HrDivisionOptionDto = {
  id: string;
  code: string;
  name: string;
};

export type HrEmployeeFilterOptionDto = {
  id: string;
  employeeCode: string;
  fullName: string;
  position: string;
  division: HrDivisionOptionDto;
};

export type HrAttendanceFilterOptionsResponseDto = {
  divisions: HrDivisionOptionDto[];
  employees: HrEmployeeFilterOptionDto[];
};

export type HrDivisionAttendancePeriodDto = {
  startDate: string;
  endDate: string;
  inclusiveDays: number;
};

export type HrDivisionAttendanceMetricsDto = {
  activeEmployeeCount: number;
  recordedEmployeeCount: number;
  totalRecords: number;
  presentCount: number;
  lateCount: number;
  leaveCount: number;
  absentCount: number;
  stillWorkingCount: number;
  clockedOutCount: number;
  attendanceRatePercent: number;
  onTimeRatePercent: number;
  absenceRatePercent: number;
  totalLateMinutes: number;
  avgLateMinutes: number;
  totalWorkMinutes: number;
  totalOvertimeMinutes: number;
};

export type HrDivisionAttendanceOverallDto = HrDivisionAttendanceMetricsDto & {
  divisionCount: number;
};

export type HrDivisionAttendanceSummaryItemDto =
  HrDivisionAttendanceMetricsDto & {
    division: {
      id: string;
      code: string;
      name: string;
      description: string | null;
    };
  };

export type HrDivisionAttendanceSummaryResponseDto = {
  period: HrDivisionAttendancePeriodDto;
  overall: HrDivisionAttendanceOverallDto;
  divisions: HrDivisionAttendanceSummaryItemDto[];
};

export type OfficeSettingsDto = {
  id: string;
  code: string | null;
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  radiusMeters: number;
  maxGpsAccuracyMeters: number;
  timezone: string;
  isDefault: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
};

export type OfficeRadiusPreviewDto = {
  latitude: number;
  longitude: number;
  accuracyMeters: number | null;
  distanceMeters: number;
  withinOfficeRadius: boolean;
  accuracyWithinLimit: boolean;
  eligibleToClock: boolean;
};

export type EmployeeOfficeSettingsResponseDto = {
  serverTime: string;
  officeLocation: OfficeSettingsDto;
  radiusPreview: OfficeRadiusPreviewDto | null;
};

export type AttendanceSelfieStage = "clock_in" | "clock_out";

export type SelfieUploadDto = {
  photoUrl: string;
  mimeType: "image/jpeg" | "image/png" | "image/webp";
  sizeBytes: number;
  stage: AttendanceSelfieStage;
};

// --- Employee Attendance History & Corrections -------------------------------

export type AttendanceCorrectionStatus = "pending" | "approved" | "rejected";

export type AttendanceCorrectionDto = {
  id: string;
  attendanceRecordId: string | null;
  attendanceDate: string;
  dateLabel: string;
  reason: string;
  status: AttendanceCorrectionStatus;
  createdAt: string;
};

export type EmployeeHistoryRecordDto = {
  id: string;
  attendanceDate: string;
  dayName: string;
  dayShort: string;
  dateNumber: string;
  dateMonth: string;
  dateLabel: string;
  clockInTime: string | null;
  clockOutTime: string | null;
  durationLabel: string;
  workMinutes: number;
  lateMinutes: number;
  status: "present" | "late" | "leave" | "absent";
  filterGroup: "exact" | "late" | "leave" | "absent";
  source: AttendanceSource;
  locationName: string;
  note: string;
};

export type EmployeeMonthSummaryDto = {
  hadir: number;
  terlambat: number;
  izin: number;
  cuti: number;
  absen: number;
  totalWorkMinutes: number;
  totalWorkHours: number;
  workDays: number;
  correctionCount: number;
  remainingAnnualLeaveDays: number;
};

export type EmployeeAttendanceHistoryResponseDto = {
  month: string;
  monthLabel: string;
  availableMonths: { id: string; label: string }[];
  summary: EmployeeMonthSummaryDto;
  records: EmployeeHistoryRecordDto[];
  corrections: AttendanceCorrectionDto[];
};

// --- Leave & Permission (Cuti & Izin) ----------------------------------------

export type LeaveRequestStatus =
  "pending" | "approved" | "rejected" | "cancelled";

export type LeaveAttachmentUploadDto = {
  attachmentUrl: string;
  mimeType: "application/pdf" | "image/jpeg" | "image/png" | "image/webp";
  sizeBytes: number;
};

export type LeaveBalanceDto = {
  year: number;
  leaveType: string;
  entitledDays: number;
  usedDays: number;
  remainingDays: number;
};

export type LeaveRequestDto = {
  id: string;
  employeeId: string;
  employeeName: string;
  divisionName: string;
  leaveType: string;
  startDate: string;
  endDate: string;
  rangeLabel: string;
  daysCount: number;
  reason: string;
  attachmentUrl: string | null;
  status: LeaveRequestStatus;
  requestedAt: string;
  submittedLabel: string;
  approvedAt: string | null;
  approvedByName: string | null;
  rejectionReason: string | null;
};

export type MyLeaveBalanceResponseDto = {
  balance: LeaveBalanceDto;
  pendingAnnualDays: number;
  availableAnnualDays: number;
};

export type MyLeavesResponseDto = {
  balance: LeaveBalanceDto;
  requests: LeaveRequestDto[];
  pendingCount: number;
  summary?: {
    total: number;
    pending: number;
    approved: number;
    rejected: number;
    cancelled?: number;
    approvedDays: number;
    pendingAnnualDays: number;
    availableAnnualDays: number;
  };
};

export type TeamLeavesResponseDto = {
  requests: LeaveRequestDto[];
  pendingCount: number;
  summary?: {
    total: number;
    pending: number;
    approved: number;
    rejected: number;
  };
  meta?: PageMeta;
};

export type HrLeaveDivisionBreakdownDto = {
  divisionId: string;
  divisionCode: string;
  divisionName: string;
  requestCount: number;
  approvedCount: number;
  pendingCount: number;
  rejectedCount: number;
  approvedDays: number;
  totalDays: number;
};

export type HrLeaveEmployeeRecapDto = {
  employeeId: string;
  employeeName: string;
  divisionId: string;
  divisionName: string;
  requestCount: number;
  approvedDays: number;
  pendingCount: number;
  latestRangeLabel: string;
  latestLeaveType: string;
  balanceYear?: number;
  entitledAnnualDays?: number;
  usedAnnualDays?: number;
  remainingAnnualDays?: number;
};

export type HrLeaveRecapResponseDto = {
  filters: {
    period: string | null;
    divisionId: string | null;
    leaveType: string | null;
    status: "all" | LeaveRequestStatus;
    search: string;
  };
  availablePeriods: string[];
  availableDivisions: HrDivisionOptionDto[];
  availableLeaveTypes: string[];
  totals: {
    totalRequests: number;
    approvedRequests: number;
    pendingRequests: number;
    rejectedRequests: number;
    totalDays: number;
    approvedDays: number;
    employeeCount: number;
  };
  byDivision: HrLeaveDivisionBreakdownDto[];
  byEmployee: HrLeaveEmployeeRecapDto[];
  requests: LeaveRequestDto[];
};

// --- Performance Dashboard ---------------------------------------------------

export type DashboardDivisionStatDto = {
  id: string;
  code: string;
  name: string;
  attendanceRate: number;
  lateRate: number;
  absentRate: number;
  leaveRate?: number;
  totalRecords: number;
  presentCount?: number;
  lateCount?: number;
  absentCount?: number;
  leaveCount?: number;
  employeeCount?: number;
  totalLateMinutes?: number;
  totalWorkMinutes?: number;
  totalOvertimeMinutes?: number;
};

export type DashboardDivisionSummaryTotalsDto = {
  totalRecords: number;
  presentCount: number;
  lateCount: number;
  absentCount: number;
  leaveCount: number;
  attendedCount: number;
  employeeCount: number;
  totalLateMinutes: number;
  totalWorkMinutes: number;
  totalOvertimeMinutes: number;
  attendanceRate: number;
  lateRate: number;
  absentRate: number;
  leaveRate?: number;
};

export type DashboardStatusFilter = "all" | "present" | "late" | "absent";

export type DashboardActiveFiltersDto = {
  period: string;
  divisionId: string | null;
  divisionName: string;
  status: DashboardStatusFilter;
};

export type DashboardFilterOptionsResponseDto = {
  divisions: HrDivisionOptionDto[];
  periods: { id: string; label: string }[];
  statuses: { id: DashboardStatusFilter; label: string }[];
};

export type DashboardDivisionSummaryResponseDto = {
  period: string;
  periodLabel: string;
  availablePeriods: { id: string; label: string }[];
  divisions: DashboardDivisionStatDto[];
  filteredDivisions: DashboardDivisionStatDto[];
  summary: DashboardDivisionSummaryTotalsDto;
  bestDivisionName: string | null;
  needsAttentionDivisionName: string | null;
  activeFilters?: DashboardActiveFiltersDto;
};

export type DashboardTrendPointDto = {
  month: string;
  monthShort: string;
  lateRate: number;
  absentRate: number;
  totalRecords?: number;
  lateCount?: number;
  absentCount?: number;
  totalLateMinutes?: number;
};

export type DashboardTrendResponseDto = {
  period: string;
  periodLabel: string;
  months: number;
  divisionId: string | null;
  scopeLabel: string;
  points: DashboardTrendPointDto[];
  summary: {
    averageLateRate: number;
    averageAbsentRate: number;
    lateDeltaMoM: number | null;
    absentDeltaMoM: number | null;
    peakLateMonth: string | null;
    peakAbsentMonth: string | null;
  };
};

export type DashboardMonthlyDailyPointDto = {
  attendanceDate: string;
  employeeCount: number;
  totalRecords: number;
  presentCount: number;
  lateCount: number;
  absentCount: number;
  leaveCount: number;
  attendanceRate: number;
  lateRate: number;
  absentRate: number;
};

export type DashboardMonthlyHistoryPointDto = {
  month: string;
  monthShort: string;
  monthLabel: string;
  totalRecords: number;
  presentCount: number;
  lateCount: number;
  absentCount: number;
  leaveCount: number;
  attendanceRate: number;
  lateRate: number;
  absentRate: number;
};

export type DashboardMonthlyRecapResponseDto = {
  period: string;
  periodLabel: string;
  availablePeriods: { id: string; label: string }[];
  divisionId: string | null;
  scopeLabel: string;
  summary: {
    divisionCount: number;
    employeeCount: number;
    totalRecords: number;
    onTimeRecords: number;
    lateRecords: number;
    absentRecords: number;
    leaveRecords: number;
    attendedRecords: number;
    attendanceRate: number;
    onTimeRate: number;
    lateRate: number;
    absentRate: number;
    leaveRate?: number;
    totalLateMinutes: number;
    totalWorkMinutes: number;
    totalOvertimeMinutes: number;
    attendanceDeltaMoM: number | null;
    lateDeltaMoM: number | null;
    absentDeltaMoM: number | null;
  };
  bestDivision: DashboardDivisionStatDto | null;
  needsAttentionDivision: DashboardDivisionStatDto | null;
  divisions: DashboardDivisionStatDto[];
  dailyBreakdown: DashboardMonthlyDailyPointDto[];
  monthlyHistory: DashboardMonthlyHistoryPointDto[];
};

export type DashboardPerformanceResponseDto = {
  period: string;
  periodLabel: string;
  availablePeriods: { id: string; label: string }[];
  divisions: DashboardDivisionStatDto[];
  filteredDivisions: DashboardDivisionStatDto[];
  kpi: {
    attendanceRate: number;
    lateRate: number;
    absentRate: number;
    leaveRate?: number;
  };
  trend: DashboardTrendPointDto[];
  bestDivisionName: string | null;
  activeFilters?: DashboardActiveFiltersDto;
};

// --- HR Export History -------------------------------------------------------

export type HrExportPreviewDto = {
  startDate: string;
  endDate: string;
  divisionId: string | null;
  divisionName: string;
  workdays: number;
  employeeCount: number;
  rowCount: number;
  columns: string[];
};

export type HrExportHistoryItemDto = {
  id: string;
  fileName: string;
  format: "csv" | "xlsx";
  formatLabel: "CSV" | "Excel";
  startDate: string;
  endDate: string;
  rangeLabel: string;
  divisionId: string | null;
  divisionLabel: string;
  rowCount: number;
  sizeBytes: number;
  sizeLabel: string;
  createdByName?: string | null;
  createdAt: string;
  createdLabel: string;
};

export type HrExportCreatedResponseDto = {
  item: HrExportHistoryItemDto;
  content: string;
  mimeType: string;
};

// --- Master Data (Karyawan, Divisi, Shift, Lokasi Kantor) --------------------

export type MasterDivisionDto = {
  id: string;
  code: string;
  name: string;
  description: string | null;
  isActive: boolean;
  employeeCount?: number;
};

export type MasterPositionDto = {
  id: string;
  divisionId: string | null;
  divisionName: string | null;
  code: string;
  name: string;
  description: string | null;
  isActive: boolean;
  employeeCount: number;
};

export type MasterShiftDto = {
  id: string;
  divisionId: string;
  divisionName: string;
  name: string;
  startTime: string;
  endTime: string;
  timeRangeLabel: string;
  workDays: string[];
  workDaysLabel: string;
  lateToleranceMinutes: number;
  latePolicyNote: string;
  isActive: boolean;
  employeeCount?: number;
};

export type MasterOfficeLocationDto = {
  id: string;
  code: string | null;
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  radiusMeters: number;
  maxGpsAccuracyMeters: number;
  timezone: string;
  isDefault: boolean;
  isActive: boolean;
  employeeCount: number;
};

export type MasterEmployeeDto = {
  id: string;
  userId: string;
  employeeCode: string;
  fullName: string;
  email: string;
  divisionId: string;
  divisionName: string;
  shiftId: string;
  shiftName: string;
  officeLocationId: string;
  officeLocationName: string;
  position: string;
  positionId?: string | null;
  managerId: string | null;
  managerName: string | null;
  joinDate: string;
  status: "active" | "inactive" | "on_leave";
  statusLabel: string;
  phone: string;
  baseSalary: number;
};

export type HrMasterOverviewResponseDto = {
  employees: MasterEmployeeDto[];
  divisions: MasterDivisionDto[];
  positions?: MasterPositionDto[];
  shifts: MasterShiftDto[];
  locations: MasterOfficeLocationDto[];
};

export type MasterEmployeeListResponseDto = {
  items: MasterEmployeeDto[];
  meta: PageMeta;
  summary: {
    total: number;
    active: number;
    inactive: number;
    onLeave: number;
  };
};

// --- Access Management & Audit Logs ------------------------------------------

export type AccessAccountDto = {
  id: string;
  name: string;
  email: string;
  role: string;
  roleLabel: string;
  active: boolean;
  permissions: {
    absensi: boolean;
    rekap: boolean;
    ekspor: boolean;
    dashboard: boolean;
    cuti: boolean;
    data: boolean;
    payroll: boolean;
  };
};

export type AuditLogDto = {
  id: string;
  userId: string | null;
  actorName: string;
  action: string;
  description: string;
  entityType: string;
  entityId: string | null;
  createdAt: string;
  timeLabel: string;
};

export type MyAccessResponseDto = {
  account: AccessAccountDto;
  sessionCreatedAt: string | null;
  sessionExpiresAt: string | null;
  canManageAccess: boolean;
  recentActivity: AuditLogDto[];
};

export type ActiveSessionResponseDto = MyAccessResponseDto & {
  sessionId: string;
  ipAddress: string | null;
  userAgent: string | null;
  activeSessionCount: number;
};

export type AccessOverviewResponseDto = {
  accounts: AccessAccountDto[];
  activity: AuditLogDto[];
};

export type AccessPermissionDto = {
  id: string;
  code: string;
  name: string;
  description: string;
};

export type AccessRoleSummaryDto = {
  id: string;
  code: string;
  name: string;
  description: string;
  isSystem: boolean;
  permissionCodes: string[];
  userCount: number;
};

export type AccessRolesResponseDto = {
  roles: AccessRoleSummaryDto[];
  permissions: AccessPermissionDto[];
};

export type AccessUsersListResponseDto = {
  items: AccessAccountDto[];
  meta: PageMeta;
};

export type AuditLogsListResponseDto = {
  items: AuditLogDto[];
  meta: PageMeta;
  summary: {
    total: number;
    securityAlerts: number;
  };
};

// --- Payroll & Payslips ------------------------------------------------------

export type PayrollStatus = "draft" | "final";

export type PayslipDto = {
  id: string;
  payrollRunId: string | null;
  employeeId: string;
  employeeCode: string;
  employeeName: string;
  divisionName: string;
  period: string;
  periodLabel: string;
  baseSalary: number;
  overtimeHours: number;
  overtimePay: number;
  lateMinutes: number;
  lateDeduction: number;
  absentDays: number;
  absenceDeduction: number;
  otherDeduction: number;
  netSalary: number;
  status: PayrollStatus;
  generatedAt: string | null;
};

export type PayrollPeriodResponseDto = {
  period: string;
  periodLabel: string;
  availablePeriods: { id: string; label: string }[];
  status: PayrollStatus;
  finalizedAt: string | null;
  totals: {
    baseSalary: number;
    overtimePay: number;
    deductions: number;
    netSalary: number;
    employeeCount: number;
  };
  rows: PayslipDto[];
};

export type PayrollDivisionSummaryDto = {
  divisionId: string;
  divisionName: string;
  employeeCount: number;
  baseSalary: number;
  overtimePay: number;
  deductions: number;
  netSalary: number;
  netSharePercent: number;
};

export type PayrollSummaryResponseDto = {
  period: string;
  periodLabel: string;
  status: PayrollStatus;
  finalizedAt: string | null;
  totals: {
    baseSalary: number;
    overtimePay: number;
    grossSalary: number;
    lateDeduction: number;
    absenceDeduction: number;
    otherDeduction: number;
    deductions: number;
    netSalary: number;
    averageNetSalary: number;
    employeeCount: number;
    employeesWithOvertime: number;
    employeesWithDeductions: number;
    employeesWithLate: number;
    employeesWithAbsence: number;
  };
  byDivision: PayrollDivisionSummaryDto[];
};

export type PayrollRunHistoryItemDto = {
  id: string;
  period: string;
  periodLabel: string;
  status: PayrollStatus;
  employeeCount: number;
  totalNetSalary: number;
  createdAt: string;
  finalizedAt: string | null;
};

export type PayrollRunHistoryResponseDto = {
  runs: PayrollRunHistoryItemDto[];
};

export type PayslipDetailDto = PayslipDto & {
  position: string;
  grossSalary: number;
  totalDeduction: number;
  takeHomePercent: number;
};

export type MyPayslipsResponseDto = {
  payslips: PayslipDto[];
  availableYears?: number[];
  summary?: {
    totalCount: number;
    cumulativeNetSalary: number;
    cumulativeDeductions: number;
    cumulativeOvertimePay: number;
    latestPeriod: string | null;
  };
};
