import { isSupabaseEnabled } from "./config";
import { getServiceClient } from "./service";

export interface SupabaseStatus {
  enabled: boolean;
  usable: boolean;
  reason: string | null;
}

const PROBE_TIMEOUT_MS = 8_000;
const QUERY_TIMEOUT_MS = 10_000;
const RETRY_DELAY_MS = 250;
const TTL_OK_MS = 60_000;
const TTL_FAIL_MS = 5_000;
const NOT_CONFIGURED = "SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY belum diisi di .env";

let cached: { at: number; status: SupabaseStatus } | null = null;
let inflight: Promise<SupabaseStatus> | null = null;

function describe(error: unknown): string {
  if (error instanceof Error) return error.message;
  if (typeof error === "string") return error;
  return String(error);
}

function remember(status: SupabaseStatus): SupabaseStatus {
  cached = { at: Date.now(), status };
  return status;
}

export function noteSupabaseSuccess(): void {
  if (!isSupabaseEnabled) return;
  if (!cached || !cached.status.usable) {
    remember({ enabled: true, usable: true, reason: null });
  }
}

export function noteSupabaseFailure(error: unknown): void {
  if (!isSupabaseEnabled) return;
  remember({ enabled: true, usable: false, reason: describe(error) });
}

async function runWithTimeout<T>(load: () => Promise<T>, timeoutMs = QUERY_TIMEOUT_MS): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error(`query timeout (${timeoutMs}ms)`)), timeoutMs);
  });

  try {
    return await Promise.race([load(), timeout]);
  } finally {
    clearTimeout(timer);
  }
}

async function runWithRetry<T>(load: () => Promise<T>): Promise<T> {
  try {
    const result = await runWithTimeout(load);
    noteSupabaseSuccess();
    return result;
  } catch (firstError) {
    await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY_MS));
    try {
      const result = await runWithTimeout(load);
      noteSupabaseSuccess();
      return result;
    } catch (secondError) {
      noteSupabaseFailure(secondError ?? firstError);
      throw secondError ?? firstError;
    }
  }
}

async function probe(): Promise<SupabaseStatus> {
  if (!isSupabaseEnabled) {
    return { enabled: false, usable: false, reason: NOT_CONFIGURED };
  }

  const supabase = getServiceClient();
  if (!supabase) {
    return { enabled: false, usable: false, reason: NOT_CONFIGURED };
  }

  let reason: string | null = null;

  try {
    const { error } = await supabase
      .from("site_settings")
      .select("key", { head: true, count: "exact" })
      .abortSignal(AbortSignal.timeout(PROBE_TIMEOUT_MS));

    reason = error ? error.message : null;
  } catch (error) {
    reason = describe(error);
  }

  return { enabled: true, usable: !reason, reason };
}

export async function getSupabaseStatus(): Promise<SupabaseStatus> {
  if (!isSupabaseEnabled) {
    return { enabled: false, usable: false, reason: NOT_CONFIGURED };
  }

  if (cached) {
    const ttl = cached.status.usable ? TTL_OK_MS : TTL_FAIL_MS;
    if (Date.now() - cached.at < ttl) return cached.status;
  }

  if (inflight) return inflight;

  const pending = probe().then(remember);
  inflight = pending;

  try {
    return await pending;
  } finally {
    if (inflight === pending) inflight = null;
  }
}

/**
 * Strict Supabase query for Admin CMS: retries once on transient glitches and
 * throws on real failure instead of silently returning empty local seed data.
 */
export async function querySupabaseStrict<T>(load: () => Promise<T>): Promise<T> {
  return runWithRetry(load);
}

/**
 * Public read with automatic retry + graceful fallback to local JSON if
 * Supabase is not configured or temporarily unreachable.
 */
export async function withSupabaseFallback<T>(
  load: () => Promise<T>,
  fallback: () => T | Promise<T>,
): Promise<T> {
  if (!isSupabaseEnabled) return await fallback();

  if (cached && !cached.status.usable && Date.now() - cached.at < TTL_FAIL_MS) {
    return await fallback();
  }

  try {
    return await runWithRetry(load);
  } catch (error) {
    console.error("[supabase] fallback ke JSON:", describe(error));
    return await fallback();
  }
}
