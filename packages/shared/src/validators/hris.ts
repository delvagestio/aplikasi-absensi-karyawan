import { z } from "zod";
import { MENU_KEYS, roles } from "../permissions";
import {
  calculateInclusiveDays,
  isValidCalendarIsoDate,
  isValidIanaTimeZone,
  isValidYearMonth,
  MAX_EXPORT_RANGE_DAYS,
} from "./attendance";

const calendarDateSchema = z
  .string()
  .trim()
  .refine(
    isValidCalendarIsoDate,
    "Format tanggal tidak valid. Gunakan YYYY-MM-DD.",
  );

const yearMonthSchema = z
  .string()
  .trim()
  .refine(isValidYearMonth, "Format periode tidak valid. Gunakan YYYY-MM.");

const hhmmTimeSchema = z
  .string()
  .trim()
  .regex(/^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/, "Format jam gunakan HH:MM.");

export const attendanceHistoryFilterSchema = z.enum([
  "all",
  "exact",
  "late",
  "leave",
  "absent",
]);

export const attendanceHistoryQuerySchema = z
  .object({
    month: yearMonthSchema.optional(),
    filter: attendanceHistoryFilterSchema.default("all"),
  })
  .strict();

export const createAttendanceCorrectionSchema = z
  .object({
    attendanceRecordId: z.uuid().nullable().optional(),
    attendanceDate: calendarDateSchema,
    reason: z
      .string()
      .trim()
      .min(3, "Tuliskan alasan koreksi supaya atasan bisa meninjaunya.")
      .max(500, "Alasan koreksi maksimal 500 karakter."),
  })
  .strict();

export const LEAVE_TYPES = [
  "Cuti tahunan",
  "Izin sakit",
  "Izin keperluan pribadi",
  "Cuti tanpa gaji",
] as const;

export const MAX_LEAVE_REQUEST_DAYS = 30;

const INTERNAL_LEAVE_ATTACHMENT_PATTERN =
  /^\/api\/leaves\/attachments\/[0-9a-f-]{36}\/leave-[0-9a-f-]{36}\.(?:pdf|jpg|png|webp)$/i;
const SAFE_HTTP_URL_PATTERN =
  /^https?:\/\/(?:localhost|(?:\d{1,3}\.){3}\d{1,3}|[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+)(?::\d{1,5})?(?:\/[^\s<>"{}|\\^`]*)?(?:\?[^\s<>"{}|\\^`]*)?(?:#[^\s<>"{}|\\^`]*)?$/;

export function isSafeLeaveAttachmentUrl(value: string): boolean {
  if (INTERNAL_LEAVE_ATTACHMENT_PATTERN.test(value)) return true;
  if (/\s/.test(value)) return false;
  return SAFE_HTTP_URL_PATTERN.test(value);
}

export const leaveTypeSchema = z.enum(LEAVE_TYPES);

export const createLeaveRequestSchema = z
  .object({
    leaveType: leaveTypeSchema,
    startDate: calendarDateSchema,
    endDate: calendarDateSchema,
    reason: z
      .string()
      .trim()
      .min(3, "Tuliskan alasan pengajuan.")
      .max(500, "Alasan maksimal 500 karakter."),
    attachmentUrl: z
      .string()
      .trim()
      .max(500, "Tautan lampiran maksimal 500 karakter.")
      .refine(
        (val) => val.length === 0 || isSafeLeaveAttachmentUrl(val),
        "Lampiran harus berupa URL http(s) yang valid atau tautan unggahan resmi.",
      )
      .transform((val) => (val.length === 0 ? null : val))
      .nullable()
      .optional(),
  })
  .strict()
  .superRefine((val, ctx) => {
    if (val.endDate < val.startDate) {
      ctx.addIssue({
        code: "custom",
        path: ["endDate"],
        message: "Tanggal selesai tidak boleh sebelum tanggal mulai.",
      });
      return;
    }
    const days = calculateInclusiveDays(val.startDate, val.endDate);
    if (days !== null && days > MAX_LEAVE_REQUEST_DAYS) {
      ctx.addIssue({
        code: "custom",
        path: ["endDate"],
        message: `Durasi pengajuan maksimal ${MAX_LEAVE_REQUEST_DAYS} hari.`,
      });
    }
  });

export const uploadLeaveAttachmentSchema = z
  .object({
    dataUrl: z
      .string()
      .trim()
      .min(32, "Berkas lampiran tidak valid.")
      .max(7 * 1024 * 1024, "Ukuran lampiran maksimal 5 MB."),
  })
  .strict();

export const leaveAttachmentParamsSchema = z
  .object({
    employeeId: z.uuid(),
    filename: z
      .string()
      .trim()
      .regex(
        /^leave-[0-9a-f-]{36}\.(?:pdf|jpg|png|webp)$/i,
        "Nama berkas lampiran tidak valid.",
      ),
  })
  .strict();

export const leaveRequestIdSchema = z.uuid();

export const leaveStatusFilterSchema = z.enum([
  "all",
  "pending",
  "approved",
  "rejected",
  "cancelled",
]);

export const myLeaveBalanceQuerySchema = z
  .object({
    year: z.coerce.number().int().min(2000).max(2100).optional(),
  })
  .strict();

export const myLeavesQuerySchema = z
  .object({
    status: leaveStatusFilterSchema.optional(),
    leaveType: leaveTypeSchema.optional(),
    year: z.coerce.number().int().min(2000).max(2100).optional(),
  })
  .strict();

export const listTeamLeavesQuerySchema = z
  .object({
    status: leaveStatusFilterSchema.optional(),
    leaveType: leaveTypeSchema.optional(),
    divisionId: z.uuid().optional(),
    period: yearMonthSchema.optional(),
    search: z.string().trim().max(100).optional(),
    limit: z.coerce.number().int().min(1).max(200).default(100),
    offset: z.coerce.number().int().min(0).default(0),
  })
  .strict();

export const hrLeaveRecapQuerySchema = z
  .object({
    period: yearMonthSchema.optional(),
    divisionId: z.uuid().optional(),
    leaveType: leaveTypeSchema.optional(),
    status: leaveStatusFilterSchema.optional(),
    search: z.string().trim().max(100).optional(),
  })
  .strict();

export const rejectLeaveRequestSchema = z
  .object({
    rejectionReason: z
      .string()
      .trim()
      .min(3, "Tuliskan alasan penolakan supaya karyawan tahu sebabnya.")
      .max(500, "Alasan penolakan maksimal 500 karakter."),
  })
  .strict();

export const dashboardStatusFilterSchema = z.enum([
  "all",
  "present",
  "late",
  "absent",
]);

export const dashboardPerformanceQuerySchema = z
  .object({
    period: yearMonthSchema.optional(),
    divisionId: z.uuid().optional(),
    status: dashboardStatusFilterSchema.optional(),
  })
  .strict();

export const DASHBOARD_TREND_MIN_MONTHS = 3;
export const DASHBOARD_TREND_MAX_MONTHS = 12;

export const dashboardTrendQuerySchema = z
  .object({
    period: yearMonthSchema.optional(),
    divisionId: z.uuid().optional(),
    months: z.coerce
      .number()
      .int("Jumlah bulan harus bilangan bulat.")
      .min(
        DASHBOARD_TREND_MIN_MONTHS,
        `Tren minimal ${DASHBOARD_TREND_MIN_MONTHS} bulan.`,
      )
      .max(
        DASHBOARD_TREND_MAX_MONTHS,
        `Tren maksimal ${DASHBOARD_TREND_MAX_MONTHS} bulan.`,
      )
      .default(6),
  })
  .strict();

export const hrExportPreviewQuerySchema = z
  .object({
    startDate: calendarDateSchema,
    endDate: calendarDateSchema,
    divisionId: z.uuid().optional(),
  })
  .strict()
  .superRefine((val, ctx) => {
    if (val.endDate < val.startDate) {
      ctx.addIssue({
        code: "custom",
        path: ["endDate"],
        message: "Tanggal selesai tidak boleh sebelum tanggal mulai.",
      });
    } else {
      const days = calculateInclusiveDays(val.startDate, val.endDate);
      if (days !== null && days > MAX_EXPORT_RANGE_DAYS) {
        ctx.addIssue({
          code: "custom",
          path: ["endDate"],
          message: `Rentang ekspor maksimal ${MAX_EXPORT_RANGE_DAYS} hari.`,
        });
      }
    }
  });

export const createHrExportSchema = z
  .object({
    startDate: calendarDateSchema,
    endDate: calendarDateSchema,
    divisionId: z.uuid().nullable().optional(),
    format: z.enum(["csv", "xlsx"]).default("csv"),
  })
  .strict()
  .superRefine((val, ctx) => {
    if (val.endDate < val.startDate) {
      ctx.addIssue({
        code: "custom",
        path: ["endDate"],
        message: "Tanggal selesai tidak boleh sebelum tanggal mulai.",
      });
    } else {
      const days = calculateInclusiveDays(val.startDate, val.endDate);
      if (days !== null && days > MAX_EXPORT_RANGE_DAYS) {
        ctx.addIssue({
          code: "custom",
          path: ["endDate"],
          message: `Rentang ekspor maksimal ${MAX_EXPORT_RANGE_DAYS} hari.`,
        });
      }
    }
  });

export const hrExportHistoryQuerySchema = z
  .object({
    format: z.enum(["all", "csv", "xlsx"]).optional(),
    divisionId: z.uuid().optional(),
    search: z.string().trim().max(100).optional(),
  })
  .strict();

export type HrExportHistoryQueryInput = z.infer<
  typeof hrExportHistoryQuerySchema
>;

export const hrExportIdSchema = z.uuid();

export const masterEntityIdSchema = z.uuid();

export const listMasterQuerySchema = z
  .object({
    search: z.string().trim().max(100).optional(),
    divisionId: z.uuid().optional(),
    activeOnly: z
      .union([z.boolean(), z.enum(["true", "false", "1", "0"])])
      .transform((v) => v === true || v === "true" || v === "1")
      .optional(),
  })
  .strict();

export const listMasterEmployeesQuerySchema = z
  .object({
    search: z.string().trim().max(100).optional(),
    divisionId: z.uuid().optional(),
    shiftId: z.uuid().optional(),
    officeLocationId: z.uuid().optional(),
    positionId: z.uuid().optional(),
    managerId: z.uuid().optional(),
    status: z.enum(["all", "active", "inactive", "on_leave"]).default("all"),
    limit: z.coerce.number().int().min(1).max(200).default(50),
    offset: z.coerce.number().int().min(0).default(0),
  })
  .strict();

export const createMasterEmployeeSchema = z
  .object({
    userId: z.string().trim().min(1).max(128).optional(),
    email: z
      .string()
      .trim()
      .email("Format email karyawan tidak valid.")
      .optional(),
    employeeCode: z
      .string()
      .trim()
      .min(2)
      .max(40)
      .regex(/^[A-Za-z0-9_-]+$/, "Kode karyawan hanya huruf, angka, _ atau -.")
      .optional(),
    fullName: z.string().trim().min(2).max(160),
    divisionId: z.uuid(),
    shiftId: z.uuid(),
    officeLocationId: z.uuid(),
    position: z.string().trim().min(1).max(120),
    positionId: z.uuid().nullable().optional(),
    managerId: z.uuid().nullable().optional(),
    joinDate: calendarDateSchema.optional(),
    status: z.enum(["active", "inactive", "on_leave"]).default("active"),
    phone: z.string().trim().max(32).default(""),
    baseSalary: z.number().min(0).max(500_000_000).default(6_500_000),
  })
  .strict()
  .refine((val) => Boolean(val.userId || val.email), {
    message: "Sertakan userId atau email kantor karyawan.",
    path: ["email"],
  });

export const deactivateEmployeeSchema = z
  .object({
    reason: z.string().trim().min(3).max(300).optional(),
  })
  .strict();

export const updateMasterEmployeeSchema = z
  .object({
    fullName: z.string().trim().min(2).max(160).optional(),
    employeeCode: z
      .string()
      .trim()
      .min(2)
      .max(40)
      .regex(/^[A-Za-z0-9_-]+$/, "Kode karyawan hanya huruf, angka, _ atau -.")
      .optional(),
    position: z.string().trim().min(1).max(120).optional(),
    positionId: z.uuid().nullable().optional(),
    shiftId: z.uuid().optional(),
    divisionId: z.uuid().optional(),
    officeLocationId: z.uuid().optional(),
    managerId: z.uuid().nullable().optional(),
    joinDate: calendarDateSchema.optional(),
    status: z.enum(["active", "inactive", "on_leave"]).optional(),
    phone: z.string().trim().max(32).optional(),
    baseSalary: z.number().min(0).max(500_000_000).optional(),
  })
  .strict()
  .refine((val) => Object.values(val).some((item) => item !== undefined), {
    message: "Minimal satu data karyawan harus diubah.",
  });

export const createDivisionSchema = z
  .object({
    name: z.string().trim().min(2).max(120),
    code: z
      .string()
      .trim()
      .min(2)
      .max(32)
      .regex(/^[A-Za-z0-9_-]+$/, "Kode divisi hanya huruf, angka, _ atau -."),
    description: z.string().trim().max(400).nullable().optional(),
  })
  .strict();

export const updateDivisionSchema = z
  .object({
    name: z.string().trim().min(2).max(120).optional(),
    code: z
      .string()
      .trim()
      .min(2)
      .max(32)
      .regex(/^[A-Za-z0-9_-]+$/, "Kode divisi hanya huruf, angka, _ atau -.")
      .optional(),
    description: z.string().trim().max(400).nullable().optional(),
    isActive: z.boolean().optional(),
  })
  .strict()
  .refine((val) => Object.values(val).some((item) => item !== undefined), {
    message: "Minimal satu data divisi harus diubah.",
  });

export const createPositionSchema = z
  .object({
    name: z.string().trim().min(2).max(120),
    code: z
      .string()
      .trim()
      .min(2)
      .max(32)
      .regex(/^[A-Za-z0-9_-]+$/, "Kode posisi hanya huruf, angka, _ atau -."),
    divisionId: z.uuid().nullable().optional(),
    description: z.string().trim().max(400).nullable().optional(),
  })
  .strict();

export const updatePositionSchema = z
  .object({
    name: z.string().trim().min(2).max(120).optional(),
    code: z
      .string()
      .trim()
      .min(2)
      .max(32)
      .regex(/^[A-Za-z0-9_-]+$/, "Kode posisi hanya huruf, angka, _ atau -.")
      .optional(),
    divisionId: z.uuid().nullable().optional(),
    description: z.string().trim().max(400).nullable().optional(),
    isActive: z.boolean().optional(),
  })
  .strict()
  .refine((val) => Object.values(val).some((item) => item !== undefined), {
    message: "Minimal satu data posisi harus diubah.",
  });

export const createShiftSchema = z
  .object({
    divisionId: z.uuid(),
    name: z.string().trim().min(2).max(120),
    startTime: hhmmTimeSchema,
    endTime: hhmmTimeSchema,
    workDays: z
      .array(z.enum(["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"]))
      .min(1)
      .max(7)
      .transform((days) => Array.from(new Set(days))),
    lateToleranceMinutes: z.number().int().min(0).max(180),
    latePolicyNote: z.string().trim().max(160).optional(),
  })
  .strict()
  .superRefine((val, ctx) => {
    if (val.startTime.slice(0, 5) === val.endTime.slice(0, 5)) {
      ctx.addIssue({
        code: "custom",
        path: ["endTime"],
        message: "Jam selesai shift tidak boleh sama dengan jam mulai.",
      });
    }
  });

export const updateShiftSchema = z
  .object({
    divisionId: z.uuid().optional(),
    name: z.string().trim().min(2).max(120).optional(),
    startTime: hhmmTimeSchema.optional(),
    endTime: hhmmTimeSchema.optional(),
    workDays: z
      .array(z.enum(["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"]))
      .min(1)
      .max(7)
      .transform((days) => Array.from(new Set(days)))
      .optional(),
    lateToleranceMinutes: z.number().int().min(0).max(180).optional(),
    latePolicyNote: z.string().trim().max(160).optional(),
    isActive: z.boolean().optional(),
  })
  .strict()
  .refine((val) => Object.values(val).some((item) => item !== undefined), {
    message: "Minimal satu pengaturan shift harus diubah.",
  })
  .superRefine((val, ctx) => {
    if (
      val.startTime &&
      val.endTime &&
      val.startTime.slice(0, 5) === val.endTime.slice(0, 5)
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["endTime"],
        message: "Jam selesai shift tidak boleh sama dengan jam mulai.",
      });
    }
  });

export const createOfficeLocationSchema = z
  .object({
    code: z
      .string()
      .trim()
      .min(2)
      .max(32)
      .regex(/^[A-Za-z0-9_-]+$/, "Kode lokasi hanya huruf, angka, _ atau -.")
      .nullable()
      .optional(),
    name: z.string().trim().min(2).max(160),
    address: z.string().trim().min(3).max(500),
    latitude: z.number().finite().min(-90).max(90),
    longitude: z.number().finite().min(-180).max(180),
    radiusMeters: z.number().int().min(10).max(10_000),
    maxGpsAccuracyMeters: z.number().int().min(1).max(10_000).default(150),
    timezone: z
      .string()
      .trim()
      .min(1)
      .max(64)
      .refine(isValidIanaTimeZone, "Timezone IANA tidak valid.")
      .default("Asia/Jakarta"),
    isDefault: z.boolean().optional(),
  })
  .strict();

export const updateOfficeLocationSchema = z
  .object({
    code: z
      .string()
      .trim()
      .min(2)
      .max(32)
      .regex(/^[A-Za-z0-9_-]+$/, "Kode lokasi hanya huruf, angka, _ atau -.")
      .nullable()
      .optional(),
    name: z.string().trim().min(2).max(160).optional(),
    address: z.string().trim().min(3).max(500).optional(),
    latitude: z.number().finite().min(-90).max(90).optional(),
    longitude: z.number().finite().min(-180).max(180).optional(),
    radiusMeters: z.number().int().min(10).max(10_000).optional(),
    maxGpsAccuracyMeters: z.number().int().min(1).max(10_000).optional(),
    timezone: z
      .string()
      .trim()
      .min(1)
      .max(64)
      .refine(isValidIanaTimeZone, "Timezone IANA tidak valid.")
      .optional(),
    isDefault: z.boolean().optional(),
    isActive: z.boolean().optional(),
  })
  .strict()
  .refine((val) => Object.values(val).some((item) => item !== undefined), {
    message: "Minimal satu pengaturan lokasi kantor harus diubah.",
  });

const roleNames = Object.keys(roles) as [
  keyof typeof roles,
  ...(keyof typeof roles)[],
];

const menuPermissionsPartialShape = Object.fromEntries(
  MENU_KEYS.map((key) => [key, z.boolean().optional()]),
) as Record<(typeof MENU_KEYS)[number], z.ZodOptional<z.ZodBoolean>>;

export const accessUserIdSchema = z.string().trim().min(1).max(128);

export const accessRoleCodeSchema = z.enum(roleNames);

export const listAccessUsersQuerySchema = z
  .object({
    search: z.string().trim().max(100).optional(),
    role: z.enum(roleNames).optional(),
    status: z.enum(["all", "active", "inactive"]).default("all"),
    limit: z.coerce.number().int().min(1).max(200).default(50),
    offset: z.coerce.number().int().min(0).default(0),
  })
  .strict();

export const createAccessUserSchema = z
  .object({
    name: z.string().trim().min(2, "Nama minimal 2 karakter.").max(120),
    email: z
      .string()
      .trim()
      .toLowerCase()
      .email("Format email belum benar.")
      .max(254),
    password: z
      .string()
      .min(8, "Kata sandi minimal 8 karakter.")
      .max(128, "Kata sandi maksimal 128 karakter."),
    role: z.enum(roleNames).default("user"),
    active: z.boolean().default(true),
  })
  .strict();

export const updateRolePermissionsSchema = z
  .object({
    permissionCodes: z
      .array(z.string().trim().min(2).max(64))
      .min(1, "Minimal satu izin harus dipilih.")
      .max(50)
      .transform((codes) => Array.from(new Set(codes))),
  })
  .strict();

export const listAuditLogsQuerySchema = z
  .object({
    search: z.string().trim().max(100).optional(),
    category: z
      .enum(["all", "auth", "access", "attendance", "export", "security"])
      .default("all"),
    action: z.string().trim().max(64).optional(),
    entityType: z.string().trim().max(64).optional(),
    userId: z.string().trim().max(128).optional(),
    startDate: calendarDateSchema.optional(),
    endDate: calendarDateSchema.optional(),
    limit: z.coerce.number().int().min(1).max(200).default(50),
    offset: z.coerce.number().int().min(0).default(0),
  })
  .strict()
  .superRefine((val, ctx) => {
    if (val.startDate && val.endDate && val.endDate < val.startDate) {
      ctx.addIssue({
        code: "custom",
        path: ["endDate"],
        message: "Tanggal selesai tidak boleh sebelum tanggal mulai.",
      });
    }
  });

export const loginCredentialsSchema = z
  .object({
    email: z
      .string()
      .trim()
      .toLowerCase()
      .email("Format email belum benar.")
      .max(254),
    password: z
      .string()
      .min(8, "Kata sandi minimal 8 karakter.")
      .max(128, "Kata sandi maksimal 128 karakter."),
    rememberMe: z.boolean().default(true),
  })
  .strict();

export const updateUserAccessSchema = z
  .object({
    role: z.enum(roleNames).optional(),
    active: z.boolean().optional(),
    permissions: z.object(menuPermissionsPartialShape).strict().optional(),
  })
  .strict()
  .refine(
    (val) =>
      val.role !== undefined ||
      val.active !== undefined ||
      (val.permissions !== undefined &&
        Object.values(val.permissions).some((v) => v !== undefined)),
    {
      message: "Minimal satu pengaturan akses harus diubah.",
    },
  );

export const payrollConditionFilterSchema = z.enum([
  "all",
  "overtime",
  "deductions",
  "late",
  "absent",
]);

export const payrollSortBySchema = z.enum([
  "name",
  "net_desc",
  "net_asc",
  "deduction_desc",
  "overtime_desc",
]);

export const payrollPeriodQuerySchema = z
  .object({
    period: yearMonthSchema.optional(),
    divisionId: z.uuid().optional(),
    search: z.string().trim().max(100).optional(),
    condition: payrollConditionFilterSchema.optional(),
    sortBy: payrollSortBySchema.optional(),
  })
  .strict();

export const payrollDraftAdjustmentSchema = z
  .object({
    employeeId: z.uuid(),
    otherDeduction: z
      .number()
      .finite()
      .min(0, "Potongan lain tidak boleh negatif.")
      .max(500_000_000, "Potongan lain terlalu besar."),
  })
  .strict();

export const generatePayrollDraftSchema = z
  .object({
    period: yearMonthSchema,
    adjustments: z.array(payrollDraftAdjustmentSchema).max(500).optional(),
  })
  .strict();

export const updateDraftPayslipSchema = z
  .object({
    otherDeduction: z
      .number()
      .finite()
      .min(0, "Potongan lain tidak boleh negatif.")
      .max(500_000_000, "Potongan lain terlalu besar."),
  })
  .strict();

export const finalizePayrollSchema = z
  .object({
    period: yearMonthSchema,
    adjustments: z.array(payrollDraftAdjustmentSchema).max(500).optional(),
  })
  .strict();

export const myPayslipsQuerySchema = z
  .object({
    year: z.coerce.number().int().min(2000).max(2100).optional(),
    period: yearMonthSchema.optional(),
    search: z.string().trim().max(100).optional(),
  })
  .strict();

export const payslipIdSchema = z.uuid();

export const payslipDownloadFormatSchema = z.enum(["pdf", "txt", "html"]);

export const payslipDownloadQuerySchema = z
  .object({
    format: payslipDownloadFormatSchema.optional(),
  })
  .strict();

export type AttendanceHistoryFilter = z.infer<
  typeof attendanceHistoryFilterSchema
>;
export type AttendanceHistoryQueryInput = z.infer<
  typeof attendanceHistoryQuerySchema
>;
export type CreateAttendanceCorrectionInput = z.infer<
  typeof createAttendanceCorrectionSchema
>;
export type LeaveType = z.infer<typeof leaveTypeSchema>;
export type CreateLeaveRequestInput = z.infer<typeof createLeaveRequestSchema>;
export type UploadLeaveAttachmentInput = z.infer<
  typeof uploadLeaveAttachmentSchema
>;
export type LeaveAttachmentParamsInput = z.infer<
  typeof leaveAttachmentParamsSchema
>;
export type LeaveStatusFilterInput = z.infer<typeof leaveStatusFilterSchema>;
export type MyLeaveBalanceQueryInput = z.infer<
  typeof myLeaveBalanceQuerySchema
>;
export type MyLeavesQueryInput = z.infer<typeof myLeavesQuerySchema>;
export type ListTeamLeavesQueryInput = z.infer<
  typeof listTeamLeavesQuerySchema
>;
export type HrLeaveRecapQueryInput = z.infer<typeof hrLeaveRecapQuerySchema>;
export type RejectLeaveRequestInput = z.infer<typeof rejectLeaveRequestSchema>;
export type DashboardStatusFilterInput = z.infer<
  typeof dashboardStatusFilterSchema
>;
export type DashboardPerformanceQueryInput = z.infer<
  typeof dashboardPerformanceQuerySchema
>;
export type DashboardTrendQueryInput = z.infer<
  typeof dashboardTrendQuerySchema
>;
export type HrExportPreviewQueryInput = z.infer<
  typeof hrExportPreviewQuerySchema
>;
export type CreateHrExportInput = z.infer<typeof createHrExportSchema>;
export type ListMasterQueryInput = z.infer<typeof listMasterQuerySchema>;
export type ListMasterEmployeesQueryInput = z.infer<
  typeof listMasterEmployeesQuerySchema
>;
export type CreateMasterEmployeeInput = z.infer<
  typeof createMasterEmployeeSchema
>;
export type DeactivateEmployeeInput = z.infer<typeof deactivateEmployeeSchema>;
export type UpdateMasterEmployeeInput = z.infer<
  typeof updateMasterEmployeeSchema
>;
export type CreateDivisionInput = z.infer<typeof createDivisionSchema>;
export type UpdateDivisionInput = z.infer<typeof updateDivisionSchema>;
export type CreatePositionInput = z.infer<typeof createPositionSchema>;
export type UpdatePositionInput = z.infer<typeof updatePositionSchema>;
export type CreateShiftInput = z.infer<typeof createShiftSchema>;
export type UpdateShiftInput = z.infer<typeof updateShiftSchema>;
export type CreateOfficeLocationInput = z.infer<
  typeof createOfficeLocationSchema
>;
export type UpdateOfficeLocationInput = z.infer<
  typeof updateOfficeLocationSchema
>;
export type ListAccessUsersQueryInput = z.infer<
  typeof listAccessUsersQuerySchema
>;
export type CreateAccessUserInput = z.infer<typeof createAccessUserSchema>;
export type UpdateRolePermissionsInput = z.infer<
  typeof updateRolePermissionsSchema
>;
export type ListAuditLogsQueryInput = z.infer<typeof listAuditLogsQuerySchema>;
export type LoginCredentialsInput = z.infer<typeof loginCredentialsSchema>;
export type UpdateUserAccessInput = z.infer<typeof updateUserAccessSchema>;
export type PayrollPeriodQueryInput = z.infer<typeof payrollPeriodQuerySchema>;
export type PayrollDraftAdjustmentInput = z.infer<
  typeof payrollDraftAdjustmentSchema
>;
export type GeneratePayrollDraftInput = z.infer<
  typeof generatePayrollDraftSchema
>;
export type UpdateDraftPayslipInput = z.infer<typeof updateDraftPayslipSchema>;
export type MyPayslipsQueryInput = z.infer<typeof myPayslipsQuerySchema>;
export type PayslipDownloadFormatInput = z.infer<
  typeof payslipDownloadFormatSchema
>;
export type PayslipDownloadQueryInput = z.infer<
  typeof payslipDownloadQuerySchema
>;
export type FinalizePayrollInput = z.infer<typeof finalizePayrollSchema>;
