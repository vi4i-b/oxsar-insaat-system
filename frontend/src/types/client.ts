// ============================================================================
// "OXŞAR İNŞAAT" — MÜŞTƏRİ MAGIC-LINK PORTALI (/p/:magicToken) API TYPES (v1.0.0)
// 100% snake_case alignment with docs/CLIENT_API_CONTRACT.md & schema.prisma
// ============================================================================

import type { ProjectStatus, SupplyType } from './api';

export interface ClientPortalStage {
  id: string;
  work_type_name: string;
  stage_name: string;
  target_m2: number;
  completed_m2: number;
  progress_percent: number;
  is_completed: boolean;
}

export interface ClientPortalDailyLog {
  id: string;
  work_date: string;
  stage_name: string;
  usta_name: string;
  crew_count?: number;
  morning_time: string;
  morning_media_url: string;
  evening_time: string | null;
  evening_media_url: string | null;
  done_m2: number;
  material_note: string | null;
}

export interface ClientPortalProgress {
  total_target_m2: number;
  total_completed_m2: number;
  percentage: number;
  estimated_days_total: number;
  worked_days_so_far: number;
}

export interface ClientPortalCompanyInfo {
  name: string;
  field: string;
  phone?: string;
}

export interface ClientPortalProjectData {
  id: string;
  magic_token: string;
  name: string;
  address: string;
  client_name: string;
  status: ProjectStatus;
  pause_reason: string | null;
  supply_type: SupplyType;
  material_brand: string | null;
  price_per_m2: number;
  total_amount: number;
  warranty_years: number;
  created_at: string;
  completed_at: string | null;
  warranty_expires_at?: string | null;
  is_ready_for_handover: boolean;
  otp_code: string | null;
  company?: ClientPortalCompanyInfo;
  progress: ClientPortalProgress;
  stages: ClientPortalStage[];
  daily_logs: ClientPortalDailyLog[];
}

export interface ApproveProposalResponseData {
  id: string;
  status: 'AKTIV';
  updated_at: string;
}

export interface ConfirmHandoverResponseData {
  id: string;
  status: 'TAMAMLANDI';
  completed_at: string;
  warranty_years: number;
}
