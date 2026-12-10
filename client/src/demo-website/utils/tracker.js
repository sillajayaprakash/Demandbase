import { useEffect, useRef } from 'react';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const VISITOR_KEY = 'demo_erp_visitor_id';
const SESSION_KEY = 'demo_erp_session_id';
const COMPANY_KEY = 'demo_erp_company_id';

let memoryVisitorId = null;
let memorySessionId = null;
let memoryCompanyId = '';

function generateId(prefix) {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return `${prefix}_${crypto.randomUUID()}`;
  }
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

export function getVisitorIdentity() {
  let visitorId = memoryVisitorId;
  let isReturning = false;
  try {
    const stored = localStorage.getItem(VISITOR_KEY);
    if (stored) {
      visitorId = stored;
      isReturning = true;
    } else {
      visitorId = generateId('vis');
      localStorage.setItem(VISITOR_KEY, visitorId);
    }
  } catch {
    if (!visitorId) {
      visitorId = generateId('vis');
      memoryVisitorId = visitorId;
    }
  }

  let sessionId = memorySessionId;
  try {
    const storedSession = sessionStorage.getItem(SESSION_KEY);
    if (storedSession) {
      sessionId = storedSession;
    } else {
      sessionId = generateId('ses');
      sessionStorage.setItem(SESSION_KEY, sessionId);
    }
  } catch {
    if (!sessionId) {
      sessionId = generateId('ses');
      memorySessionId = sessionId;
    }
  }

  return { visitorId, sessionId, isReturning };
}

export function getSimulatedCompanyId() {
  try {
    return sessionStorage.getItem(COMPANY_KEY) || '';
  } catch {
    return memoryCompanyId;
  }
}

export function setSimulatedCompanyId(companyId) {
  const clean = String(companyId || '').trim();
  memoryCompanyId = clean;
  try {
    if (clean) {
      sessionStorage.setItem(COMPANY_KEY, clean);
    } else {
      sessionStorage.removeItem(COMPANY_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

export async function trackEvent({ eventType, page, metadata = {}, idempotencyKey }) {
  const { visitorId, sessionId } = getVisitorIdentity();
  const companyId = getSimulatedCompanyId();

  const payload = {
    visitorId,
    sessionId,
    eventType,
    page,
    metadata,
    ...(companyId ? { companyId } : {}),
    ...(idempotencyKey ? { idempotencyKey } : {}),
  };

  const response = await fetch(`${API_BASE_URL}/activities/track`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  return response.json().catch(() => null);
}

const trackedPagesInSession = new Set();
const repeatVisitSessions = new Set();

export function usePageTracking(eventType, page) {
  const sentRef = useRef(false);

  useEffect(() => {
    if (sentRef.current) return;
    sentRef.current = true;

    const { sessionId, isReturning } = getVisitorIdentity();

    if (isReturning && !repeatVisitSessions.has(sessionId)) {
      repeatVisitSessions.add(sessionId);
      trackEvent({
        eventType: 'repeat_visit',
        page,
        metadata: { returningVisitor: true },
        idempotencyKey: `rv_${sessionId}`,
      }).catch(() => {});
    }

    const dedupeKey = `${sessionId}:${eventType}:${page}`;
    if (trackedPagesInSession.has(dedupeKey)) return;
    trackedPagesInSession.add(dedupeKey);

    trackEvent({
      eventType,
      page,
      idempotencyKey: `pv_${dedupeKey}`,
    }).catch(() => {});
  }, [eventType, page]);
}
