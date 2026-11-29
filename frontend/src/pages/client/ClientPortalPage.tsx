import React, { useCallback, useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import {
  Droplets,
  MapPin,
  ShieldCheck,
  CheckCircle2,
  Clock,
  Camera,
  Printer,
  Copy,
  AlertTriangle,
  Award,
  KeyRound,
  RefreshCw,
  FileCheck2,
  Sparkles,
  User,
  Calendar,
  Phone,
  Layers,
} from 'lucide-react';
import { clientPortalService } from '../../api/clientPortalService';
import type { ApiError } from '../../types/api';
import type { ClientPortalProjectData } from '../../types/client';
import {
  computeWarrantyExpiryDate,
  formatAZN,
  formatDateAZ,
  formatM2,
  formatPercent,
  SUPPLY_TYPE_LABELS,
} from '../../utils/formatters';
import { ProjectStatusBadge, SupplyTypeBadge } from '../../components/ui/StatusBadge';
import { MediaPreview } from '../../components/ui/MediaPreview';
import { Modal } from '../../components/ui/Modal';
import { PageLoader } from '../../components/ui/EmptyState';
import { useToast } from '../../context/ToastContext';

export const ClientPortalPage: React.FC = () => {
  const { magicToken } = useParams<{ magicToken: string }>();
  const toast = useToast();

  const [project, setProject] = useState<ClientPortalProjectData | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  // Proposal approval modal
  const [approveModalOpen, setApproveModalOpen] = useState(false);
  const [clientComment, setClientComment] = useState('');
  const [approving, setApproving] = useState(false);

  // Handover confirmation modal
  const [handoverModalOpen, setHandoverModalOpen] = useState(false);
  const [handoverSubmitting, setHandoverSubmitting] = useState(false);

  // Media Lightbox
  const [lightboxMedia, setLightboxMedia] = useState<{ url: string; title: string } | null>(
    null
  );

  const fetchCabinet = useCallback(async () => {
    if (!magicToken) {
      setLoadError('İzləmə linki natamamdır.');
      setLoading(false);
      return;
    }

    setLoading(true);
    setLoadError(null);
    try {
      const res = await clientPortalService.getProjectByToken(magicToken);
      setProject(res.data);
    } catch (err) {
      const apiErr = err as ApiError;
      setLoadError(
        apiErr?.message ||
          'Bu izləmə linkinə uyğun aktiv layihə tapılmadı və ya serverlə əlaqə kəsilib.'
      );
    } finally {
      setLoading(false);
    }
  }, [magicToken]);

  useEffect(() => {
    void fetchCabinet();
  }, [fetchCabinet]);

  const handleApproveProposal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!magicToken) return;
    setApproving(true);
    try {
      const res = await clientPortalService.approveProposal(magicToken, clientComment);
      toast.success(res.message);
      setApproveModalOpen(false);
      await fetchCabinet();
    } catch (err) {
      toast.error(
        (err as ApiError)?.message || 'Təklif təsdiqlənərkən xəta baş verdi.'
      );
    } finally {
      setApproving(false);
    }
  };

  const handleConfirmHandover = async () => {
    if (!magicToken) return;
    setHandoverSubmitting(true);
    try {
      const res = await clientPortalService.confirmHandover(
        magicToken,
        project?.otp_code || undefined
      );
      toast.success(res.message);
      setHandoverModalOpen(false);
      await fetchCabinet();
    } catch (err) {
      toast.error(
        (err as ApiError)?.message || 'Təhvil təsdiqlənərkən xəta baş verdi.'
      );
    } finally {
      setHandoverSubmitting(false);
    }
  };

  const copyOtpCode = async () => {
    if (!project?.otp_code) return;
    await navigator.clipboard.writeText(project.otp_code);
    toast.success('4 rəqəmli təhvil OTP kodu kopyalandı!');
  };

  if (loading && !project) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <PageLoader label="Müştəri İzləmə Kabineti yüklənir..." />
      </div>
    );
  }

  if (loadError || !project) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white rounded-3xl p-7 text-center space-y-4 shadow-2xl">
          <div className="w-14 h-14 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto">
            <AlertTriangle className="w-7 h-7" />
          </div>
          <h1 className="font-display text-xl font-extrabold text-slate-900">
            İzləmə Linki Açılmadı
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">{loadError}</p>
          <button
            type="button"
            onClick={() => void fetchCabinet()}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-bold"
          >
            <RefreshCw className="w-4 h-4" /> Yenidən Yoxla
          </button>
        </div>
      </div>
    );
  }

  const isProposalStage = project.status === 'GOZLEMEDE';
  const isCompleted = project.status === 'TAMAMLANDI';
  const isPaused = project.status === 'DAYANDIRILIB';
  const isReadyForHandover =
    !isCompleted &&
    (project.is_ready_for_handover ||
      (project.progress.total_target_m2 > 0 &&
        project.progress.total_completed_m2 >= project.progress.total_target_m2));

  const warrantyExpiry = computeWarrantyExpiryDate(
    project.completed_at,
    project.warranty_years,
    project.warranty_expires_at
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Top Brand Header */}
      <header className="sticky top-0 z-30 bg-slate-900 text-white border-b border-slate-800 shadow-md no-print">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-sky-500 to-blue-700 flex items-center justify-center shrink-0">
              <Droplets className="w-5 h-5 text-white" />
            </div>
            <div className="min-w-0">
              <div className="font-display font-extrabold text-sm sm:text-base tracking-tight truncate">
                {project.company?.name || 'OXŞAR İNŞAAT'}
              </div>
              <div className="text-[11px] font-medium text-sky-400 truncate">
                Müştəri İzləmə Kabineti • Canlı Şəffaflıq Portalı
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {project.company?.phone && (
              <a
                href={`tel:${project.company.phone}`}
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200"
              >
                <Phone className="w-3.5 h-3.5 text-sky-400" />
                {project.company.phone}
              </a>
            )}
            <button
              type="button"
              onClick={() => void fetchCabinet()}
              title="Məlumatları yenilə"
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-6 pb-16 space-y-6">
        {/* Project Overview Hero Card */}
        <section className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-7 shadow-xs space-y-4 no-print">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-sky-700">
                <User className="w-3.5 h-3.5" /> Hörmətli {project.client_name}
              </div>
              <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900">
                {project.name}
              </h1>
              <p className="text-xs sm:text-sm text-slate-600 flex items-center gap-1.5">
                <MapPin className="w-4 h-4 shrink-0 text-slate-400" />
                <span>{project.address}</span>
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <ProjectStatusBadge status={project.status} />
              <SupplyTypeBadge supplyType={project.supply_type} />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t border-slate-100 text-xs">
            <div className="rounded-2xl bg-slate-50 p-3">
              <div className="text-slate-500">Material Markası</div>
              <div className="font-bold text-slate-900 mt-0.5 truncate">
                {project.material_brand || 'Müştəri təminatı'}
              </div>
            </div>
            <div className="rounded-2xl bg-slate-50 p-3">
              <div className="text-slate-500">Ümumi İş Həcmi</div>
              <div className="font-extrabold text-slate-900 tabular-nums mt-0.5">
                {formatM2(project.progress.total_target_m2)}
              </div>
            </div>
            <div className="rounded-2xl bg-slate-50 p-3">
              <div className="text-slate-500">Rəsmi Zəmanət</div>
              <div className="font-extrabold text-emerald-700 mt-0.5">
                {project.warranty_years} il zəmanət
              </div>
            </div>
            <div className="rounded-2xl bg-sky-50 p-3">
              <div className="text-sky-800">Razılaşma Məbləği</div>
              <div className="font-extrabold text-sky-900 tabular-nums text-sm mt-0.5">
                {formatAZN(project.total_amount)}
              </div>
            </div>
          </div>
        </section>

        {/* ================================================================= */}
        {/* BLOK 1: RƏSMİ TƏKLİF SƏNƏDİ VƏ ONLAYN TƏSDİQ (status: GOZLEMEDE)  */}
        {/* ================================================================= */}
        {isProposalStage && (
          <section className="bg-white rounded-3xl border-2 border-amber-300 p-5 sm:p-7 shadow-md space-y-5 no-print">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
              <div className="flex items-start gap-3">
                <div className="w-11 h-11 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
                  <FileCheck2 className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="font-display text-lg sm:text-xl font-extrabold text-slate-900">
                    Rəsmi Qiymət Təklifi və İş Planı
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
                    Təkliflə tanış olun. Təsdiqlədiyiniz an obyekt icra qrafikinə salınır.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-xs font-bold self-start"
              >
                <Printer className="w-4 h-4" /> PDF Təklifi Çap Et
              </button>
            </div>

            {/* Proposal Stages Table */}
            <div className="overflow-x-auto rounded-2xl border border-slate-200">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-xs font-bold uppercase text-slate-500">
                    <th className="py-3 px-4">İş Mərhələsi</th>
                    <th className="py-3 px-4">Kateqoriya</th>
                    <th className="py-3 px-4 text-right">Həcm (m²)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {project.stages.map((s) => (
                    <tr key={s.id}>
                      <td className="py-3 px-4 font-bold text-slate-900">{s.stage_name}</td>
                      <td className="py-3 px-4 text-xs text-slate-600">{s.work_type_name}</td>
                      <td className="py-3 px-4 text-right font-extrabold tabular-nums">
                        {formatM2(s.target_m2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Proposal Summary Box */}
            <div className="rounded-2xl bg-slate-900 text-white p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1 text-xs text-slate-300">
                <div>
                  1 m² qiyməti:{' '}
                  <strong className="text-white tabular-nums">
                    {formatAZN(project.price_per_m2)}
                  </strong>{' '}
                  • Təxmini icra müddəti:{' '}
                  <strong className="text-white">
                    ~{project.progress.estimated_days_total} iş günü
                  </strong>
                </div>
                <div>
                  Təchizat: <strong className="text-sky-300">{SUPPLY_TYPE_LABELS[project.supply_type]}</strong>
                  {project.material_brand ? ` (${project.material_brand})` : ''} • Rəsmi zəmanət:{' '}
                  <strong className="text-emerald-300">{project.warranty_years} il</strong>
                </div>
              </div>

              <div className="sm:text-right">
                <div className="text-[11px] uppercase tracking-wider text-slate-400">
                  Yekun Məbləğ
                </div>
                <div className="text-2xl font-extrabold text-emerald-400 tabular-nums">
                  {formatAZN(project.total_amount)}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setApproveModalOpen(true)}
              className="w-full py-4 px-6 rounded-2xl bg-emerald-600 hover:bg-emerald-700 active:scale-[0.99] text-white font-display font-extrabold text-base sm:text-lg flex items-center justify-center gap-2.5 shadow-lg shadow-emerald-600/25 transition-all"
            >
              <CheckCircle2 className="w-6 h-6" />
              <span>Təklifi Təsdiqləyirəm</span>
            </button>
          </section>
        )}

        {/* ================================================================= */}
        {/* BLOK 4A: 100% HAZIR — 4 RƏQƏMLİ OTP VƏ TƏHVİL TƏSDİQİ            */}
        {/* ================================================================= */}
        {isReadyForHandover && (
          <section className="rounded-3xl bg-gradient-to-br from-amber-500 via-amber-500 to-orange-600 text-white p-6 sm:p-7 shadow-xl space-y-5 no-print">
            <div className="flex items-start gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-white/20 flex items-center justify-center shrink-0">
                <Sparkles className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="font-display text-xl sm:text-2xl font-extrabold">
                  Bütün İşlər 100% Tamamlandı!
                </h2>
                <p className="text-xs sm:text-sm text-amber-50 mt-1 leading-relaxed">
                  İşi təhvil aldıqdan sonra aşağıdakı <strong>4 rəqəmli Təhvil Kodunu (OTP)</strong>{' '}
                  sahədəki ustaya deyin və ya birbaşa təsdiqləyərək{' '}
                  <strong>Rəsmi Elektron Zəmanət Talonunuzu</strong> aktivləşdirin.
                </p>
              </div>
            </div>

            <div className="bg-slate-950/30 backdrop-blur-xs border border-white/25 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <KeyRound className="w-6 h-6 text-amber-200 shrink-0" />
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-wider text-amber-100">
                    Sizin 4 Rəqəmli Təhvil OTP Kodunuz
                  </div>
                  <div className="font-mono text-3xl font-extrabold tracking-[0.35em] text-white mt-0.5">
                    {project.otp_code || '••••'}
                  </div>
                </div>
              </div>

              {project.otp_code && (
                <button
                  type="button"
                  onClick={() => void copyOtpCode()}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white/20 hover:bg-white/30 text-white text-xs font-extrabold"
                >
                  <Copy className="w-4 h-4" /> Kodu Kopyala
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => setHandoverModalOpen(true)}
              className="w-full py-4 px-6 rounded-2xl bg-slate-950 hover:bg-slate-900 text-white font-display font-extrabold text-base flex items-center justify-center gap-2 shadow-lg transition-colors"
            >
              <CheckCircle2 className="w-5 h-5 text-emerald-400" />
              <span>İşi Təhvil Aldım və Zəmanəti Aktivləşdir</span>
            </button>
          </section>
        )}

        {/* ================================================================= */}
        {/* BLOK 4B: RƏSMİ ELEKTRON ZƏMANƏT TALONU (status: TAMAMLANDI)       */}
        {/* ================================================================= */}
        {isCompleted && (
          <section className="rounded-3xl bg-gradient-to-br from-emerald-900 via-emerald-950 to-slate-950 text-white p-6 sm:p-8 border-2 border-emerald-400/50 shadow-xl space-y-6 no-print">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-emerald-800/70">
              <div className="flex items-center gap-3.5">
                <div className="w-14 h-14 rounded-2xl bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center shrink-0">
                  <Award className="w-8 h-8 text-emerald-300" />
                </div>
                <div>
                  <div className="text-[11px] font-extrabold uppercase tracking-widest text-emerald-300">
                    Rəsmi Elektron Sənəd • Təsdiqlənib
                  </div>
                  <h2 className="font-display text-xl sm:text-2xl font-extrabold text-white mt-0.5">
                    OXŞAR İNŞAAT — ZƏMANƏT TALONU
                  </h2>
                </div>
              </div>

              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-extrabold self-start"
              >
                <Printer className="w-4 h-4" /> Zəmanət Talonunu Çap / PDF Et
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
              <div className="rounded-2xl bg-white/5 border border-white/10 p-4">
                <div className="text-xs text-emerald-200/80">Sənəd Nömrəsi</div>
                <div className="font-mono font-extrabold text-base text-white mt-1">
                  OX-ZEM-{project.magic_token.slice(-6).toUpperCase()}
                </div>
              </div>
              <div className="rounded-2xl bg-white/5 border border-white/10 p-4">
                <div className="text-xs text-emerald-200/80">Təhvil Tarixi</div>
                <div className="font-extrabold text-base text-white mt-1">
                  {formatDateAZ(project.completed_at)}
                </div>
              </div>
              <div className="rounded-2xl bg-emerald-500/15 border border-emerald-400/30 p-4">
                <div className="text-xs text-emerald-200">Zəmanət Qüvvədədir</div>
                <div className="font-extrabold text-base text-emerald-300 mt-1">
                  {warrantyExpiry
                    ? `${formatDateAZ(warrantyExpiry)}-dək (${project.warranty_years} il)`
                    : `${project.warranty_years} il rəsmi zəmanət`}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 text-xs text-emerald-200/90">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>
                Bu elektron zəmanət talonu "{project.name}" ({project.address}) üzrə icra edilmiş{' '}
                {formatM2(project.progress.total_completed_m2)} hidroizolyasiya işlərinin rəsmi
                keyfiyyət təminatıdır.
              </span>
            </div>
          </section>
        )}

        {/* Weather / Site Pause Notice */}
        {isPaused && project.pause_reason && (
          <div className="rounded-3xl bg-amber-50 border border-amber-200 p-5 flex items-start gap-3.5 no-print">
            <AlertTriangle className="w-6 h-6 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <h3 className="font-display font-bold text-sm sm:text-base text-amber-950">
                Texnoloji / Hava Fasiləsi Məlumatı
              </h3>
              <p className="text-xs sm:text-sm text-amber-900 mt-1">{project.pause_reason}</p>
            </div>
          </div>
        )}

        {/* ================================================================= */}
        {/* BLOK 2: CANLI LAYİHƏ PROQRES BARI (%) VƏ MƏRHƏLƏLƏR               */}
        {/* ================================================================= */}
        {!isProposalStage && (
          <section className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-7 shadow-xs space-y-5 no-print">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <div className="text-xs font-extrabold uppercase tracking-wider text-sky-600">
                  Canlı İcra Göstəricisi
                </div>
                <h2 className="font-display text-xl sm:text-2xl font-extrabold text-slate-900 mt-0.5">
                  Ümumi Hazırlıq: {formatPercent(project.progress.percentage)}
                </h2>
              </div>
              <div className="text-xs sm:text-sm font-bold text-slate-600 tabular-nums">
                {formatM2(project.progress.total_completed_m2)} /{' '}
                {formatM2(project.progress.total_target_m2)} tamamlanıb
              </div>
            </div>

            <div className="h-4 rounded-full bg-slate-100 overflow-hidden p-0.5 border border-slate-200/70">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  isCompleted
                    ? 'bg-gradient-to-r from-emerald-500 to-teal-500'
                    : 'bg-gradient-to-r from-sky-500 to-blue-600'
                }`}
                style={{ width: `${Math.min(100, project.progress.percentage)}%` }}
              />
            </div>

            {/* Individual Stage Bars */}
            <div className="space-y-3 pt-2">
              <div className="text-xs font-extrabold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5" /> Mərhələlər üzrə İcra Detalları
              </div>

              {project.stages.map((stg, idx) => (
                <div
                  key={stg.id}
                  className="rounded-2xl bg-slate-50 border border-slate-200/80 p-4 space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="w-6 h-6 rounded-lg bg-white border border-slate-200 text-xs font-extrabold text-slate-700 flex items-center justify-center">
                        {idx + 1}
                      </span>
                      <span className="font-bold text-sm text-slate-900">
                        {stg.stage_name}
                      </span>
                      {stg.is_completed && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-bold">
                          <CheckCircle2 className="w-3 h-3" /> 100% Hazır
                        </span>
                      )}
                    </div>
                    <span className="text-xs font-extrabold text-slate-800 tabular-nums">
                      {formatM2(stg.completed_m2)} / {formatM2(stg.target_m2)} (
                      {formatPercent(stg.progress_percent)})
                    </span>
                  </div>

                  <div className="h-2.5 rounded-full bg-slate-200/80 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${
                        stg.is_completed ? 'bg-emerald-500' : 'bg-sky-600'
                      }`}
                      style={{ width: `${Math.min(100, stg.progress_percent)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ================================================================= */}
        {/* BLOK 3: GÜNDƏLİK ŞƏFFAFLIQ LENTİ (SƏHƏR & AXŞAM FOTO-VİDEOLARI)   */}
        {/* ================================================================= */}
        {!isProposalStage && (
          <section className="space-y-4 no-print">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-display text-lg sm:text-xl font-extrabold text-slate-900 flex items-center gap-2">
                  <Camera className="w-5 h-5 text-sky-600" />
                  Gündəlik Şəffaflıq Lenti
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Obyektə gəlmədən hər günün səhər və axşam canlı kamera hesabatlarını izləyin
                </p>
              </div>
              <span className="text-xs font-bold text-slate-500">
                {project.daily_logs.length} hesabat
              </span>
            </div>

            {project.daily_logs.length === 0 ? (
              <div className="bg-white rounded-3xl border border-dashed border-slate-300 p-10 text-center space-y-2">
                <Calendar className="w-8 h-8 text-slate-400 mx-auto" />
                <h3 className="font-bold text-sm text-slate-800">
                  İlk gündəlik hesabat gözlənilir
                </h3>
                <p className="text-xs text-slate-500 max-w-md mx-auto">
                  Usta briqadası iş gününü tamamladıqda səhər və axşam çəkilmiş zaman damğalı
                  foto-videolar avtomatik burada görünəcək.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {project.daily_logs.map((log) => (
                  <article
                    key={log.id}
                    className="bg-white rounded-3xl border border-slate-200 p-5 shadow-xs space-y-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-display font-extrabold text-base text-slate-900">
                            {formatDateAZ(log.work_date)}
                          </span>
                          <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-extrabold tabular-nums">
                            +{formatM2(log.done_m2)} icra olundu
                          </span>
                        </div>
                        <div className="text-xs text-slate-600 mt-1">
                          {log.stage_name} • Briqada rəhbəri: <strong>{log.usta_name}</strong>
                        </div>
                      </div>
                    </div>

                    {log.material_note && (
                      <p className="text-xs sm:text-sm text-slate-700 bg-slate-50 rounded-2xl px-4 py-3 border border-slate-200/70">
                        <strong className="text-slate-900">Görülən iş qeydi: </strong>
                        {log.material_note}
                      </p>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      {log.morning_media_url && (
                        <button
                          type="button"
                          onClick={() =>
                            setLightboxMedia({
                              url: log.morning_media_url,
                              title: `${formatDateAZ(log.work_date)} — İşə Başlanğıc (${log.morning_time})`,
                            })
                          }
                          className="group rounded-2xl overflow-hidden border border-slate-200 bg-slate-100 text-left"
                        >
                          <MediaPreview
                            url={log.morning_media_url}
                            alt="Səhər başlanğıc fotosu"
                            className="w-full h-48 object-cover group-hover:scale-[1.02] transition-transform"
                          />
                          <div className="p-2.5 bg-white flex items-center justify-between text-xs">
                            <span className="font-bold text-slate-800">Səhər Başlanğıc</span>
                            <span className="inline-flex items-center gap-1 font-mono text-slate-500">
                              <Clock className="w-3 h-3" /> {log.morning_time}
                            </span>
                          </div>
                        </button>
                      )}

                      {log.evening_media_url && (
                        <button
                          type="button"
                          onClick={() =>
                            setLightboxMedia({
                              url: log.evening_media_url!,
                              title: `${formatDateAZ(log.work_date)} — Günün Yekunu (${log.evening_time})`,
                            })
                          }
                          className="group rounded-2xl overflow-hidden border border-slate-200 bg-slate-100 text-left"
                        >
                          <MediaPreview
                            url={log.evening_media_url}
                            alt="Axşam yekun fotosu"
                            className="w-full h-48 object-cover group-hover:scale-[1.02] transition-transform"
                          />
                          <div className="p-2.5 bg-white flex items-center justify-between text-xs">
                            <span className="font-bold text-emerald-700">Axşam Yekun</span>
                            <span className="inline-flex items-center gap-1 font-mono text-slate-500">
                              <Clock className="w-3 h-3" /> {log.evening_time}
                            </span>
                          </div>
                        </button>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}
      </main>

      {/* =================================================================== */}
      {/* PRINTABLE A4 DOCUMENT (Proposal when pending, Warranty when done)   */}
      {/* =================================================================== */}
      <div id="printable-proposal" className="hidden print:block bg-white p-8 space-y-6 text-slate-900">
        <div className="flex items-start justify-between border-b-2 border-slate-900 pb-4">
          <div className="flex items-center gap-3">
            <Droplets className="w-8 h-8 text-sky-600" />
            <div>
              <div className="font-display font-extrabold text-2xl">OXŞAR İNŞAAT</div>
              <div className="text-xs text-slate-600">
                {isCompleted
                  ? 'RƏSMİ ELEKTRON ZƏMANƏT TALONU'
                  : 'RƏSMİ QİYMƏT TƏKLİFİ VƏ İŞ PLANI'}
              </div>
            </div>
          </div>
          <div className="text-right text-xs">
            <div>
              Tarix: {formatDateAZ(isCompleted ? project.completed_at : project.created_at)}
            </div>
            <div className="font-mono font-bold mt-0.5">
              {isCompleted
                ? `Zəmanət №: OX-ZEM-${project.magic_token.slice(-6).toUpperCase()}`
                : `Ref: ${project.magic_token}`}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <strong>Sifarişçi:</strong> {project.client_name}
          </div>
          <div>
            <strong>Obyekt:</strong> {project.name} — {project.address}
          </div>
          <div>
            <strong>Təchizat / Material:</strong> {SUPPLY_TYPE_LABELS[project.supply_type]}{' '}
            {project.material_brand ? `(${project.material_brand})` : ''}
          </div>
          <div>
            <strong>Rəsmi Zəmanət Müddəti:</strong> {project.warranty_years} il
            {isCompleted && warrantyExpiry ? ` (${formatDateAZ(warrantyExpiry)}-dək)` : ''}
          </div>
        </div>

        <table className="w-full text-sm border border-slate-300 border-collapse">
          <thead>
            <tr className="bg-slate-100">
              <th className="p-2 text-left border-b border-slate-300">İş Mərhələsi</th>
              <th className="p-2 text-right border-b border-slate-300">Hədəf m²</th>
              <th className="p-2 text-right border-b border-slate-300">İcra m²</th>
            </tr>
          </thead>
          <tbody>
            {project.stages.map((s) => (
              <tr key={s.id} className="border-b border-slate-200">
                <td className="p-2">{s.stage_name}</td>
                <td className="p-2 text-right">{formatM2(s.target_m2)}</td>
                <td className="p-2 text-right">{formatM2(s.completed_m2)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="flex items-center justify-between pt-4 border-t-2 border-slate-900 text-base font-extrabold">
          <span>Ümumi Həcm: {formatM2(project.progress.total_target_m2)}</span>
          <span>Razılaşma Məbləği: {formatAZN(project.total_amount)}</span>
        </div>
      </div>

      {/* MODAL: Approve Proposal */}
      <Modal
        open={approveModalOpen}
        onClose={() => setApproveModalOpen(false)}
        title="Rəsmi Təklifin Təsdiqi"
        subtitle="Təsdiqlədikdən dərhal sonra obyektiniz aktiv icra qrafikinə əlavə olunur"
        size="sm"
      >
        <form onSubmit={handleApproveProposal} className="space-y-4">
          <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-3.5 text-xs text-emerald-950 space-y-1">
            <div>
              Obyekt: <strong>{project.name}</strong>
            </div>
            <div>
              Yekun məbləğ: <strong>{formatAZN(project.total_amount)}</strong> ({project.warranty_years} il rəsmi zəmanətlə)
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Əlavə qeydiniz varsa yazın (İstəyə bağlı)
            </label>
            <textarea
              rows={2}
              value={clientComment}
              onChange={(e) => setClientComment(e.target.value)}
              placeholder="Məs: Sabah saat 09:00-dan obyekt açıqdır, başlaya bilərsiniz."
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-emerald-600"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setApproveModalOpen(false)}
              className="px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-600 hover:bg-slate-100"
            >
              Geri
            </button>
            <button
              type="submit"
              disabled={approving}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-sm font-extrabold"
            >
              <CheckCircle2 className="w-4 h-4" />
              {approving ? 'Təsdiqlənir...' : 'Bəli, Təsdiqləyirəm'}
            </button>
          </div>
        </form>
      </Modal>

      {/* MODAL: Direct Client Handover Confirmation */}
      <Modal
        open={handoverModalOpen}
        onClose={() => setHandoverModalOpen(false)}
        title="İşin Tam Təhvil Təsdiqi"
        subtitle="Təsdiqlədikdə layihə rəsmən bağlanır və Elektron Zəmanət Talonu açılır"
        size="sm"
      >
        <div className="space-y-4">
          <p className="text-sm text-slate-700 leading-relaxed">
            <strong>"{project.name}"</strong> obyektində görülən{' '}
            <strong>{formatM2(project.progress.total_completed_m2)}</strong> izolyasiya işlərini
            tam təhvil aldığınızı təsdiqləyirsiniz?
          </p>

          <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setHandoverModalOpen(false)}
              className="px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-600 hover:bg-slate-100"
            >
              Ləğv et
            </button>
            <button
              type="button"
              disabled={handoverSubmitting}
              onClick={() => void handleConfirmHandover()}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-sm font-extrabold"
            >
              <Award className="w-4 h-4" />
              {handoverSubmitting ? 'Aktivləşdirilir...' : 'Təsdiqlə və Zəmanəti Aç'}
            </button>
          </div>
        </div>
      </Modal>

      {/* Lightbox Modal for Daily Transparency Photos / Videos */}
      <Modal
        open={Boolean(lightboxMedia)}
        onClose={() => setLightboxMedia(null)}
        title={lightboxMedia?.title || 'Sahə Hesabatı'}
        size="xl"
      >
        {lightboxMedia && (
          <MediaPreview
            url={lightboxMedia.url}
            alt={lightboxMedia.title}
            controls
            className="w-full max-h-[75vh] object-contain rounded-xl border border-slate-200"
          />
        )}
      </Modal>
    </div>
  );
};
