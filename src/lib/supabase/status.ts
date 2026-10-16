import { isSupabaseEnabled } from "./config";
import { getServiceClient } from "./service";

export interface SupabaseStatus {
  enabled: boolean;
  usable: boolean;
  reason: string | null;
}

// Probe pertama sering lebih lambat (TLS handshake + DNS ke edge Supabase),
// jadi jangan terlalu sempit — sekali gagal, panel terkunci sampai TTL habis.
const PROBE_TIMEOUT_MS = 8_000;
const QUERY_TIMEOUT_MS = 10_000;
const TTL_OK_MS = 60_000;
const TTL_FAIL_MS = 30_000;
const NOT_CONFIGURED = "SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY belum diisi di .env";

let cached: { at: number; status: SupabaseStatus } | null = null;
let inflight: Promise<SupabaseStatus> | null = null;
let pendingFailure: string | null = null;

function describe(error: unknown): string {
  if (error instanceof Error) return error.message;
  if (typeof error === "string") return error;
  return String(error);
}

function remember(status: SupabaseStatus): SupabaseStatus {
  cached = { at: Date.now(), status };
  return status;
}

export function noteSupabaseFailure(error: unknown): void {
  const reason = describe(error);
  pendingFailure = reason;
  if (cached) cached = { at: cached.at, status: { ...cached.status, usable: false, reason } };
}

async function probe(): Promise<SupabaseStatus> {
  if (!isSupabaseEnabled) {
    pendingFailure = null;
    return { enabled: false, usable: false, reason: NOT_CONFIGURED };
  }

  const supabase = getServiceClient();
  if (!supabase) {
    pendingFailure = null;
    return { enabled: false, usable: false, reason: NOT_CONFIGURED };
  }

  let reason: string | null = null;

  try {
    const { error } = await supabase
      .from("site_settings")
      .select("key", { head: true, count: "exact" })
      .abortSignal(AbortSignal.timeout(PROBE_TIMEOUT_MS));

    reason = error ? error.message : pendingFailure;
  } catch (error) {
    reason = describe(error);
  }

  pendingFailure = null;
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
 * Baca lewat Supabase, dengan jaring pengaman dua lapis:
 * 1. status koneksi dicek dulu — kalau sudah ternyata rusak, langsung pakai
 *    data JSON lokal tanpa menunggu query yang akan menggantung.
 * 2. query dibatasi waktunya, jadi koneksi yang menggantung tetap jatuh ke
 *    data lokal.
 */
export async function withSupabaseFallback<T>(
  load: () => Promise<T>,
  fallback: () => T | Promise<T>,
): Promise<T> {
  if (!isSupabaseEnabled) return await fallback();

  const status = await getSupabaseStatus();
  if (!status.usable) return await fallback();

  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(
      () => reject(new Error(`query timeout (${QUERY_TIMEOUT_MS}ms)`)),
      QUERY_TIMEOUT_MS,
    );
  });

  try {
    return await Promise.race([load(), timeout]);
  } catch (error) {
    noteSupabaseFailure(error);
    console.error("[supabase] fallback ke JSON:", describe(error));
    return await fallback();
  } finally {
    clearTimeout(timer);
  }
}
