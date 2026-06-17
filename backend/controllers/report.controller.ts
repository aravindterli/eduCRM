import { Request, Response } from 'express';
import PDFDocument from 'pdfkit';
import ReportService from '../services/report.service';

const parseDateParam = (val: any): Date | undefined => {
  if (!val || typeof val !== 'string') return undefined;
  const d = new Date(val);
  return isNaN(d.getTime()) ? undefined : d;
};

export const getLeadReports = async (req: any, res: Response) => {
  try {
    const startDate = parseDateParam(req.query.startDate);
    const endDate = parseDateParam(req.query.endDate);
    const reports = await ReportService.getLeadAnalytics(
      req.user.id, req.user.role, req.user.tenantId, startDate, endDate
    );
    res.json(reports);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const getCounselerStats = async (req: any, res: Response) => {
  try {
    const stats = await ReportService.getassignedToPerformance(
      req.user.id, req.user.role, req.user.tenantId
    );
    res.json(stats);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const getConversionFunnel = async (req: any, res: Response) => {
  try {
    const startDate = parseDateParam(req.query.startDate);
    const endDate = parseDateParam(req.query.endDate);
    const funnel = await ReportService.getConversionFunnel(
      req.user.id, req.user.role, req.user.tenantId, startDate, endDate
    );
    res.json(funnel);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const getCatalogPerformance = async (req: any, res: Response) => {
  try {
    const performance = await ReportService.getCatalogPerformance(
      req.user.id, req.user.role, req.user.tenantId
    );
    res.json(performance);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const getFinancialAnalytics = async (req: any, res: Response) => {
  try {
    const startDate = parseDateParam(req.query.startDate);
    const endDate = parseDateParam(req.query.endDate);
    const analytics = await ReportService.getFinancialAnalytics(
      req.user.id, req.user.role, req.user.tenantId, startDate, endDate
    );
    res.json(analytics);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const getRecentActivities = async (req: any, res: Response) => {
  try {
    const activities = await ReportService.getRecentActivities(
      req.user.id, req.user.role, req.user.tenantId
    );
    res.json(activities);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const getMonthlyReport = async (req: any, res: Response) => {
  try {
    const report = await ReportService.getMonthlyReport(
      req.user.id, req.user.role, req.user.tenantId
    );
    res.json(report);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const downloadMonthlyPDF = async (req: Request, res: Response) => {
  try {
    const user = (req as any).user;
    const reportData = await ReportService.getMonthlyReport(user.id, user.role, user.tenantId);
    const doc = new PDFDocument({ margin: 50 });
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=CentraCRM_Report_${reportData.month.replace(' ', '_')}.pdf`);
    doc.pipe(res);
    await ReportService.generateMonthlyPDF(doc, reportData);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const downloadPaymentReceipt = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const doc = new PDFDocument({ size: 'A4', margin: 50 });
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=Receipt_${id.split('-')[0]}.pdf`);
    doc.pipe(res);
    await ReportService.generateReceiptPDF(doc, id);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// NEW: Real per-agent per-stage performance
export const getAgentPerformance = async (req: any, res: Response) => {
  try {
    const startDate = parseDateParam(req.query.startDate);
    const endDate = parseDateParam(req.query.endDate);
    const data = await ReportService.getAgentPerformance(
      req.user.tenantId, req.user.role, startDate, endDate
    );
    res.json(data);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const getSalesReport = async (req: any, res: Response) => {
  try {
    const startDate = parseDateParam(req.query.startDate);
    const endDate = parseDateParam(req.query.endDate);
    const data = await ReportService.getSalesAnalytics(
      req.user.tenantId, req.user.role, startDate, endDate
    );
    res.json(data);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const getCommunicationReport = async (req: any, res: Response) => {
  try {
    const startDate = parseDateParam(req.query.startDate);
    const endDate = parseDateParam(req.query.endDate);
    const data = await ReportService.getCommunicationAnalytics(
      req.user.tenantId, req.user.id, req.user.role, startDate, endDate
    );
    res.json(data);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const getNotificationsReport = async (req: any, res: Response) => {
  try {
    const startDate = parseDateParam(req.query.startDate);
    const endDate = parseDateParam(req.query.endDate);
    const data = await ReportService.getNotificationAnalytics(
      req.user.tenantId, startDate, endDate
    );
    res.json(data);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

