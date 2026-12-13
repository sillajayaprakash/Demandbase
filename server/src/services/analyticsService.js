const { Company, Contact, Lead, Campaign, CampaignAccount, User } = require('../models');
const ApiError = require('../utils/ApiError');

function parseOptionalDate(value, label) {
  if (value === undefined || value === null || value === '') return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    throw new ApiError(400, 'VALIDATION_ERROR', `${label} must be a valid date`);
  }
  return date;
}

function parsePagination(query = {}) {
  let page = 1;
  if (query.page !== undefined && query.page !== '') {
    const parsed = Number(query.page);
    if (!Number.isInteger(parsed) || parsed < 1) {
      throw new ApiError(400, 'VALIDATION_ERROR', 'page must be a positive integer');
    }
    page = parsed;
  }

  let limit = 10;
  if (query.limit !== undefined && query.limit !== '') {
    const parsed = Number(query.limit);
    if (!Number.isInteger(parsed) || parsed < 1 || parsed > 100) {
      throw new ApiError(400, 'VALIDATION_ERROR', 'limit must be an integer between 1 and 100');
    }
    limit = parsed;
  }

  return { page, limit };
}

function inDateRange(dateValue, startDate, endDate) {
  if (!startDate && !endDate) return true;
  const d = new Date(dateValue);
  if (Number.isNaN(d.getTime())) return false;
  if (startDate && d < startDate) return false;
  if (endDate && d > endDate) return false;
  return true;
}

async function getDashboardAnalytics(query = {}, currentUser) {
  const startDate = parseOptionalDate(query.startDate, 'startDate');
  const endDate = parseOptionalDate(query.endDate, 'endDate');
  if (startDate && endDate && endDate < startDate) {
    throw new ApiError(400, 'VALIDATION_ERROR', 'endDate must be on or after startDate');
  }
  if (endDate && typeof query.endDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(query.endDate.trim())) {
    endDate.setUTCHours(23, 59, 59, 999);
  }

  const { page, limit } = parsePagination(query);
  const isSalesRep = currentUser && currentUser.role === 'Sales Representative';

  const companyFilter = isSalesRep ? { assignedTo: currentUser._id } : {};
  const leadFilter = isSalesRep ? { assignedTo: currentUser._id } : {};

  const [allCompanies, allContacts, allLeads, allCampaigns, allCampaignAccounts, allUsers] =
    await Promise.all([
      Company.find(companyFilter),
      Contact.find({}),
      Lead.find(leadFilter),
      Campaign.find({}),
      CampaignAccount.find({}),
      User.find({}),
    ]);

  const companies = allCompanies.filter((c) => inDateRange(c.createdAt || new Date(), startDate, endDate));
  const companyIdSet = new Set(allCompanies.map((c) => String(c._id)));

  const contacts = allContacts.filter(
    (ct) =>
      (!isSalesRep || companyIdSet.has(String(ct.companyId))) &&
      inDateRange(ct.createdAt || new Date(), startDate, endDate)
  );

  const leads = allLeads.filter((l) => inDateRange(l.createdAt || new Date(), startDate, endDate));
  const campaigns = allCampaigns.filter((cp) => inDateRange(cp.createdAt || new Date(), startDate, endDate));

  const totalCompanies = companies.length;
  const totalContacts = contacts.length;
  const totalLeads = leads.length;
  const highIntentListAll = companies
    .filter((c) => (c.intentScore || 0) >= 70 || c.intentCategory === 'High')
    .sort((a, b) => (b.intentScore || 0) - (a.intentScore || 0));
  const highIntentCompanies = highIntentListAll.length;
  const activeCampaigns = campaigns.filter((c) => c.status === 'Active').length;
  const convertedLeads = leads.filter((l) => l.status === 'Converted').length;
  const leadConversionRate =
    totalLeads > 0 ? Number(((convertedLeads / totalLeads) * 100).toFixed(1)) : 0;
  const revenuePipeline = leads
    .filter((l) => l.status !== 'Lost')
    .reduce((sum, l) => sum + (Number(l.value) || 0), 0);

  // Leads by status
  const statusMap = new Map();
  for (const lead of leads) {
    const st = lead.status || 'New';
    statusMap.set(st, (statusMap.get(st) || 0) + 1);
  }
  const leadsByStatus = Array.from(statusMap.entries()).map(([status, count]) => ({
    status,
    count,
  }));

  // Companies by industry
  const industryMap = new Map();
  for (const comp of companies) {
    const ind = comp.industry && comp.industry.trim() ? comp.industry.trim() : 'Unspecified';
    industryMap.set(ind, (industryMap.get(ind) || 0) + 1);
  }
  const companiesByIndustry = Array.from(industryMap.entries())
    .map(([industry, count]) => ({ industry, count }))
    .sort((a, b) => b.count - a.count);

  // Monthly lead generation
  const monthMap = new Map();
  for (const lead of leads) {
    const d = new Date(lead.createdAt || Date.now());
    const month = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
    monthMap.set(month, (monthMap.get(month) || 0) + 1);
  }
  const monthlyLeadGeneration = Array.from(monthMap.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([month, count]) => ({ month, count }));

  // Campaign performance
  const campaignPerformance = campaigns.map((cp) => {
    const linkedAccounts = allCampaignAccounts.filter(
      (ca) => String(ca.campaignId) === String(cp._id) && (!isSalesRep || companyIdSet.has(String(ca.companyId)))
    );
    const linkedCompanyIds = new Set(linkedAccounts.map((ca) => String(ca.companyId)));
    const targetedCompanies = linkedCompanyIds.size;
    const campConvertedLeads = leads.filter(
      (l) => l.status === 'Converted' && linkedCompanyIds.has(String(l.companyId))
    ).length;
    const conversionRate =
      targetedCompanies > 0 ? Number(((campConvertedLeads / targetedCompanies) * 100).toFixed(1)) : 0;

    return {
      _id: cp._id,
      name: cp.name,
      status: cp.status,
      targetedCompanies,
      convertedLeads: campConvertedLeads,
      conversionRate,
    };
  });

  // Sales representative performance
  const reps = isSalesRep
    ? allUsers.filter((u) => String(u._id) === String(currentUser._id))
    : allUsers.filter((u) => u.role === 'Sales Representative');

  const repPerfAll = reps.map((rep) => {
    const repLeads = leads.filter((l) => String(l.assignedTo) === String(rep._id));
    const repConverted = repLeads.filter((l) => l.status === 'Converted').length;
    const repPipeline = repLeads
      .filter((l) => l.status !== 'Lost')
      .reduce((sum, l) => sum + (Number(l.value) || 0), 0);
    return {
      _id: rep._id,
      name: rep.name,
      email: rep.email,
      totalLeads: repLeads.length,
      convertedLeads: repConverted,
      conversionRate:
        repLeads.length > 0 ? Number(((repConverted / repLeads.length) * 100).toFixed(1)) : 0,
      pipelineValue: repPipeline,
    };
  });

  const startIdx = (page - 1) * limit;
  const highIntentCompaniesList = highIntentListAll.slice(startIdx, startIdx + limit);
  const salesRepPerformance = repPerfAll.slice(startIdx, startIdx + limit);

  return {
    kpis: {
      totalCompanies,
      totalContacts,
      totalLeads,
      highIntentCompanies,
      activeCampaigns,
      convertedLeads,
      leadConversionRate,
      revenuePipeline,
    },
    charts: {
      leadsByStatus,
      companiesByIndustry,
      monthlyLeadGeneration,
      campaignPerformance,
    },
    tables: {
      highIntentCompanies: highIntentCompaniesList,
      salesRepPerformance,
    },
    pagination: {
      page,
      limit,
      highIntentTotal: highIntentListAll.length,
      salesRepTotal: repPerfAll.length,
    },
  };
}

module.exports = {
  getDashboardAnalytics,
};
