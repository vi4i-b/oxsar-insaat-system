const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const prisma = require('../config/prisma');
const { formatDateOnly, getBakuTime, getBakuToday, parseDateOnlyUTC } = require('../utils/date');
const { computeWorkerCurrentPeriod } = require('../utils/payroll.helper');
const { deleteDailyLogMedia, uploadDailyLogMedia } = require('../services/storage.service');

function buildPhoneCandidates(rawPhone) {
  const trimmed = String(rawPhone || '').trim();
  const digits = trimmed.replace(/[^\d]/g, '');
  const candidates = new Set();

  if (trimmed) candidates.add(trimmed);
  if (digits) candidates.add(digits);

  if (digits.startsWith('0') && digits.length === 10) {
    const sub = digits.slice(1);
    candidates.add(`+994${sub}`);
    candidates.add(`994${sub}`);
  } else if (digits.startsWith('994') && digits.length === 12) {
    const sub = digits.slice(3);
    candidates.add(`+${digits}`);
    candidates.add(`0${sub}`);
  } else if (digits.length === 9) {
    candidates.add(`+994${digits}`);
    candidates.add(`0${digits}`);
  }

  return Array.from(candidates);
}

function parseHelperIds(rawHelperIds) {
  if (!rawHelperIds) return [];
  if (Array.isArray(rawHelperIds)) {
    return rawHelperIds.map((id) => String(id).trim()).filter(Boolean);
  }
  try {
    const parsed = JSON.parse(String(rawHelperIds));
    if (Array.isArray(parsed)) {
      return parsed.map((id) => String(id).trim()).filter(Boolean);
    }
    return [];
  } catch {
    return [];
  }
}

function formatShiftLog(log, workerMap) {
  const helpers = Array.isArray(log.helper_ids)
    ? log.helper_ids
        .map((hId) => workerMap.get(hId))
        .filter(Boolean)
        .map((h) => ({
          id: h.id,
          full_name: h.full_name,
          role: h.role,
        }))
    : [];

  return {
    id: log.id,
    project_id: log.project_id,
    project_name: log.project ? log.project.name : '',
    project_address: log.project ? log.project.address : '',
    work_date: formatDateOnly(log.work_date),
    morning_time: log.morning_time || '',
    morning_media_url: log.morning_media_url || '',
    evening_time: log.evening_time || null,
    evening_media_url: log.evening_media_url || null,
    stage_id: log.stage_id || null,
    stage_name: log.stage ? log.stage.stage_name : null,
    done_m2: Number(log.done_m2 || 0),
    material_note: log.material_note || null,
    is_below_norm: Boolean(log.is_below_norm),
    helpers,
    status: log.status,
  };
}

/**
 * POST /api/usta/login
 * Usta telefon + 4 rəqəmli PIN kodu ilə giriş
 */
const login = async (req, res) => {
  try {
    const { phone, pin } = req.body || {};

    if (!phone || !String(phone).trim() || !pin || !/^\d{4}$/.test(String(pin))) {
      return res.status(400).json({
        success: false,
        message: 'Telefon nömrəsi və 4 rəqəmli PIN kod daxil edilməlidir.',
        error_code: 'VALIDATION_ERROR',
        details: {
          phone: !phone || !String(phone).trim() ? 'Telefon nömrəsi daxil edilməlidir.' : null,
          pin: !pin || !/^\d{4}$/.test(String(pin)) ? '4 rəqəmli PIN kod daxil edilməlidir.' : null,
        },
      });
    }

    const candidates = buildPhoneCandidates(phone);
    const worker = await prisma.worker.findFirst({
      where: { phone: { in: candidates } },
    });

    if (!worker) {
      return res.status(401).json({
        success: false,
        message: 'Telefon nömrəsi və ya PIN kod yanlışdır.',
        error_code: 'INVALID_CREDENTIALS',
        details: null,
      });
    }

    if (worker.role !== 'USTA') {
      return res.status(403).json({
        success: false,
        message: 'Bu portal yalnız qeydiyyatlı ustalar üçündür.',
        error_code: 'ACCESS_DENIED',
        details: null,
      });
    }

    if (!worker.is_active) {
      return res.status(403).json({
        success: false,
        message: 'Hesabınız müdir tərəfindən deaktiv edilib.',
        error_code: 'ACCOUNT_DEACTIVATED',
        details: null,
      });
    }

    if (!worker.pin_hash) {
      return res.status(401).json({
        success: false,
        message: 'Bu hesaba mobil PIN kod təyin edilməyib.',
        error_code: 'INVALID_CREDENTIALS',
        details: null,
      });
    }

    const isPinMatch = await bcrypt.compare(String(pin), worker.pin_hash);
    if (!isPinMatch) {
      return res.status(401).json({
        success: false,
        message: 'Telefon nömrəsi və ya PIN kod yanlışdır.',
        error_code: 'INVALID_CREDENTIALS',
        details: null,
      });
    }

    const secret = process.env.JWT_SECRET || 'oxsar_insaat_super_secret_key_2026';
    const expiresIn = 604800; // 7 gün

    const token = jwt.sign(
      {
        worker_id: worker.id,
        full_name: worker.full_name,
        role: worker.role,
        phone: worker.phone,
      },
      secret,
      { expiresIn: '7d' }
    );

    return res.status(200).json({
      success: true,
      message: `Xoş gəldiniz, ${worker.full_name}!`,
      data: {
        access_token: token,
        token_type: 'Bearer',
        expires_in: expiresIn,
        usta: {
          id: worker.id,
          full_name: worker.full_name,
          role: 'USTA',
          phone: worker.phone,
          daily_wage: Number(worker.daily_wage),
          is_active: worker.is_active,
        },
      },
    });
  } catch (error) {
    console.error('usta login xətası:', error);
    return res.status(500).json({
      success: false,
      message: 'Daxili server xətası baş verdi.',
      error_code: 'INTERNAL_SERVER_ERROR',
      details: null,
    });
  }
};

/**
 * GET /api/usta/me
 * Cari usta profilini yoxlamaq
 */
const getMe = async (req, res) => {
  try {
    const worker = req.user;

    return res.status(200).json({
      success: true,
      message: 'Usta profili təqdim edildi.',
      data: {
        id: worker.id,
        full_name: worker.full_name,
        role: 'USTA',
        phone: worker.phone,
        daily_wage: Number(worker.daily_wage),
        is_active: worker.is_active,
      },
    });
  } catch (error) {
    console.error('usta getMe xətası:', error);
    return res.status(500).json({
      success: false,
      message: 'Daxili server xətası baş verdi.',
      error_code: 'INTERNAL_SERVER_ERROR',
      details: null,
    });
  }
};

/**
 * GET /api/usta/projects
 * Yalnız AKTIV statuslu obyektlər və mərhələ qalıqları (kommersiya qiymətləri olmadan)
 */
const getActiveProjects = async (req, res) => {
  try {
    const projects = await prisma.project.findMany({
      where: { status: 'AKTIV' },
      orderBy: { created_at: 'desc' },
      include: {
        stages: {
          include: {
            work_type: {
              select: { id: true, name: true, daily_norm_m2: true },
            },
          },
          orderBy: { created_at: 'asc' },
        },
      },
    });

    const formatted = projects.map((proj) => {
      const stages = proj.stages.map((stg) => {
        const targetM2 = Number(stg.target_m2);
        const completedM2 = Number(stg.completed_m2);
        const remainingM2 = Number(Math.max(0, targetM2 - completedM2).toFixed(2));
        const stageProgress =
          targetM2 > 0 ? Number(((completedM2 / targetM2) * 100).toFixed(1)) : 0;

        return {
          id: stg.id,
          work_type_id: stg.work_type_id,
          work_type_name: stg.work_type ? stg.work_type.name : '',
          daily_norm_m2: stg.work_type ? Number(stg.work_type.daily_norm_m2) : 0,
          stage_name: stg.stage_name,
          target_m2: targetM2,
          completed_m2: completedM2,
          remaining_m2: remainingM2,
          progress_percent: stageProgress,
          is_completed: targetM2 > 0 && completedM2 >= targetM2,
        };
      });

      const totalTargetM2 = Number(
        stages.reduce((sum, s) => sum + s.target_m2, 0).toFixed(2)
      );
      const totalCompletedM2 = Number(
        stages.reduce((sum, s) => sum + s.completed_m2, 0).toFixed(2)
      );
      const progressPercent =
        totalTargetM2 > 0
          ? Number(((totalCompletedM2 / totalTargetM2) * 100).toFixed(1))
          : 0;

      return {
        id: proj.id,
        name: proj.name,
        address: proj.address,
        client_name: proj.client_name,
        supply_type: proj.supply_type,
        material_brand: proj.material_brand,
        total_target_m2: totalTargetM2,
        total_completed_m2: totalCompletedM2,
        progress_percent: progressPercent,
        is_ready_for_otp: totalTargetM2 > 0 && totalCompletedM2 >= totalTargetM2,
        stages,
      };
    });

    return res.status(200).json({
      success: true,
      message: 'Aktiv obyektlərin siyahısı təqdim edildi.',
      data: formatted,
    });
  } catch (error) {
    console.error('usta getActiveProjects xətası:', error);
    return res.status(500).json({
      success: false,
      message: 'Daxili server xətası baş verdi.',
      error_code: 'INTERNAL_SERVER_ERROR',
      details: null,
    });
  }
};

/**
 * GET /api/usta/helpers
 * Səhər çekini zamanı briqada seçimi üçün aktiv fəhlə/ustalar (özü xaric)
 */
const getHelpers = async (req, res) => {
  try {
    const helpers = await prisma.worker.findMany({
      where: {
        is_active: true,
        role: { in: ['FEHLE', 'USTA'] },
        id: { not: req.user.id },
      },
      select: {
        id: true,
        full_name: true,
        role: true,
        phone: true,
      },
      orderBy: [{ role: 'asc' }, { full_name: 'asc' }],
    });

    return res.status(200).json({
      success: true,
      message: 'Briqada heyəti siyahısı təqdim edildi.',
      data: helpers,
    });
  } catch (error) {
    console.error('usta getHelpers xətası:', error);
    return res.status(500).json({
      success: false,
      message: 'Daxili server xətası baş verdi.',
      error_code: 'INTERNAL_SERVER_ERROR',
      details: null,
    });
  }
};

/**
 * GET /api/usta/daily-logs/today
 * Bu günki iş növbəsi vəziyyəti (OPEN növbə və bu gün bağlanmış CLOSED hesabatlar)
 */
const getTodayLogs = async (req, res) => {
  try {
    const todayDate = getBakuToday();
    const todayDateObj = parseDateOnlyUTC(todayDate);

    const [openLogRaw, closedLogsRaw, workers] = await Promise.all([
      prisma.dailyLog.findFirst({
        where: {
          usta_id: req.user.id,
          status: 'OPEN',
        },
        orderBy: { created_at: 'desc' },
        include: {
          project: { select: { id: true, name: true, address: true } },
          stage: { select: { id: true, stage_name: true } },
        },
      }),
      prisma.dailyLog.findMany({
        where: {
          usta_id: req.user.id,
          status: 'CLOSED',
          work_date: todayDateObj,
        },
        orderBy: { created_at: 'desc' },
        include: {
          project: { select: { id: true, name: true, address: true } },
          stage: { select: { id: true, stage_name: true } },
        },
      }),
      prisma.worker.findMany({
        select: { id: true, full_name: true, role: true },
      }),
    ]);

    const workerMap = new Map(workers.map((w) => [w.id, w]));

    return res.status(200).json({
      success: true,
      message: 'Bu günki iş növbəsi məlumatı gətirildi.',
      data: {
        today_date: todayDate,
        open_log: openLogRaw ? formatShiftLog(openLogRaw, workerMap) : null,
        closed_logs_today: closedLogsRaw.map((l) => formatShiftLog(l, workerMap)),
      },
    });
  } catch (error) {
    console.error('usta getTodayLogs xətası:', error);
    return res.status(500).json({
      success: false,
      message: 'Daxili server xətası baş verdi.',
      error_code: 'INTERNAL_SERVER_ERROR',
      details: null,
    });
  }
};

/**
 * POST /api/usta/daily-logs/morning
 * Addım 1: Səhər çekini ("İŞƏ BAŞLADIM") + canlı kamera foto/video
 */
const morningCheckIn = async (req, res) => {
  let uploadedMedia = null;

  try {
    const { project_id, helper_ids: rawHelperIds } = req.body || {};

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'İşə başlamazdan əvvəl canlı kamera fotosu və ya videosu mütləq çəkilməlidir.',
        error_code: 'MEDIA_REQUIRED',
        details: null,
      });
    }

    if (!project_id || !String(project_id).trim()) {
      return res.status(400).json({
        success: false,
        message: 'Aktiv obyekt seçilməlidir.',
        error_code: 'VALIDATION_ERROR',
        details: { project_id: 'Obyekt ID-si mütləqdir.' },
      });
    }

    const cleanProjectId = String(project_id).trim();

    const [existingOpenShift, project] = await Promise.all([
      prisma.dailyLog.findFirst({
        where: {
          usta_id: req.user.id,
          status: 'OPEN',
        },
      }),
      prisma.project.findUnique({
        where: { id: cleanProjectId },
      }),
    ]);

    if (existingOpenShift) {
      return res.status(409).json({
        success: false,
        message: 'Hazırda açıq iş növbəniz var. Yeni işə başlamazdan əvvəl mövcud günü bağlayın.',
        error_code: 'OPEN_SHIFT_ALREADY_EXISTS',
        details: null,
      });
    }

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Seçilmiş obyekt tapılmadı.',
        error_code: 'PROJECT_NOT_FOUND',
        details: null,
      });
    }

    if (project.status !== 'AKTIV') {
      return res.status(400).json({
        success: false,
        message: 'Yalnız AKTIV statuslu obyektlərdə iş günü açmaq olar.',
        error_code: 'PROJECT_NOT_ACTIVE',
        details: null,
      });
    }

    const requestedHelperIds = Array.from(new Set(parseHelperIds(rawHelperIds))).filter(
      (id) => id !== req.user.id
    );

    let validHelperIds = [];
    if (requestedHelperIds.length > 0) {
      const validHelpers = await prisma.worker.findMany({
        where: {
          id: { in: requestedHelperIds },
          is_active: true,
          role: { in: ['FEHLE', 'USTA'] },
        },
        select: { id: true },
      });
      validHelperIds = validHelpers.map((h) => h.id);
    }

    const todayDate = getBakuToday();
    const morningTime = getBakuTime();

    uploadedMedia = await uploadDailyLogMedia({
      file: req.file,
      folder: 'morning',
      projectId: project.id,
      workDate: todayDate,
    });

    const createdLog = await prisma.$transaction(async (tx) => {
      const log = await tx.dailyLog.create({
        data: {
          project_id: project.id,
          usta_id: req.user.id,
          helper_ids: validHelperIds,
          work_date: parseDateOnlyUTC(todayDate),
          morning_time: morningTime,
          morning_media_url: uploadedMedia.url,
          done_m2: 0,
          status: 'OPEN',
        },
      });

      await tx.auditLog.create({
        data: {
          actor_id: req.user.id,
          action: 'USTA_MORNING_CHECKIN',
          target_table: 'daily_logs',
          target_id: log.id,
          details: {
            project_id: project.id,
            project_name: project.name,
            helper_ids: validHelperIds,
            morning_time: morningTime,
          },
        },
      });

      return log;
    });

    return res.status(201).json({
      success: true,
      message: 'Səhər çekini təsdiqləndi. İş gününüz uğurla başladı!',
      data: {
        id: createdLog.id,
        project_id: createdLog.project_id,
        project_name: project.name,
        work_date: formatDateOnly(createdLog.work_date),
        morning_time: createdLog.morning_time,
        morning_media_url: createdLog.morning_media_url,
        helper_ids: createdLog.helper_ids,
        status: 'OPEN',
      },
    });
  } catch (error) {
    if (uploadedMedia && uploadedMedia.path) {
      await deleteDailyLogMedia(uploadedMedia.path);
    }
    console.error('usta morningCheckIn xətası:', error);
    return res.status(500).json({
      success: false,
      message: 'Daxili server xətası baş verdi.',
      error_code: 'INTERNAL_SERVER_ERROR',
      details: null,
    });
  }
};

/**
 * POST /api/usta/daily-logs/:id/evening
 * Addım 2: Axşam çekini ("İŞ GÜNÜNÜ BİTİR") + mərhələ, m² və canlı kamera çəkilişi
 */
const eveningCheckOut = async (req, res) => {
  let uploadedMedia = null;

  try {
    const { id } = req.params;
    const { stage_id, done_m2, material_note } = req.body || {};

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Görülmüş işin canlı kamera fotosu və ya videosu mütləq əlavə edilməlidir.',
        error_code: 'MEDIA_REQUIRED',
        details: null,
      });
    }

    const doneM2Num = Number(done_m2);
    if (!stage_id || !String(stage_id).trim() || Number.isNaN(doneM2Num) || doneM2Num <= 0) {
      return res.status(400).json({
        success: false,
        message: 'İşlənən mərhələ və görülən müsbət m² həcmi daxil edilməlidir.',
        error_code: 'VALIDATION_ERROR',
        details: null,
      });
    }

    const existingLog = await prisma.dailyLog.findUnique({
      where: { id },
    });

    if (!existingLog) {
      return res.status(404).json({
        success: false,
        message: 'Bağlanacaq iş növbəsi tapılmadı.',
        error_code: 'LOG_NOT_FOUND',
        details: null,
      });
    }

    if (existingLog.usta_id !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Bu iş növbəsini yalnız onu açan usta bağlaya bilər.',
        error_code: 'ACCESS_DENIED',
        details: null,
      });
    }

    if (existingLog.status === 'CLOSED') {
      return res.status(409).json({
        success: false,
        message: 'Bu növbə artıq bağlanıb. Dəyişiklik üçün Müdirə müraciət edin.',
        error_code: 'LOG_ALREADY_CLOSED',
        details: null,
      });
    }

    const stage = await prisma.projectStage.findUnique({
      where: { id: String(stage_id).trim() },
      include: { work_type: true },
    });

    if (!stage || stage.project_id !== existingLog.project_id) {
      return res.status(400).json({
        success: false,
        message: 'Seçilmiş mərhələ bu obyektə aid deyil.',
        error_code: 'INVALID_STAGE',
        details: null,
      });
    }

    const stageTargetM2 = Number(stage.target_m2);
    const stageCompletedBefore = Number(stage.completed_m2);
    const remainingM2 = Number(Math.max(0, stageTargetM2 - stageCompletedBefore).toFixed(2));

    if (doneM2Num > remainingM2 + 0.0001) {
      return res.status(400).json({
        success: false,
        message: `Daxil edilən m² (${doneM2Num} m²) mərhələnin qalıq həcmindən (${remainingM2} m²) çoxdur.`,
        error_code: 'EXCEEDS_STAGE_REMAINING_M2',
        details: {
          remaining_m2: remainingM2,
        },
      });
    }

    const dailyNormM2 = stage.work_type ? Number(stage.work_type.daily_norm_m2) : 0;
    const isBelowNorm = dailyNormM2 > 0 ? doneM2Num < dailyNormM2 : false;
    const eveningTime = getBakuTime();
    const cleanedNote =
      material_note && String(material_note).trim() ? String(material_note).trim() : null;

    uploadedMedia = await uploadDailyLogMedia({
      file: req.file,
      folder: 'evening',
      projectId: existingLog.project_id,
      workDate: formatDateOnly(existingLog.work_date),
    });

    const txResult = await prisma.$transaction(async (tx) => {
      const updatedLog = await tx.dailyLog.update({
        where: { id },
        data: {
          stage_id: stage.id,
          done_m2: doneM2Num,
          material_note: cleanedNote,
          evening_time: eveningTime,
          evening_media_url: uploadedMedia.url,
          is_below_norm: isBelowNorm,
          status: 'CLOSED',
        },
      });

      const stageAgg = await tx.dailyLog.aggregate({
        where: {
          stage_id: stage.id,
          status: 'CLOSED',
        },
        _sum: { done_m2: true },
      });

      const updatedStageCompletedM2 = Number(stageAgg._sum.done_m2 || 0);

      const updatedStage = await tx.projectStage.update({
        where: { id: stage.id },
        data: { completed_m2: updatedStageCompletedM2 },
      });

      const projectStages = await tx.projectStage.findMany({
        where: { project_id: existingLog.project_id },
      });

      const totalTargetM2 = Number(
        projectStages.reduce((sum, s) => sum + Number(s.target_m2), 0).toFixed(2)
      );
      const totalCompletedM2 = Number(
        projectStages.reduce((sum, s) => sum + Number(s.completed_m2), 0).toFixed(2)
      );

      await tx.auditLog.create({
        data: {
          actor_id: req.user.id,
          action: 'USTA_EVENING_CHECKOUT',
          target_table: 'daily_logs',
          target_id: updatedLog.id,
          details: {
            project_id: existingLog.project_id,
            stage_id: stage.id,
            stage_name: stage.stage_name,
            done_m2: doneM2Num,
            is_below_norm: isBelowNorm,
            material_note: cleanedNote,
            evening_time: eveningTime,
          },
        },
      });

      return {
        updatedLog,
        updatedStage,
        totalTargetM2,
        totalCompletedM2,
      };
    });

    const stgTarget = Number(txResult.updatedStage.target_m2);
    const stgCompleted = Number(txResult.updatedStage.completed_m2);
    const stgPercent = stgTarget > 0 ? Number(((stgCompleted / stgTarget) * 100).toFixed(1)) : 0;

    const projTarget = txResult.totalTargetM2;
    const projCompleted = txResult.totalCompletedM2;
    const projPercent =
      projTarget > 0 ? Number(((projCompleted / projTarget) * 100).toFixed(1)) : 0;

    return res.status(200).json({
      success: true,
      message: 'Axşam hesabatı təsdiqləndi! Görülən m² və günün əmək haqqı qeydə alındı.',
      data: {
        id: txResult.updatedLog.id,
        status: 'CLOSED',
        evening_time: txResult.updatedLog.evening_time,
        evening_media_url: txResult.updatedLog.evening_media_url,
        done_m2: Number(txResult.updatedLog.done_m2),
        is_below_norm: txResult.updatedLog.is_below_norm,
        stage_progress: {
          id: txResult.updatedStage.id,
          completed_m2: stgCompleted,
          target_m2: stgTarget,
          progress_percent: stgPercent,
        },
        project_progress: {
          total_completed_m2: projCompleted,
          total_target_m2: projTarget,
          progress_percent: projPercent,
          is_ready_for_otp: projTarget > 0 && projCompleted >= projTarget,
        },
      },
    });
  } catch (error) {
    if (uploadedMedia && uploadedMedia.path) {
      await deleteDailyLogMedia(uploadedMedia.path);
    }
    console.error('usta eveningCheckOut xətası:', error);
    return res.status(500).json({
      success: false,
      message: 'Daxili server xətası baş verdi.',
      error_code: 'INTERNAL_SERVER_ERROR',
      details: null,
    });
  }
};

/**
 * POST /api/usta/projects/:id/complete-otp
 * Müştərinin 4 rəqəmli OTP kodu ilə 100% bitmiş obyekti TAMAMLANDI olaraq bağlamaq
 */
const completeProjectWithOtp = async (req, res) => {
  try {
    const { id } = req.params;
    const { otp_code } = req.body || {};

    if (!otp_code || !/^\d{4}$/.test(String(otp_code).trim())) {
      return res.status(400).json({
        success: false,
        message: 'Müştəri təhvil OTP kodu 4 rəqəmdən ibarət olmalıdır.',
        error_code: 'INVALID_OTP_CODE',
        details: null,
      });
    }

    const project = await prisma.project.findUnique({
      where: { id },
      include: { stages: true },
    });

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Obyekt tapılmadı.',
        error_code: 'PROJECT_NOT_FOUND',
        details: null,
      });
    }

    if (project.status !== 'AKTIV') {
      return res.status(400).json({
        success: false,
        message: 'Yalnız aktiv statuslu obyekt OTP ilə təhvil verilə bilər.',
        error_code: 'PROJECT_NOT_ACTIVE',
        details: null,
      });
    }

    const totalTargetM2 = project.stages.reduce((sum, s) => sum + Number(s.target_m2), 0);
    const totalCompletedM2 = project.stages.reduce((sum, s) => sum + Number(s.completed_m2), 0);

    if (totalTargetM2 <= 0 || totalCompletedM2 < totalTargetM2) {
      return res.status(400).json({
        success: false,
        message: 'Bütün mərhələlər 100% bitmədən təhvil verilə bilməz.',
        error_code: 'PROJECT_NOT_100_PERCENT',
        details: null,
      });
    }

    if (!project.otp_code || String(project.otp_code).trim() !== String(otp_code).trim()) {
      return res.status(400).json({
        success: false,
        message: 'Müştəri təhvil OTP kodu yanlışdır.',
        error_code: 'INVALID_OTP_CODE',
        details: null,
      });
    }

    const updated = await prisma.$transaction(async (tx) => {
      const proj = await tx.project.update({
        where: { id },
        data: {
          status: 'TAMAMLANDI',
          completed_at: new Date(),
        },
      });

      await tx.auditLog.create({
        data: {
          actor_id: req.user.id,
          action: 'COMPLETE_PROJECT_OTP',
          target_table: 'projects',
          target_id: proj.id,
          details: {
            project_name: proj.name,
            completed_by_usta: req.user.full_name,
          },
        },
      });

      return proj;
    });

    return res.status(200).json({
      success: true,
      message: "OTP təsdiqləndi! Layihə rəsmən 'Tamamlandı' olaraq bağlandı.",
      data: {
        project_id: updated.id,
        status: 'TAMAMLANDI',
        completed_at: updated.completed_at,
      },
    });
  } catch (error) {
    console.error('usta completeProjectWithOtp xətası:', error);
    return res.status(500).json({
      success: false,
      message: 'Daxili server xətası baş verdi.',
      error_code: 'INTERNAL_SERVER_ERROR',
      details: null,
    });
  }
};

/**
 * GET /api/usta/wallet
 * Addım 3: "Mənim Hesabım" — ustanın şəxsi maaş, avans, iş günü balansı (Read-Only)
 */
const getWallet = async (req, res) => {
  try {
    const worker = req.user;

    const [settlements, allClosedLogs, recentLogsRaw, allAdvances] = await Promise.all([
      prisma.salarySettlement.findMany({
        where: { worker_id: worker.id },
        orderBy: { paid_at: 'desc' },
      }),
      prisma.dailyLog.findMany({
        where: {
          status: 'CLOSED',
          OR: [{ usta_id: worker.id }, { helper_ids: { has: worker.id } }],
        },
        select: {
          usta_id: true,
          helper_ids: true,
          work_date: true,
          created_at: true,
          updated_at: true,
        },
      }),
      prisma.dailyLog.findMany({
        where: {
          OR: [{ usta_id: worker.id }, { helper_ids: { has: worker.id } }],
        },
        include: {
          project: { select: { name: true } },
          stage: { select: { stage_name: true } },
        },
        orderBy: [{ work_date: 'desc' }, { created_at: 'desc' }],
        take: 30,
      }),
      prisma.advance.findMany({
        where: { worker_id: worker.id },
        orderBy: [{ given_date: 'desc' }, { created_at: 'desc' }],
      }),
    ]);

    const lastSettlement = settlements[0] || null;
    const cutoffMs = lastSettlement ? new Date(lastSettlement.paid_at).getTime() : 0;

    const currentPeriod = computeWorkerCurrentPeriod(
      worker,
      lastSettlement,
      allClosedLogs,
      allAdvances
    );

    const currentAdvances = allAdvances
      .filter((adv) => new Date(adv.created_at).getTime() > cutoffMs)
      .map((adv) => ({
        id: adv.id,
        amount: Number(adv.amount),
        given_date: formatDateOnly(adv.given_date),
        note: adv.note || null,
        created_at: adv.created_at,
      }));

    const recentLogs = recentLogsRaw.map((log) => ({
      id: log.id,
      work_date: formatDateOnly(log.work_date),
      project_name: log.project ? log.project.name : '',
      stage_name: log.stage ? log.stage.stage_name : '',
      done_m2: Number(log.done_m2 || 0),
      morning_time: log.morning_time || '',
      evening_time: log.evening_time || null,
      status: log.status,
      is_below_norm: Boolean(log.is_below_norm),
    }));

    const formattedSettlements = settlements.map((s) => ({
      id: s.id,
      period_start: formatDateOnly(s.period_start),
      period_end: formatDateOnly(s.period_end),
      worked_days: s.worked_days,
      gross_salary: Number(s.gross_salary),
      total_advances: Number(s.total_advances),
      net_paid: Number(s.net_paid),
      paid_at: s.paid_at,
    }));

    return res.status(200).json({
      success: true,
      message: 'Şəxsi balans məlumatları gətirildi.',
      data: {
        worker: {
          id: worker.id,
          full_name: worker.full_name,
          role: 'USTA',
          phone: worker.phone,
          daily_wage: Number(worker.daily_wage),
        },
        current_period: currentPeriod,
        advances: currentAdvances,
        recent_logs: recentLogs,
        settlements: formattedSettlements,
      },
    });
  } catch (error) {
    console.error('usta getWallet xətası:', error);
    return res.status(500).json({
      success: false,
      message: 'Daxili server xətası baş verdi.',
      error_code: 'INTERNAL_SERVER_ERROR',
      details: null,
    });
  }
};

module.exports = {
  login,
  getMe,
  getActiveProjects,
  getHelpers,
  getTodayLogs,
  morningCheckIn,
  eveningCheckOut,
  completeProjectWithOtp,
  getWallet,
};
