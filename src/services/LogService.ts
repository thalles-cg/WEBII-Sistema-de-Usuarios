import { getRecentLogs } from '../models/LogModel';

export function listAuditLogs() {
  return getRecentLogs();
}