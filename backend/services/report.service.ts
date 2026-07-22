import PDFDocument from 'pdfkit';
import prisma from '../config/prisma';
import { getISTStartOfDay, getISTEndOfDay, getISTStartOfMonth } from '../utils/date';

export class ReportService {

  // ── Shared helpers ─────────────────────────────────────────────────────────

  private buildDateRange(startDate?: Date, endDate?: Date) {
    if (!startDate && !endDate) return undefined;
    const range: any = {};
    if (startDate) range.gte = getISTStartOfDay(startDate);
    if (endDate) range.lte = getISTEndOfDay(endDate);
    return range;
  }

  // Helper to convert BigInt to Number for JSON serialization
  private serializeBigInt(data: any): any {
    return JSON.parse(
      JSON.stringify(data, (key, value) => {
        return typeof value === 'bigint' ? Number(value) : value;
      })
    );
  }

  // ── Lead Analytics ─────────────────────────────────────────────────────────

  async getLeadAnalytics(userId?: string, role?: any, tenantId?: string, startDate?: Date, endDate?: Date) {
    const roleType = typeof role === 'object' && role !== null ? role.type : role;
    const isTeamMember = roleType === 'STANDARDUSER';

    const baseFilter: any = {};
    if (isTeamMember && userId) baseFilter.assignedId = userId;
    if (tenantId) baseFilter.tenantId = tenantId;

    const dateRange = this.buildDateRange(startDate, endDate);
    const filteredFilter = dateRange ? { ...baseFilter, createdAt: dateRange } : baseFilter;

    const [leadsBySource, leadsByStage] = await Promise.all([
      prisma.lead.groupBy({
        by: ['leadSource'],
        where: filteredFilter,
        _count: { id: true },
      }),
      prisma.lead.groupBy({
        by: ['stage'],
        where: filteredFilter,
        _count: { id: true },
      }),
    ]);

    // Build parameterised raw SQL for daily lead counts
    const conditions: string[] = ['1=1'];
    const params: any[] = [];
    let paramIdx = 1;

    if (isTeamMember && userId) {
      conditions.push(`"counselorId" = $${paramIdx++}`);
      params.push(userId);
    }
    if (tenantId) {
      conditions.push(`"tenantId" = $${paramIdx++}`);
      params.push(tenantId);
    }
    if (startDate) {
      conditions.push(`"createdAt" >= $${paramIdx++}`);
      params.push(getISTStartOfDay(startDate));
    }
    if (endDate) {
      conditions.push(`"createdAt" <= $${paramIdx++}`);
      params.push(getISTEndOfDay(endDate));
    }

    const dailyQuery = `
      SELECT CAST("createdAt" AS DATE) as date, COUNT(id)::int as count
      FROM "Lead"
      WHERE ${conditions.join(' AND ')}
      GROUP BY CAST("createdAt" AS DATE)
      ORDER BY date DESC
      LIMIT 30
    `;

    const monthlyQuery = `
      SELECT TO_CHAR(DATE_TRUNC('month', "createdAt"), 'Mon YY') as month,
             COUNT(id)::int as count,
             DATE_TRUNC('month', "createdAt") as month_date
      FROM "Lead"
      WHERE ${conditions.join(' AND ')}
      GROUP BY DATE_TRUNC('month', "createdAt")
      ORDER BY month_date ASC
      LIMIT 12
    `;

    const today = getISTStartOfDay(new Date());

    const [dailyLeadsRaw, monthlyLeadsRaw, leadsToday, interactionToday, pendingFollowUps, counselingToday] = await Promise.all([
      prisma.$queryRawUnsafe(dailyQuery, ...params),
      prisma.$queryRawUnsafe(monthlyQuery, ...params),
      prisma.lead.count({ where: { ...baseFilter, createdAt: { gte: today } } }),
      prisma.communicationLog.count({ where: { ...baseFilter, timestamp: { gte: today } } }),
      prisma.followUp.count({ where: { ...baseFilter, completedAt: null } }),
      prisma.counselingLog.count({ where: { ...baseFilter, createdAt: { gte: today } } }),
    ]);

    return {
      leadsToday,
      interactionToday,
      pendingFollowUps,
      counselingToday,
      leadsBySource,
      leadsByStage,
      dailyLeads: this.serializeBigInt(dailyLeadsRaw),
      monthlyLeads: this.serializeBigInt(monthlyLeadsRaw),
    };
  }

  // ── Conversion Funnel ──────────────────────────────────────────────────────

  async getConversionFunnel(userId?: string, role?: any, tenantId?: string, startDate?: Date, endDate?: Date) {
    const roleType = typeof role === 'object' && role !== null ? role.type : role;
    const isTeamMember = roleType === 'STANDARDUSER';

    const baseFilter: any = {};
    if (isTeamMember && userId) baseFilter.assignedId = userId;
    if (tenantId) baseFilter.tenantId = tenantId;

    const dateRange = this.buildDateRange(startDate, endDate);
    const filteredFilter = dateRange ? { ...baseFilter, createdAt: dateRange } : baseFilter;

    const appFilter: any = {};
    if (isTeamMember && userId) appFilter.lead = { assignedId: userId };
    if (tenantId) appFilter.tenantId = tenantId;
    const filteredAppFilter = dateRange ? { ...appFilter, createdAt: dateRange } : appFilter;

    const webinarFilter: any = { date: { gte: new Date() } };
    if (tenantId) webinarFilter.tenantId = tenantId;

    const [totalLeads, scheduledCounseling, submittedApplications, confirmedAdmissions] = await Promise.all([
      prisma.lead.count({ where: filteredFilter }),
      prisma.counselingLog.count({ where: filteredFilter }),
      prisma.application.count({
        where: {
          ...filteredAppFilter,
          status: { in: ['SUBMITTED', 'VERIFIED', 'VERIFICATION_PENDING'] }
        }
      }),
      prisma.admission.count({
        where: { application: { ...filteredAppFilter } }
      }),
    ]);

    return [
      { stage: 'Leads', count: totalLeads },
      { stage: 'Counseling', count: scheduledCounseling },
      { stage: 'Applications', count: submittedApplications },
      { stage: 'Admissions', count: confirmedAdmissions },
    ];
  }

  // ── Catalog / Program Performance ──────────────────────────────────────────

  async getCatalogPerformance(userId?: string, role?: any, tenantId?: string) {
    const roleType = typeof role === 'object' && role !== null ? role.type : role;
    const isTeamMember = roleType === 'STANDARDUSER';
    const filter: any = {};
    if (isTeamMember && userId) filter.leads = { some: { assignedId: userId } };
    if (tenantId) filter.tenantId = tenantId;

    return await (prisma.catalog as any).findMany({
      where: filter,
      select: {
        name: true,
        _count: {
          select: {
            applications: true,
            admissions: true,
          }
        }
      },
      orderBy: {
        applications: { _count: 'desc' }
      }
    });
  }

  // ── Financial Analytics ────────────────────────────────────────────────────

  async getFinancialAnalytics(userId?: string, role?: any, tenantId?: string, startDate?: Date, endDate?: Date) {
    const roleType = typeof role === 'object' && role !== null ? role.type : role;
    if (!['ADMIN', 'SUPERADMIN'].includes(roleType || '')) {
      return { revenueByMonth: [], feesByStatus: [], kpis: { totalRevenue: 0, totalCollected: 0, totalPending: 0, totalOverdue: 0 } };
    }

    const dateRange = this.buildDateRange(startDate, endDate);
    const feeWhere: any = {};
    if (tenantId) feeWhere.tenantId = tenantId;
    if (dateRange) feeWhere.createdAt = dateRange;


    // 1. Calculate Billed Fee Revenue by Month
    const feeConditions: string[] = ['1=1'];
    const feeParams: any[] = [];
    let feeIdx = 1;
    if (startDate) { feeConditions.push(`"tenantId" = $${feeIdx++}`); feeParams.push(tenantId); }
    if (startDate) { feeConditions.push(`"createdAt" >= $${feeIdx++}`); feeParams.push(getISTStartOfDay(startDate)); }
    if (endDate) {
      feeConditions.push(`"createdAt" <= $${feeIdx++}`); feeParams.push(getISTEndOfDay(endDate));
    }

    const feeBilledQuery = `
      SELECT TO_CHAR(DATE_TRUNC('month', "createdAt"), 'Mon YY') as month,
             SUM(amount) as billed,
             DATE_TRUNC('month', "createdAt") as month_date
      FROM "Fee"
      WHERE ${feeConditions.join(' AND ')}
      GROUP BY DATE_TRUNC('month', "createdAt")
      ORDER BY month_date ASC
    `;

    // 2. Calculate Collected Payment Revenue by Month
    const payConditions: string[] = [`status = 'SUCCESS'`];
    const payParams: any[] = [];
    let payIdx = 1;
    if (tenantId) { payConditions.push(`"tenantId" = $${payIdx++}`); payParams.push(tenantId); }
    if (startDate) { payConditions.push(`"createdAt" >= $${payIdx++}`); payParams.push(getISTStartOfDay(startDate)); }
    if (endDate) {
      payConditions.push(`"createdAt" <= $${payIdx++}`); payParams.push(getISTEndOfDay(endDate));
    }

    const revenueQuery = `
      SELECT TO_CHAR(DATE_TRUNC('month', "createdAt"), 'Mon YY') as month,
             SUM(amount) as collected,
             DATE_TRUNC('month', "createdAt") as month_date
      FROM "Payment"
      WHERE ${payConditions.join(' AND ')}
      GROUP BY DATE_TRUNC('month', "createdAt")
      ORDER BY month_date ASC
    `;

    const [feesRaw, revenueRaw] = (await Promise.all([
      prisma.$queryRawUnsafe(feeBilledQuery, ...feeParams),
      prisma.$queryRawUnsafe(revenueQuery, ...payParams),
    ])) as [any[], any[]];

    // Merge by month name
    const monthMap: Record<string, { month: string; revenue: number; collected: number; date: Date }> = {};
    feesRaw.forEach((f: any) => {
      monthMap[f.month] = {
        month: f.month,
        revenue: Number(f.billed) || 0,
        collected: 0,
        date: new Date(f.month_date),
      };
    });
    revenueRaw.forEach((r: any) => {
      if (!monthMap[r.month]) {
        monthMap[r.month] = {
          month: r.month,
          revenue: 0,
          collected: Number(r.collected) || 0,
          date: new Date(r.month_date),
        };
      } else {
        monthMap[r.month].collected = Number(r.collected) || 0;
      }
    });

    const revenueByMonth = Object.values(monthMap).sort((a, b) => a.date.getTime() - b.date.getTime());

    // 3. Dynamic paid, pending, overdue calculations
    const now = new Date();
    
    // Fetch all fees matching feeWhere, including their successful payments
    const fees = await prisma.fee.findMany({
      where: feeWhere,
      include: {
        payments: {
          where: { status: 'SUCCESS' },
          select: { amount: true }
        }
      }
    });


    let totalRevenue = 0;
    let totalPending = 0;
    let totalOverdue = 0;
    
    let paidCount = 0;
    let paidSum = 0;
    let pendingCount = 0;
    let pendingSum = 0;
    let overdueCount = 0;
    let overdueSum = 0;

    fees.forEach(fee => {
      totalRevenue += fee.amount;
      const paidAmount = fee.payments.reduce((sum, p) => sum + p.amount, 0);
      const unpaidAmount = Math.max(0, fee.amount - paidAmount);

      if (fee.status === 'COMPLETED') {
        paidCount++;
        paidSum += fee.amount;
      } else {
        const isOverdue = fee.dueDate && fee.dueDate < now;
        if (isOverdue) {
          overdueCount++;
          overdueSum += unpaidAmount;
          totalOverdue += unpaidAmount;
        } else {
          pendingCount++;
          pendingSum += unpaidAmount;
          totalPending += unpaidAmount;
        }
        // Add the paid portion of this active/partial fee to the paid sum
        paidSum += paidAmount;
      }
    });

    const totalCollected = paidSum;

    const feesByStatus = [
      { status: 'Paid', _count: { id: paidCount }, _sum: { amount: paidSum } },
      { status: 'Pending', _count: { id: pendingCount }, _sum: { amount: pendingSum } },
      { status: 'Overdue', _count: { id: overdueCount }, _sum: { amount: overdueSum } }
    ];

    return {
      revenueByMonth: this.serializeBigInt(revenueByMonth),
      feesByStatus,
      kpis: {
        totalRevenue,
        totalCollected,
        totalPending,
        totalOverdue
      }
    };
  }

  // ── Counselor / Assigned-To List (for owner dropdown) ─────────────────────

  async getassignedToPerformance(userId?: string, role?: any, tenantId?: string) {
    const roleType = typeof role === 'object' && role !== null ? role.type : role;
    if (roleType === 'STANDARDUSER') return [];

    const where: any = { role: { type: 'STANDARDUSER' } };
    if (tenantId) where.tenantId = tenantId;

    return await prisma.user.findMany({
      where,
      select: {
        id: true,
        name: true,
        _count: {
          select: {
            leads: true,
            counselingSessions: true,
          }
        }
      }
    });
  }

  // ── NEW: Real Per-Agent, Per-Stage Performance ─────────────────────────────

  async getAgentPerformance(tenantId: string, role?: any, startDate?: Date, endDate?: Date) {
    const roleType = typeof role === 'object' && role !== null ? role.type : role;
    if (!['ADMIN', 'SUPERADMIN'].includes(roleType || '')) {
      return [];
    }

    const dateRange = this.buildDateRange(startDate, endDate);
    const where: any = {
      tenantId,
      assignedId: { not: null },
    };
    if (dateRange) where.createdAt = dateRange;

    const stageGroups: any[] = await (prisma.lead as any).groupBy({
      by: ['assignedId', 'stage'],
      where,
      _count: { id: true },
    });

    if (stageGroups.length === 0) return [];

    const assignedIds = [...new Set(
      stageGroups.map((g: any) => g.assignedId).filter(Boolean)
    )] as string[];

    const users = await prisma.user.findMany({
      where: { id: { in: assignedIds }, tenantId },
      select: { id: true, name: true }
    });
    const userMap = Object.fromEntries(users.map(u => [u.id, u.name]));

    const agentMap: Record<string, any> = {};
    for (const group of stageGroups) {
      const agentId = group.assignedId as string;
      if (!agentId) continue;
      if (!agentMap[agentId]) {
        agentMap[agentId] = {
          id: agentId,
          name: userMap[agentId] || 'Unknown',
          stageBreakdown: {},
          totalLeads: 0
        };
      }
      agentMap[agentId].stageBreakdown[group.stage] = group._count.id;
      agentMap[agentId].totalLeads += group._count.id;
    }

    return Object.values(agentMap);
  }

  // ── Monthly Report ─────────────────────────────────────────────────────────

  async getMonthlyReport(userId?: string, role?: any, tenantId?: string) {
    const roleType = typeof role === 'object' && role !== null ? role.type : role;
    const isTeamMember = roleType === 'STANDARDUSER';

    const filter: any = {};
    if (isTeamMember && userId) filter.assignedId = userId;
    if (tenantId) filter.tenantId = tenantId;

    const appFilter: any = {};
    if (isTeamMember && userId) appFilter.lead = { assignedId: userId };
    if (tenantId) appFilter.tenantId = tenantId;

    const paymentWhere: any = { status: 'SUCCESS' };
    if (tenantId) paymentWhere.tenantId = tenantId;
    if (isTeamMember && userId) {
      paymentWhere.fee = {
        admission: {
          application: {
            lead: { assignedId: userId }
          }
        }
      };
    }

    const startOfMonth = getISTStartOfMonth(new Date());

    const [newLeads, newApplications, newAdmissions, monthlyRevenue] = await Promise.all([
      prisma.lead.count({ where: { ...filter, createdAt: { gte: startOfMonth } } }),
      prisma.application.count({ where: { ...appFilter, createdAt: { gte: startOfMonth } } }),
      prisma.admission.count({
        where: {
          application: { ...appFilter },
          admittedAt: { gte: startOfMonth }
        }
      }),
      prisma.payment.aggregate({
        where: { ...paymentWhere, createdAt: { gte: startOfMonth } },
        _sum: { amount: true }
      })
    ]);

    const leadsBySource = await prisma.lead.groupBy({
      by: ['leadSource'],
      where: { ...filter, createdAt: { gte: startOfMonth } },
      _count: { id: true }
    });

    return {
      month: startOfMonth.toLocaleString('default', { month: 'long', year: 'numeric' }),
      metrics: {
        newLeads,
        newApplications,
        newAdmissions,
        revenue: monthlyRevenue._sum.amount || 0
      },
      leadsBySource: this.serializeBigInt(leadsBySource)
    };
  }

  // ── Recent Activities ──────────────────────────────────────────────────────

  async getRecentActivities(userId?: string, role?: any, tenantId?: string) {
    const roleType = typeof role === 'object' && role !== null ? role.type : role;
    const isTeamMember = roleType === 'STANDARDUSER';
    const where: any = {};
    if (isTeamMember && userId) where.userId = userId;
    if (tenantId) where.tenantId = tenantId;

    return await prisma.auditLog.findMany({
      where,
      take: 10,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        action: true,
        userId: true,
        createdAt: true,
        details: true
      }
    });
  }

  // ── Sales Analytics ────────────────────────────────────────────────────────

  async getSalesAnalytics(tenantId: string, role?: any, startDate?: Date, endDate?: Date) {
    const roleType = typeof role === 'object' && role !== null ? role.type : role;
    if (!['ADMIN', 'SUPERADMIN'].includes(roleType || '')) {
      return {
        kpis: { totalCollections: 0, totalAdmissions: 0, avgFeeValue: 0, pipelineValue: 0 },
        salesByMonth: [],
        pipelineStages: [],
        agentLeaderboard: []
      };
    }

    const dateRange = this.buildDateRange(startDate, endDate);

    const paymentWhere: any = { tenantId, status: 'SUCCESS' };
    if (dateRange) paymentWhere.createdAt = dateRange;

    const feeWhere: any = { tenantId };
    const feeWhereRange: any = { tenantId };
    if (dateRange) feeWhereRange.createdAt = dateRange;

    // Total collections (SUCCESS payments)
    const [totalCollectionsAgg, totalAdmissions, avgFeeAgg] = await Promise.all([
      prisma.payment.aggregate({ where: paymentWhere, _sum: { amount: true } }),
      prisma.admission.count({ where: { tenantId } }),
      prisma.fee.aggregate({ where: feeWhereRange, _avg: { amount: true } }),
    ]);

    const totalCollections = totalCollectionsAgg._sum.amount || 0;
    const avgFeeValue = Math.round(avgFeeAgg._avg.amount || 0);

    // Pipeline value = SUM of fee amounts not yet fully paid (subtracting successful payments)
    const pipelineFeesRaw = await prisma.fee.findMany({
      where: { ...feeWhere, status: { not: 'COMPLETED' } },
      include: {
        payments: {
          where: { status: 'SUCCESS' },
          select: { amount: true }
        }
      }
    });

    let pipelineValue = 0;
    pipelineFeesRaw.forEach(fee => {
      const paidAmount = fee.payments.reduce((sum, p) => sum + p.amount, 0);
      pipelineValue += Math.max(0, fee.amount - paidAmount);
    });

    // Monthly revenue (SUCCESS payments grouped by month)
    const monthlyConditions: string[] = [`status = 'SUCCESS'`, `"tenantId" = $1`];
    const monthlyParams: any[] = [tenantId];
    let idx = 2;
    if (startDate) { monthlyConditions.push(`"createdAt" >= $${idx++}`); monthlyParams.push(getISTStartOfDay(startDate)); }
    if (endDate) {
      monthlyConditions.push(`"createdAt" <= $${idx++}`); monthlyParams.push(getISTEndOfDay(endDate));
    }

    const salesByMonthRaw: any[] = await prisma.$queryRawUnsafe(`
      SELECT TO_CHAR(DATE_TRUNC('month', "createdAt"), 'Mon YY') as month,
             SUM(amount) as revenue
      FROM "Payment"
      WHERE ${monthlyConditions.join(' AND ')}
      GROUP BY DATE_TRUNC('month', "createdAt")
      ORDER BY DATE_TRUNC('month', "createdAt") ASC
      LIMIT 12
    `, ...monthlyParams);

    // Pipeline stages — lead counts per stage with baseFee value estimate
    const leadWhere: any = { tenantId };
    if (dateRange) leadWhere.createdAt = dateRange;

    const leadStageGroups = await prisma.lead.groupBy({
      by: ['stage'],
      where: leadWhere,
      _count: { id: true },
    });

    // Get avg baseFee per catalog for value estimation
    const catalogAvg = await prisma.catalog.aggregate({
      where: { tenantId },
      _avg: { baseFee: true },
    });
    const avgBase = catalogAvg._avg.baseFee || 0;

    const pipelineStages = leadStageGroups.map((g: any) => ({
      stage: g.stage,
      count: g._count.id,
      value: Math.round(g._count.id * avgBase),
    }));

    // Agent leaderboard — admissions per assigned agent
    const leaderboardConditions: string[] = [`u."tenantId" = $1`, `l."tenantId" = $1`];
    const leaderboardParams: any[] = [tenantId];
    let lbParamIdx = 2;

    if (startDate) {
      leaderboardConditions.push(`a."admittedAt" >= $${lbParamIdx++}`);
      leaderboardParams.push(getISTStartOfDay(startDate));
    }
    if (endDate) {
      leaderboardConditions.push(`a."admittedAt" <= $${lbParamIdx++}`);
      leaderboardParams.push(getISTEndOfDay(endDate));
    }

    const leaderboardQuery = `
      SELECT u.name, COUNT(a.id)::int as closed,
             COALESCE(SUM(p.amount), 0) as revenue
      FROM "User" u
      JOIN "Lead" l ON l."counselorId" = u.id
      JOIN "Application" ap ON ap."leadId" = l.id
      JOIN "Admission" a ON a."applicationId" = ap.id
      LEFT JOIN "Fee" f ON f."admissionId" = a.id
      LEFT JOIN "Payment" p ON p."feeId" = f.id AND p.status = 'SUCCESS'
      WHERE ${leaderboardConditions.join(' AND ')}
      GROUP BY u.id, u.name
      ORDER BY closed DESC
      LIMIT 10
    `;

    const agentAdmissions: any[] = await prisma.$queryRawUnsafe(leaderboardQuery, ...leaderboardParams);

    return {
      kpis: { totalCollections, totalAdmissions, avgFeeValue, pipelineValue },
      salesByMonth: this.serializeBigInt(salesByMonthRaw).map((r: any) => ({
        month: r.month,
        revenue: Number(r.revenue) || 0,
      })),
      pipelineStages,
      agentLeaderboard: this.serializeBigInt(agentAdmissions).map((r: any) => ({
        name: r.name,
        closed: Number(r.closed) || 0,
        revenue: Number(r.revenue) || 0,
      })),
    };
  }

  // ── Communication Analytics ────────────────────────────────────────────────

  async getCommunicationAnalytics(tenantId: string, userId?: string, role?: any, startDate?: Date, endDate?: Date) {
    const roleType = typeof role === 'object' && role !== null ? role.type : role;
    const isTeamMember = roleType === 'STANDARDUSER';

    const baseWhere: any = { tenantId };
    if (isTeamMember && userId) baseWhere.assignedId = userId;

    const dateRange = this.buildDateRange(startDate, endDate);
    const where = dateRange ? { ...baseWhere, timestamp: dateRange } : baseWhere;

    const [totalLogs, callsLogged, byChannel] = await Promise.all([
      prisma.communicationLog.count({ where }),
      prisma.communicationLog.count({ where: { ...where, type: 'CALL' } }),
      prisma.communicationLog.groupBy({
        by: ['type'],
        where,
        _count: { id: true },
      }),
    ]);

    const totalSent = Math.max(0, totalLogs - callsLogged);

    // Last 7 days breakdown
    const sevenDaysAgo = getISTStartOfDay(new Date());
    sevenDaysAgo.setUTCDate(sevenDaysAgo.getUTCDate() - 6);

    const conditions: string[] = [`"tenantId" = $1`, `timestamp >= $2`];
    const params: any[] = [tenantId, sevenDaysAgo];
    if (isTeamMember && userId) { conditions.push(`"counselorId" = $3`); params.push(userId); }

    const dailyRaw: any[] = await prisma.$queryRawUnsafe(`
      SELECT TO_CHAR(DATE_TRUNC('day', timestamp), 'Dy') as day,
             COUNT(id)::int as messages,
             COUNT(CASE WHEN type = 'CALL' THEN 1 END)::int as calls
      FROM "CommunicationLog"
      WHERE ${conditions.join(' AND ')}
      GROUP BY DATE_TRUNC('day', timestamp), TO_CHAR(DATE_TRUNC('day', timestamp), 'Dy')
      ORDER BY DATE_TRUNC('day', timestamp) ASC
    `, ...params);

    // Recent logs with lead name
    const recentLogs = await prisma.communicationLog.findMany({
      where,
      take: 20,
      orderBy: { timestamp: 'desc' },
      include: { lead: { select: { name: true } } },
    });

    const now = Date.now();
    const formatTime = (d: Date) => {
      const diff = Math.max(0, Math.round((now - d.getTime()) / 60000));
      if (diff < 2) return 'Just now';
      if (diff < 60) return `${diff} min ago`;
      if (diff < 1440) return `${Math.round(diff / 60)}h ago`;
      return `${Math.round(diff / 1440)}d ago`;
    };

    return {
      kpis: { totalSent, callsLogged },
      byChannel: byChannel.map((c: any) => ({ channel: c.type, sent: c._count.id })),
      byDay: this.serializeBigInt(dailyRaw).map((r: any) => ({
        day: r.day,
        messages: Number(r.messages) || 0,
        calls: Number(r.calls) || 0,
      })),
      recentLogs: recentLogs.map((l: any) => ({
        type: l.type.toLowerCase(),
        name: l.lead?.name || 'Unknown',
        message: l.message,
        time: formatTime(new Date(l.timestamp)),
        status: l.status.toLowerCase(),
      })),
    };
  }

  // ── Notification Analytics ─────────────────────────────────────────────────

  async getNotificationAnalytics(tenantId: string, startDate?: Date, endDate?: Date) {
    const dateRange = this.buildDateRange(startDate, endDate);
    const baseWhere: any = { tenantId };
    const where = dateRange ? { ...baseWhere, createdAt: dateRange } : baseWhere;

    const [byStatus, byChannel] = await Promise.all([
      prisma.scheduledNotification.groupBy({
        by: ['status'],
        where,
        _count: { id: true },
      }),
      prisma.scheduledNotification.groupBy({
        by: ['channel'],
        where,
        _count: { id: true },
      }),
    ]);

    const statusMap: Record<string, number> = {};
    byStatus.forEach((s: any) => { statusMap[s.status] = s._count.id; });

    const kpis = {
      totalSent:      (statusMap['SENT'] || 0) + (statusMap['FAILED'] || 0),
      totalDelivered:  statusMap['SENT']    || 0,
      totalFailed:     statusMap['FAILED']  || 0,
      totalPending:    statusMap['PENDING'] || 0,
    };

    // Last 7 days trend
    const sevenDaysAgo = getISTStartOfDay(new Date());
    sevenDaysAgo.setUTCDate(sevenDaysAgo.getUTCDate() - 6);

    const dailyRaw: any[] = await prisma.$queryRawUnsafe(`
      SELECT TO_CHAR(DATE_TRUNC('day', "scheduledAt"), 'Dy') as day,
             COUNT(id)::int as sent,
             COUNT(CASE WHEN status = 'SENT' THEN 1 END)::int as delivered
      FROM "ScheduledNotification"
      WHERE "tenantId" = $1 AND "scheduledAt" >= $2
      GROUP BY DATE_TRUNC('day', "scheduledAt"), TO_CHAR(DATE_TRUNC('day', "scheduledAt"), 'Dy')
      ORDER BY DATE_TRUNC('day', "scheduledAt") ASC
    `, tenantId, sevenDaysAgo);

    // Recent broadcasts
    const recentRaw = await prisma.scheduledNotification.findMany({
      where,
      take: 20,
      orderBy: { createdAt: 'desc' },
      select: {
        trigger: true,
        channel: true,
        status:  true,
        sentAt:  true,
        subject: true,
        body:    true,
      },
    });

    const humanizeTrigger = (t: string) => {
      if (!t) return 'System Alert';
      return t.toLowerCase().split('_').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
    };

    const humanizeChannel = (ch: string) => {
      if (!ch) return 'Unknown';
      const upper = ch.toUpperCase();
      if (upper === 'WHATSAPP') return 'WhatsApp';
      if (upper === 'SMS') return 'SMS';
      if (upper === 'EMAIL') return 'Email';
      if (upper === 'INTERNAL') return 'Internal';
      return ch.charAt(0).toUpperCase() + ch.slice(1).toLowerCase();
    };

    return {
      kpis,
      byDay: this.serializeBigInt(dailyRaw).map((r: any) => ({
        day:       r.day,
        sent:      Number(r.sent) || 0,
        delivered: Number(r.delivered) || 0,
      })),
      byChannel: byChannel.map((c: any) => ({ name: humanizeChannel(c.channel), value: c._count.id })),
      recentBroadcasts: recentRaw.map((n: any) => ({
        title:   n.subject || humanizeTrigger(n.trigger),
        channel: humanizeChannel(n.channel),
        trigger: humanizeTrigger(n.trigger),
        sentAt:  n.sentAt ? new Date(n.sentAt).toLocaleString() : null,
        status:  n.status,
      })),
    };
  }

  // ── PDF Generation ─────────────────────────────────────────────────────────

  async generateMonthlyPDF(doc: PDFKit.PDFDocument, data: any) {
    doc.fillColor('#2563eb').fontSize(24).text('CentraCRM', 50, 50);
    doc.fillColor('#64748b').fontSize(10).text('MONTHLY PERFORMANCE REPORT', 50, 80);
    doc.fillColor('#1e293b').fontSize(14).text(data.month, 50, 95);
    doc.moveTo(50, 120).lineTo(550, 120).stroke('#e2e8f0');

    let x = 50;
    const y = 150;
    const metrics = [
      { label: 'NEW LEADS', value: data.metrics.newLeads },
      { label: 'APPLICATIONS', value: data.metrics.newApplications },
      { label: 'ADMISSIONS', value: data.metrics.newAdmissions },
      { label: 'REVENUE', value: `INR ${data.metrics.revenue.toLocaleString()}` }
    ];

    metrics.forEach((m) => {
      doc.fillColor('#f8fafc').roundedRect(x, y, 115, 60, 8).fill();
      doc.fillColor('#64748b').fontSize(8).text(m.label, x + 10, y + 15);
      doc.fillColor('#1e293b').fontSize(12).text(m.value.toString(), x + 10, y + 30);
      x += 125;
    });

    let tableY = 250;
    doc.fillColor('#1e293b').fontSize(12).text('Lead Source Breakdown', 50, tableY);
    tableY += 25;
    doc.fillColor('#f1f5f9').rect(50, tableY, 500, 20).fill();
    doc.fillColor('#475569').fontSize(8).text('SOURCE', 60, tableY + 7);
    doc.text('TOTAL LEADS', 250, tableY + 7);
    doc.text('SHARE %', 450, tableY + 7);
    tableY += 30;

    data.leadsBySource.forEach((s: any) => {
      doc.fillColor('#1e293b').fontSize(9).text(s.leadSource, 60, tableY);
      doc.text(s._count.id.toString(), 250, tableY);
      const share = Math.round((s._count.id / (data.metrics.newLeads || 1)) * 100);
      doc.text(`${share}%`, 450, tableY);
      doc.moveTo(50, tableY + 15).lineTo(550, tableY + 15).stroke('#f1f5f9');
      tableY += 25;
    });

    doc.fillColor('#94a3b8').fontSize(8).text(
      `Generated on ${new Date().toLocaleString()} • CentraCRM Intelligence`,
      50, 700, { align: 'center', width: 500 }
    );
    doc.end();
  }

  async generateReceiptPDF(doc: PDFKit.PDFDocument, feeId: string) {
    const fee: any = await (prisma.fee as any).findUnique({
      where: { id: feeId },
      include: {
        admission: {
          include: {
            application: {
              include: { lead: true, catalog: true }
            }
          }
        },
        payments: {
          where: { status: 'SUCCESS' },
          orderBy: { createdAt: 'desc' }
        }
      }
    });

    if (!fee) throw new Error('Fee record not found');

    const lead = fee.admission.application.lead;
    const catalog = fee.admission.application.catalog;
    const totalPaid = fee.payments.reduce((sum: number, p: any) => sum + p.amount, 0);

    doc.rect(0, 0, 612, 120).fill('#0f172a');
    doc.fillColor('#3b82f6').fontSize(28).text('CentraCRM', 50, 45, { characterSpacing: 1 });
    doc.fillColor('#ffffff').fontSize(10).text('OFFICIAL PAYMENT RECEIPT', 50, 80, { characterSpacing: 2 });
    doc.fillColor('#94a3b8').fontSize(8).text('RECEIPT NO:', 400, 45);
    doc.fillColor('#ffffff').fontSize(10).text(fee.id.split('-')[0].toUpperCase(), 400, 58);
    doc.fillColor('#94a3b8').fontSize(8).text('DATE:', 400, 75);
    doc.fillColor('#ffffff').fontSize(10).text(new Date().toLocaleDateString(), 400, 88);

    let y = 150;
    doc.fillColor('#1e293b').fontSize(12).text('Billed To:', 50, y);
    doc.fontSize(14).font('Helvetica-Bold').text(lead.name, 50, y + 20);
    doc.fontSize(10).font('Helvetica').fillColor('#64748b').text(`Enrollment ID: ${fee.admission.enrollmentId}`, 50, y + 40);
    doc.text(`Phone: ${lead.phone}`, 50, y + 55);
    doc.fillColor('#1e293b').fontSize(12).text('Catalog Details:', 300, y);
    doc.fontSize(11).font('Helvetica-Bold').text(catalog.name, 300, y + 20);
    doc.fontSize(9).font('Helvetica').fillColor('#64748b').text('Global Offerings Registry', 300, y + 40);

    y = 250;
    const boxes = [
      { label: 'TOTAL FEE', value: `INR ${fee.amount.toLocaleString()}`, color: '#f1f5f9', text: '#475569' },
      { label: 'AMOUNT PAID', value: `INR ${totalPaid.toLocaleString()}`, color: '#f0fdf4', text: '#16a34a' },
      { label: 'BALANCE DUE', value: `INR ${(fee.amount - totalPaid).toLocaleString()}`, color: '#fff7ed', text: '#ea580c' }
    ];
    let bx = 50;
    boxes.forEach(box => {
      doc.fillColor(box.color).roundedRect(bx, y, 160, 60, 8).fill();
      doc.fillColor('#94a3b8').fontSize(8).text(box.label, bx + 15, y + 15);
      doc.fillColor(box.text).fontSize(14).font('Helvetica-Bold').text(box.value, bx + 15, y + 30);
      bx += 175;
    });

    y = 350;
    doc.fillColor('#1e293b').fontSize(12).font('Helvetica-Bold').text('Payment History', 50, y);
    y += 25;
    doc.fillColor('#f8fafc').rect(50, y, 500, 25).fill();
    doc.fillColor('#475569').fontSize(9).text('TRANSACTION ID', 60, y + 8);
    doc.text('METHOD', 200, y + 8);
    doc.text('DATE', 350, y + 8);
    doc.text('AMOUNT', 480, y + 8);
    y += 35;
    doc.font('Helvetica');
    fee.payments.forEach((p: any) => {
      doc.fillColor('#1e293b').fontSize(9).text(p.transactionId || 'N/A', 60, y);
      doc.text(p.method, 200, y);
      doc.text(new Date(p.createdAt).toLocaleDateString(), 350, y);
      doc.font('Helvetica-Bold').text(`INR ${p.amount.toLocaleString()}`, 480, y);
      doc.font('Helvetica');
      doc.moveTo(50, y + 15).lineTo(550, y + 15).stroke('#f1f5f9');
      y += 30;
    });

    y = 650;
    doc.moveTo(350, y).lineTo(550, y).stroke('#e2e8f0');
    doc.fillColor('#64748b').fontSize(9).text('Authorized Signatory', 350, y + 10, { align: 'center', width: 200 });
    doc.fontSize(8).text('CentraCRM Financial Department', 350, y + 25, { align: 'center', width: 200 });
    doc.fillColor('#cbd5e1').fontSize(8).text('This is a computer-generated document and does not require a physical signature.', 50, 730, { align: 'center', width: 500 });
    doc.fillColor('#94a3b8').text('CentraCRM Global • www.centracrm.com • support@centracrm.com', 50, 745, { align: 'center', width: 500 });
    doc.end();
  }
}

export default new ReportService();
