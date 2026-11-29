import { z } from "zod";

const INTERNAL_SELFIE_PATH_PATTERN =
  /^\/api\/attendance\/selfies\/[0-9a-f-]{36}\/\d{4}-\d{2}-\d{2}\/(?:clock_in|clock_out)-[0-9a-f-]{36}\.(?:jpg|png|webp)$/i;
const SELFIE_DATA_URL_PATTERN =
  /^data:image\/(?:jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=\s]+$/i;
const SAFE_HTTP_PHOTO_URL_PATTERN =
  /^https?:\/\/(?:localhost|(?:\d{1,3}\.){3}\d{1,3}|[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+)(?::\d{1,5})?(?:\/[^\s<>"{}|\\^`]*)?(?:\?[^\s<>"{}|\\^`]*)?(?:#[^\s<>"{}|\\^`]*)?$/;

export function isSafeAttendancePhotoUrl(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return false;
  if (INTERNAL_SELFIE_PATH_PATTERN.test(trimmed)) return true;
  if (SELFIE_DATA_URL_PATTERN.test(trimmed)) return true;
  if (/\s/.test(trimmed)) return false;
  return SAFE_HTTP_PHOTO_URL_PATTERN.test(trimmed);
}

const attendanceEvidenceFields = {
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  accuracyMeters: z.number().min(0).max(10_000).nullable().optional(),
  photoUrl: z
    .string()
    .trim()
    .min(1)
    .max(90_000)
    .refine(isSafeAttendancePhotoUrl, "URL foto selfie tidak valid."),
  notes: z.string().trim().max(500).nullable().optional(),
  source: z.enum(["mobile", "web"]).default("mobile"),
};

export const clockInSchema = z.object(attendanceEvidenceFields).strict();

export const clockOutSchema = z.object(attendanceEvidenceFields).strict();

export const selfieStageSchema = z
  .enum(["clock_in", "clock_out"])
  .default("clock_in");

export const uploadSelfieQuerySchema = z
  .object({
    stage: selfieStageSchema,
  })
  .strict();

export const uploadSelfieBodySchema = z
  .object({
    dataUrl: z.string().trim().min(1).max(7_000_000),
    stage: selfieStageSchema,
  })
  .strict();

export const selfieParamsSchema = z
  .object({
    employeeId: z.uuid(),
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    filename: z
      .string()
      .regex(
        /^(clock_in|clock_out)-[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpg|png|webp)$/i,
      ),
  })
  .strict();

export const todayAttendanceQuerySchema = z
  .object({
    date: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/)
      .optional(),
  })
  .strict();

export const MAX_EXPORT_RANGE_DAYS = 366;

export function isValidCalendarIsoDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  const utc = new Date(Date.UTC(year, month - 1, day));
  return (
    utc.getUTCFullYear() === year &&
    utc.getUTCMonth() === month - 1 &&
    utc.getUTCDate() === day
  );
}

export function isValidYearMonth(value: string): boolean {
  const match = /^(\d{4})-(0[1-9]|1[0-2])$/.exec(value);
  if (!match) return false;
  const year = Number(match[1]);
  return year >= 2000 && year <= 2100;
}

export function calculateInclusiveDays(
  startDate: string,
  endDate: string,
): number | null {
  if (!isValidCalendarIsoDate(startDate) || !isValidCalendarIsoDate(endDate)) {
    return null;
  }
  if (startDate > endDate) {
    return null;
  }
  const [sy, sm, sd] = startDate.split("-").map(Number);
  const [ey, em, ed] = endDate.split("-").map(Number);
  const startUtc = Date.UTC(sy, sm - 1, sd);
  const endUtc = Date.UTC(ey, em - 1, ed);
  return Math.round((endUtc - startUtc) / 86_400_000) + 1;
}

export const attendanceRecordIdSchema = z.uuid();

export const recapWorkStateSchema = z.enum(["still_working", "clocked_out"]);

export const listHrAttendanceSchema = z
  .object({
    date: z
      .string()
      .refine(
        isValidCalendarIsoDate,
        "Format tanggal tidak valid. Gunakan YYYY-MM-DD.",
      )
      .optional(),
    startDate: z
      .string()
      .refine(
        isValidCalendarIsoDate,
        "Format tanggal tidak valid. Gunakan YYYY-MM-DD.",
      )
      .optional(),
    endDate: z
      .string()
      .refine(
        isValidCalendarIsoDate,
        "Format tanggal tidak valid. Gunakan YYYY-MM-DD.",
      )
      .optional(),
    divisionId: z.uuid().optional(),
    employeeId: z.uuid().optional(),
    status: z.enum(["present", "late", "absent", "leave"]).optional(),
    workState: recapWorkStateSchema.optional(),
    search: z.string().trim().min(1).max(120).optional(),
    limit: z.coerce.number().int().min(1).max(100).default(20),
    offset: z.coerce.number().int().min(0).max(1_000_000).default(0),
  })
  .strict()
  .refine(
    (value) =>
      !value.startDate || !value.endDate || value.startDate <= value.endDate,
    {
      message: "startDate must not be after endDate.",
      path: ["startDate"],
    },
  );

export const listHrAttendanceQuerySchema = listHrAttendanceSchema;

export const monthlyHrAttendanceQuerySchema = z
  .object({
    month: z
      .string()
      .trim()
      .refine(
        isValidYearMonth,
        "Format bulan tidak valid. Gunakan YYYY-MM (contoh: 2026-11).",
      ),
    divisionId: z.uuid().optional(),
    employeeId: z.uuid().optional(),
    status: z.enum(["present", "late", "absent", "leave"]).optional(),
    workState: recapWorkStateSchema.optional(),
    search: z.string().trim().min(1).max(120).optional(),
  })
  .strict();

export const hrAttendanceSummaryQuerySchema = z
  .object({
    date: z
      .string()
      .refine(
        isValidCalendarIsoDate,
        "Format tanggal tidak valid. Gunakan YYYY-MM-DD.",
      )
      .optional(),
    startDate: z
      .string()
      .refine(
        isValidCalendarIsoDate,
        "Format tanggal tidak valid. Gunakan YYYY-MM-DD.",
      )
      .optional(),
    endDate: z
      .string()
      .refine(
        isValidCalendarIsoDate,
        "Format tanggal tidak valid. Gunakan YYYY-MM-DD.",
      )
      .optional(),
    month: z
      .string()
      .trim()
      .refine(
        isValidYearMonth,
        "Format bulan tidak valid. Gunakan YYYY-MM (contoh: 2026-11).",
      )
      .optional(),
    divisionId: z.uuid().optional(),
    employeeId: z.uuid().optional(),
    status: z.enum(["present", "late", "absent", "leave"]).optional(),
    workState: recapWorkStateSchema.optional(),
    search: z.string().trim().min(1).max(120).optional(),
  })
  .strict()
  .superRefine((value, ctx) => {
    if (value.startDate && value.endDate && value.startDate > value.endDate) {
      ctx.addIssue({
        code: "custom",
        message: "startDate must not be after endDate.",
        path: ["startDate"],
      });
    }
    if (value.month && (value.date || value.startDate || value.endDate)) {
      ctx.addIssue({
        code: "custom",
        message:
          "Filter month tidak dapat digabung dengan date, startDate, atau endDate.",
        path: ["month"],
      });
    }
  });

export const hrDivisionSummaryQuerySchema = z
  .object({
    startDate: z
      .string()
      .trim()
      .refine(
        isValidCalendarIsoDate,
        "Format tanggal tidak valid. Gunakan YYYY-MM-DD.",
      )
      .optional(),
    endDate: z
      .string()
      .trim()
      .refine(
        isValidCalendarIsoDate,
        "Format tanggal tidak valid. Gunakan YYYY-MM-DD.",
      )
      .optional(),
    divisionId: z.uuid("ID divisi tidak valid.").optional(),
    status: z.enum(["present", "late", "absent", "leave"]).optional(),
  })
  .strict()
  .superRefine((value, ctx) => {
    const hasStart = value.startDate !== undefined;
    const hasEnd = value.endDate !== undefined;
    if (hasStart !== hasEnd) {
      ctx.addIssue({
        code: "custom",
        message: "startDate dan endDate harus diisi bersama.",
        path: [hasStart ? "endDate" : "startDate"],
      });
      return;
    }
    if (value.startDate && value.endDate) {
      if (value.startDate > value.endDate) {
        ctx.addIssue({
          code: "custom",
          message: "Tanggal mulai tidak boleh melebihi tanggal akhir.",
          path: ["startDate"],
        });
        return;
      }
      const span = calculateInclusiveDays(value.startDate, value.endDate);
      if (span !== null && span > MAX_EXPORT_RANGE_DAYS) {
        ctx.addIssue({
          code: "custom",
          message: `Rentang tanggal maksimal ${MAX_EXPORT_RANGE_DAYS} hari.`,
          path: ["endDate"],
        });
      }
    }
  });

export function isValidIanaTimeZone(timeZone: string): boolean {
  if (
    !timeZone ||
    timeZone.trim() !== timeZone ||
    timeZone.includes(":") ||
    /^[+-]\d/.test(timeZone) ||
    !/^[A-Za-z_]+(?:\/[A-Za-z0-9_+-]+)*$/.test(timeZone)
  ) {
    return false;
  }
  try {
    return Boolean(
      new Intl.DateTimeFormat("en-US", { timeZone }).resolvedOptions().timeZone,
    );
  } catch {
    return false;
  }
}

const optionalQueryNumber = (schema: z.ZodNumber) =>
  z.preprocess((value) => {
    if (value === undefined) return undefined;
    if (typeof value === "string") {
      const trimmed = value.trim();
      if (trimmed === "") return Number.NaN;
      return Number(trimmed);
    }
    return value;
  }, schema.optional());

export const officeLocationIdSchema = z.uuid();

export const officeSettingsQuerySchema = z
  .object({
    latitude: optionalQueryNumber(z.number().finite().min(-90).max(90)),
    longitude: optionalQueryNumber(z.number().finite().min(-180).max(180)),
    accuracyMeters: optionalQueryNumber(z.number().finite().min(0).max(10_000)),
  })
  .strict()
  .superRefine((value, ctx) => {
    const hasLat = value.latitude !== undefined;
    const hasLng = value.longitude !== undefined;
    if (hasLat !== hasLng) {
      ctx.addIssue({
        code: "custom",
        message: "latitude dan longitude harus diisi bersama.",
        path: [hasLat ? "longitude" : "latitude"],
      });
    }
    if (value.accuracyMeters !== undefined && (!hasLat || !hasLng)) {
      ctx.addIssue({
        code: "custom",
        message:
          "accuracyMeters membutuhkan latitude dan longitude untuk pratinjau radius.",
        path: ["accuracyMeters"],
      });
    }
  });

export const updateOfficeSettingsSchema = z
  .object({
    name: z.string().trim().min(1).max(160).optional(),
    address: z.string().trim().max(500).optional(),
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
  .refine((value) => Object.values(value).some((v) => v !== undefined), {
    message: "Minimal satu pengaturan kantor harus diubah.",
  });

export const exportHrAttendanceFilterSchema = z
  .object({
    dataset: z.enum(["daily_log", "monthly_summary"]).default("daily_log"),
    format: z.enum(["csv", "xlsx"]).default("csv"),
    periodMode: z.enum(["date_range", "monthly"]).default("date_range"),
    month: z
      .string()
      .trim()
      .refine(
        isValidYearMonth,
        "Format bulan tidak valid. Gunakan YYYY-MM (contoh: 2026-11).",
      )
      .optional(),
    startDate: z
      .string()
      .trim()
      .min(1, "Tanggal mulai wajib diisi.")
      .refine(
        isValidCalendarIsoDate,
        "Format tanggal tidak valid. Gunakan YYYY-MM-DD (contoh: 2026-11-01).",
      ),
    endDate: z
      .string()
      .trim()
      .min(1, "Tanggal akhir wajib diisi.")
      .refine(
        isValidCalendarIsoDate,
        "Format tanggal tidak valid. Gunakan YYYY-MM-DD (contoh: 2026-11-30).",
      ),
    divisionIds: z
      .array(z.uuid("ID divisi tidak valid."))
      .max(50, "Pilihan divisi melebihi batas maksimal.")
      .default([]),
    employeeId: z.uuid("ID karyawan tidak valid.").optional(),
    status: z.enum(["present", "late", "absent", "leave"]).optional(),
  })
  .strict()
  .superRefine((val, ctx) => {
    if (val.periodMode === "monthly" && !val.month) {
      ctx.addIssue({
        code: "custom",
        path: ["month"],
        message: "Periode bulan wajib diisi pada mode bulanan.",
      });
    }
    if (
      isValidCalendarIsoDate(val.startDate) &&
      isValidCalendarIsoDate(val.endDate)
    ) {
      if (val.startDate > val.endDate) {
        ctx.addIssue({
          code: "custom",
          path: ["startDate"],
          message: "Tanggal mulai tidak boleh melebihi tanggal akhir.",
        });
      } else {
        const span = calculateInclusiveDays(val.startDate, val.endDate);
        if (span !== null && span > MAX_EXPORT_RANGE_DAYS) {
          ctx.addIssue({
            code: "custom",
            path: ["endDate"],
            message: `Rentang tanggal ekspor maksimal ${MAX_EXPORT_RANGE_DAYS} hari dalam sekali penarikan.`,
          });
        }
      }
    }
  });

export type ExportHrAttendanceFilterInput = z.infer<
  typeof exportHrAttendanceFilterSchema
>;

export type ExportFilterFieldErrors = Partial<
  Record<
    "month" | "startDate" | "endDate" | "divisionIds" | "employeeId",
    string
  >
>;

export type ExportFilterValidationResult = {
  valid: boolean;
  data: ExportHrAttendanceFilterInput | null;
  fieldErrors: ExportFilterFieldErrors;
  formError: string | null;
  inclusiveDays: number | null;
};

export function validateExportHrAttendanceFilter(
  raw: Record<string, unknown>,
): ExportFilterValidationResult {
  const parsed = exportHrAttendanceFilterSchema.safeParse(raw);
  if (parsed.success) {
    return {
      valid: true,
      data: parsed.data,
      fieldErrors: {},
      formError: null,
      inclusiveDays: calculateInclusiveDays(
        parsed.data.startDate,
        parsed.data.endDate,
      ),
    };
  }

  const fieldErrors: ExportFilterFieldErrors = {};
  for (const issue of parsed.error.issues) {
    const firstKey = issue.path[0];
    if (
      firstKey === "month" ||
      firstKey === "startDate" ||
      firstKey === "endDate" ||
      firstKey === "divisionIds" ||
      firstKey === "employeeId"
    ) {
      if (!fieldErrors[firstKey]) {
        fieldErrors[firstKey] = issue.message;
      }
    }
  }

  const formError =
    parsed.error.issues[0]?.message ??
    "Periksa kembali filter periode dan divisi ekspor.";

  return {
    valid: false,
    data: null,
    fieldErrors,
    formError,
    inclusiveDays: null,
  };
}

export type ClockInInput = z.infer<typeof clockInSchema>;
export type ClockOutInput = z.infer<typeof clockOutSchema>;
export type SelfieStage = z.infer<typeof selfieStageSchema>;
export type UploadSelfieBodyInput = z.infer<typeof uploadSelfieBodySchema>;
export type SelfieParamsInput = z.infer<typeof selfieParamsSchema>;
export type TodayAttendanceQueryInput = z.infer<
  typeof todayAttendanceQuerySchema
>;
export type RecapWorkState = z.infer<typeof recapWorkStateSchema>;
export type ListHrAttendanceInput = z.infer<typeof listHrAttendanceSchema>;
export type ListHrAttendanceQueryInput = ListHrAttendanceInput;
export type MonthlyHrAttendanceQueryInput = z.infer<
  typeof monthlyHrAttendanceQuerySchema
>;
export type HrAttendanceSummaryQueryInput = z.infer<
  typeof hrAttendanceSummaryQuerySchema
>;
export type HrDivisionSummaryQueryInput = z.infer<
  typeof hrDivisionSummaryQuerySchema
>;
export type OfficeSettingsQueryInput = z.infer<
  typeof officeSettingsQuerySchema
>;
export type UpdateOfficeSettingsInput = z.infer<
  typeof updateOfficeSettingsSchema
>;
