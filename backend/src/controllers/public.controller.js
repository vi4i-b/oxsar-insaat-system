const crypto = require('crypto');
const prisma = require('../config/prisma');
const { formatDateOnly } = require('../utils/date');

function computeWarrantyExpiry(completedAt, warrantyYears) {
  if (!completedAt || !warrantyYears || warrantyYears <= 0) return null;
  const dt = new Date(completedAt);
  if (Number.isNaN(dt.getTime())) return null;
  dt.setFullYear(dt.getFullYear() + warrantyYears);
  return dt.toISOString();
}

function getCompanyInfo() {
  return {
    name: 'Oxşar İnşaat',
    field: 'Hidroizolyasiya və Dam Örtükləri',
    phone: process.env.COMPANY_PHONE || '+994553015100',
  };
}

function calculateProjectM2(stages) {
  const totalTargetM2 = Number(
    stages.reduce((sum, s) => sum + Number(s.target_m2), 0).toFixed(2)
  );
  const totalCompletedM2 = Number(
    stages.reduce((sum, s) => sum + Number(s.completed_m2), 0).toFixed(2)
  );
  return { totalTargetM2, totalCompletedM2 };
}

function checkProjectAccess(project, res) {
  if (!project) {
    res.status(404).json({
      success: false,
      message: 'Bu linkə uyğun layihə tapılmadı.',
      error_code: 'PROJECT_NOT_FOUND',
      details: null,
    });
    return false;
  }

  if (project.status === 'PASSIV') {
    res.status(404).json({
      success: false,
      message: 'Bu izləmə linki deaktivdir (layihə arxivləşdirilib).',
      error_code: 'PROJECT_LINK_INACTIVE',
      details: null,
    });
    return false;
  }

  return true;
}

/**
 * GET /api/public/p/:magicToken
 * Müştəri Magic-Link İzləmə Kabineti (şifrəsiz və qeydiyyatsız)
 */
const getProjectByMagicToken = async (req, res) => {
  try {
    const magicToken = String(req.params.magicToken || '').trim();
    if (!magicToken) {
      return checkProjectAccess(null, res);
    }

    // Kommersiya sirri və şəxsi məlumat izolyasiyası:
    // materials, client_phone, daily_wage, advances, is_below_norm və OPEN loqlar sorğulanmır.
    const project = await prisma.project.findUnique({
      where: { magic_token: magicToken },
      select: {
        id: true,
        magic_token: true,
        name: true,
        address: true,
        client_name: true,
        status: true,
        pause_reason: true,
        supply_type: true,
        material_brand: true,
        price_per_m2: true,
        total_amount: true,
        warranty_years: true,
        otp_code: true,
        created_at: true,
        completed_at: true,
        stages: {
          orderBy: { created_at: 'asc' },
          select: {
            id: true,
            stage_name: true,
            target_m2: true,
            completed_m2: true,
            work_type: {
              select: {
                name: true,
                daily_norm_m2: true,
              },
            },
          },
        },
        daily_logs: {
          where: { status: 'CLOSED' },
          orderBy: [{ work_date: 'desc' }, { created_at: 'desc' }],
          select: {
            id: true,
            work_date: true,
            helper_ids: true,
            morning_time: true,
            morning_media_url: true,
            evening_time: true,
            evening_media_url: true,
            done_m2: true,
            material_note: true,
            usta: {
              select: {
                full_name: true,
              },
            },
            stage: {
              select: {
                stage_name: true,
              },
            },
          },
        },
      },
    });

    if (!checkProjectAccess(project, res)) return;

    const { totalTargetM2, totalCompletedM2 } = calculateProjectM2(project.stages);
    const percentage =
      totalTargetM2 > 0 ? Number(((totalCompletedM2 / totalTargetM2) * 100).toFixed(1)) : 0;

    const estimatedDaysTotal = Number(
      project.stages
        .reduce((sum, s) => {
          const norm = s.work_type ? Number(s.work_type.daily_norm_m2) : 0;
          return norm > 0 ? sum + Number(s.target_m2) / norm : sum;
        }, 0)
        .toFixed(1)
    );

    const workedDates = new Set(
      project.daily_logs.map((l) => formatDateOnly(l.work_date)).filter(Boolean)
    );

    const isReadyForHandover =
      project.status === 'AKTIV' && totalTargetM2 > 0 && totalCompletedM2 >= totalTargetM2;

    let effectiveOtpCode = project.otp_code ? String(project.otp_code).trim() : null;
    if (isReadyForHandover && !effectiveOtpCode) {
      effectiveOtpCode = String(crypto.randomInt(1000, 10000));
      await prisma.project.update({
        where: { id: project.id },
        data: { otp_code: effectiveOtpCode },
      });
    }

    const publicOtpCode = isReadyForHandover ? effectiveOtpCode : null;
    const warrantyExpiresAt =
      project.status === 'TAMAMLANDI'
        ? computeWarrantyExpiry(project.completed_at, project.warranty_years)
        : null;

    const formattedStages = project.stages.map((s) => {
      const target = Number(s.target_m2);
      const completed = Number(s.completed_m2);
      const stagePercent = target > 0 ? Number(((completed / target) * 100).toFixed(1)) : 0;
      return {
        id: s.id,
        work_type_name: s.work_type ? s.work_type.name : '',
        stage_name: s.stage_name,
        target_m2: target,
        completed_m2: completed,
        progress_percent: stagePercent,
        is_completed: target > 0 && completed >= target,
      };
    });

    const formattedDailyLogs = project.daily_logs.map((log) => ({
      id: log.id,
      work_date: formatDateOnly(log.work_date),
      stage_name: log.stage ? log.stage.stage_name : '',
      usta_name: log.usta ? log.usta.full_name : 'Usta',
      crew_count: 1 + (Array.isArray(log.helper_ids) ? log.helper_ids.length : 0),
      morning_time: log.morning_time || '',
      morning_media_url: log.morning_media_url || '',
      evening_time: log.evening_time || null,
      evening_media_url: log.evening_media_url || null,
      done_m2: Number(log.done_m2),
      material_note: log.material_note || null,
    }));

    return res.status(200).json({
      success: true,
      message: 'Müştəri izləmə kabineti məlumatları təqdim edildi.',
      data: {
        id: project.id,
        magic_token: project.magic_token,
        name: project.name,
        address: project.address,
        client_name: project.client_name,
        status: project.status,
        pause_reason: project.pause_reason,
        supply_type: project.supply_type,
        material_brand: project.material_brand,
        price_per_m2: Number(project.price_per_m2),
        total_amount: Number(project.total_amount),
        warranty_years: project.warranty_years,
        created_at: project.created_at,
        completed_at: project.completed_at,
        warranty_expires_at: warrantyExpiresAt,
        is_ready_for_handover: isReadyForHandover,
        otp_code: publicOtpCode,
        company: getCompanyInfo(),
        progress: {
          total_target_m2: totalTargetM2,
          total_completed_m2: totalCompletedM2,
          percentage,
          estimated_days_total: estimatedDaysTotal,
          worked_days_so_far: workedDates.size,
        },
        stages: formattedStages,
        daily_logs: formattedDailyLogs,
      },
    });
  } catch (error) {
    console.error('public getProjectByMagicToken xətası:', error);
    return res.status(500).json({
      success: false,
      message: 'Daxili server xətası baş verdi.',
      error_code: 'INTERNAL_SERVER_ERROR',
      details: null,
    });
  }
};

/**
 * POST /api/public/p/:magicToken/approve
 * Blok 1: GOZLEMEDE statuslu rəsmi təklifi müştəri tərəfindən təsdiqləyib AKTIV etmək
 */
const approveProposal = async (req, res) => {
  try {
    const magicToken = String(req.params.magicToken || '').trim();
    if (!magicToken) {
      return checkProjectAccess(null, res);
    }

    const { client_comment } = req.body || {};
    const cleanedComment =
      typeof client_comment === 'string' && client_comment.trim()
        ? client_comment.trim().slice(0, 1000)
        : null;

    const project = await prisma.project.findUnique({
      where: { magic_token: magicToken },
      select: {
        id: true,
        name: true,
        client_name: true,
        magic_token: true,
        status: true,
      },
    });

    if (!checkProjectAccess(project, res)) return;

    if (project.status !== 'GOZLEMEDE') {
      return res.status(409).json({
        success: false,
        message: 'Bu təklif artıq təsdiqlənib və ya statusu dəyişdirilib.',
        error_code: 'PROPOSAL_ALREADY_PROCESSED',
        details: null,
      });
    }

    const updated = await prisma.$transaction(async (tx) => {
      const updateRes = await tx.project.updateMany({
        where: { id: project.id, status: 'GOZLEMEDE' },
        data: { status: 'AKTIV' },
      });

      if (updateRes.count === 0) {
        return null;
      }

      const proj = await tx.project.findUnique({
        where: { id: project.id },
        select: { id: true, status: true, updated_at: true },
      });

      await tx.auditLog.create({
        data: {
          actor_id: null,
          action: 'CLIENT_APPROVED_PROPOSAL',
          target_table: 'projects',
          target_id: project.id,
          details: {
            project_name: project.name,
            client_name: project.client_name,
            magic_token: project.magic_token,
            ...(cleanedComment ? { client_comment: cleanedComment } : {}),
          },
        },
      });

      return proj;
    });

    if (!updated) {
      return res.status(409).json({
        success: false,
        message: 'Bu təklif artıq təsdiqlənib və ya statusu dəyişdirilib.',
        error_code: 'PROPOSAL_ALREADY_PROCESSED',
        details: null,
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Təklif uğurla təsdiqləndi! Layihəniz icra qrafikinə əlavə olundu.',
      data: {
        id: updated.id,
        status: updated.status,
        updated_at: updated.updated_at,
      },
    });
  } catch (error) {
    console.error('public approveProposal xətası:', error);
    return res.status(500).json({
      success: false,
      message: 'Daxili server xətası baş verdi.',
      error_code: 'INTERNAL_SERVER_ERROR',
      details: null,
    });
  }
};

/**
 * POST /api/public/p/:magicToken/confirm-handover
 * Blok 4: 100% bitmiş obyekti müştərinin birbaşa təhvil alıb TAMAMLANDI etməsi
 */
const confirmHandover = async (req, res) => {
  try {
    const magicToken = String(req.params.magicToken || '').trim();
    if (!magicToken) {
      return checkProjectAccess(null, res);
    }

    const { otp_code } = req.body || {};

    const project = await prisma.project.findUnique({
      where: { magic_token: magicToken },
      select: {
        id: true,
        name: true,
        client_name: true,
        magic_token: true,
        status: true,
        otp_code: true,
        warranty_years: true,
        stages: {
          select: {
            target_m2: true,
            completed_m2: true,
          },
        },
      },
    });

    if (!checkProjectAccess(project, res)) return;

    if (project.status === 'TAMAMLANDI') {
      return res.status(409).json({
        success: false,
        message: 'Bu layihə artıq təhvil verilib və tamamlanıb.',
        error_code: 'PROJECT_ALREADY_COMPLETED',
        details: null,
      });
    }

    if (project.status !== 'AKTIV') {
      return res.status(400).json({
        success: false,
        message: 'Yalnız aktiv statuslu layihə təhvil alına bilər.',
        error_code: 'PROJECT_NOT_ACTIVE',
        details: null,
      });
    }

    const { totalTargetM2, totalCompletedM2 } = calculateProjectM2(project.stages);
    if (totalTargetM2 <= 0 || totalCompletedM2 < totalTargetM2) {
      return res.status(400).json({
        success: false,
        message: 'Bütün mərhələlər 100% bitmədən iş təhvil alına bilməz.',
        error_code: 'PROJECT_NOT_100_PERCENT',
        details: null,
      });
    }

    const providedOtp =
      otp_code !== undefined && otp_code !== null ? String(otp_code).trim() : '';
    if (providedOtp) {
      if (!project.otp_code || String(project.otp_code).trim() !== providedOtp) {
        return res.status(400).json({
          success: false,
          message: 'Təqdim edilən 4 rəqəmli OTP kodu yanlışdır.',
          error_code: 'INVALID_OTP_CODE',
          details: null,
        });
      }
    }

    const updated = await prisma.$transaction(async (tx) => {
      const updateRes = await tx.project.updateMany({
        where: { id: project.id, status: 'AKTIV' },
        data: {
          status: 'TAMAMLANDI',
          completed_at: new Date(),
        },
      });

      if (updateRes.count === 0) {
        return null;
      }

      const proj = await tx.project.findUnique({
        where: { id: project.id },
        select: {
          id: true,
          status: true,
          completed_at: true,
          warranty_years: true,
        },
      });

      await tx.auditLog.create({
        data: {
          actor_id: null,
          action: 'CLIENT_CONFIRMED_HANDOVER',
          target_table: 'projects',
          target_id: project.id,
          details: {
            project_name: project.name,
            client_name: project.client_name,
            magic_token: project.magic_token,
          },
        },
      });

      return proj;
    });

    if (!updated) {
      return res.status(409).json({
        success: false,
        message: 'Bu layihə artıq təhvil verilib və tamamlanıb.',
        error_code: 'PROJECT_ALREADY_COMPLETED',
        details: null,
      });
    }

    return res.status(200).json({
      success: true,
      message:
        'Təbriklər! İşin təhvili rəsmən təsdiqləndi və Elektron Zəmanət Talonunuz aktivləşdirildi.',
      data: {
        id: updated.id,
        status: updated.status,
        completed_at: updated.completed_at,
        warranty_years: updated.warranty_years,
      },
    });
  } catch (error) {
    console.error('public confirmHandover xətası:', error);
    return res.status(500).json({
      success: false,
      message: 'Daxili server xətası baş verdi.',
      error_code: 'INTERNAL_SERVER_ERROR',
      details: null,
    });
  }
};

module.exports = {
  getProjectByMagicToken,
  approveProposal,
  confirmHandover,
};
