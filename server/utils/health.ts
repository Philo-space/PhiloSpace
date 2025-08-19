import { features } from '../config';

export interface HealthStatus {
  status: 'healthy' | 'degraded' | 'unhealthy';
  checks: Record<string, { status: 'pass' | 'fail' | 'warn'; message?: string }>;
}

export async function getHealthStatus(): Promise<HealthStatus> {
  const checks: HealthStatus['checks'] = {};
  let overallStatus: HealthStatus['status'] = 'healthy';

  // Check memory usage
  const memUsage = process.memoryUsage();
  const memoryUsageMB = memUsage.heapUsed / 1024 / 1024;
  
  if (memoryUsageMB > 500) { // 500MB threshold
    checks.memory = { status: 'warn', message: `High memory usage: ${Math.round(memoryUsageMB)}MB` };
    overallStatus = 'degraded';
  } else {
    checks.memory = { status: 'pass', message: `${Math.round(memoryUsageMB)}MB used` };
  }

  // Check uptime
  const uptimeHours = process.uptime() / 3600;
  checks.uptime = { 
    status: 'pass', 
    message: `${Math.round(uptimeHours * 100) / 100} hours` 
  };

  // Check AI providers availability
  if (features.ai) {
    checks.ai = { status: 'pass', message: 'AI providers configured' };
  } else {
    checks.ai = { status: 'warn', message: 'No AI providers configured' };
    overallStatus = 'degraded';
  }

  // Check database availability
  if (features.database) {
    checks.database = { status: 'pass', message: 'Database configured' };
  } else {
    checks.database = { status: 'warn', message: 'Database not configured' };
  }

  return {
    status: overallStatus,
    checks
  };
}