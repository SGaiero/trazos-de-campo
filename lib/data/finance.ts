import { connection } from "next/server";
import {
  mapDailyFinancial,
  mapFinancialSummary,
  type DailyFinancialRow,
  type FinancialSummaryRow,
} from "@/lib/data/mappers";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { logServerError } from "@/lib/utils/errors";
import type { DailyFinancial, FinancialSummary } from "@/lib/types/domain";

const EMPTY_SUMMARY: FinancialSummary = {
  deliveredOrders: 0,
  revenueCents: 0,
  cogsCents: 0,
  pipelineRevenueCents: 0,
  pipelineOrders: 0,
  grossProfitCents: 0,
  netBalanceCents: 0,
  averageTicketCents: 0,
};

/** All-time P&L, computed by the `financial_summary` view (admin only). */
export async function getFinancialSummary(): Promise<FinancialSummary> {
  if (!isSupabaseConfigured()) return EMPTY_SUMMARY;

  await connection();

  try {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("financial_summary")
      .select("*")
      .maybeSingle();

    if (error) {
      logServerError("getFinancialSummary", error);
      return EMPTY_SUMMARY;
    }

    if (!data) return EMPTY_SUMMARY;

    return mapFinancialSummary(data as FinancialSummaryRow);
  } catch (error) {
    logServerError("getFinancialSummary", error);
    return EMPTY_SUMMARY;
  }
}

/** Daily P&L for the last 30 business days, including days without movement. */
export async function getDailyFinancials(): Promise<DailyFinancial[]> {
  if (!isSupabaseConfigured()) return [];

  await connection();

  try {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("daily_financials")
      .select("*")
      .order("day", { ascending: true });

    if (error) {
      logServerError("getDailyFinancials", error);
      return [];
    }

    return ((data ?? []) as DailyFinancialRow[]).map(mapDailyFinancial);
  } catch (error) {
    logServerError("getDailyFinancials", error);
    return [];
  }
}


