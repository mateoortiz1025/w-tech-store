import { Injectable } from '@nestjs/common';

export interface HealthStatus {
  status: string;
  service: string;
  timestamp: string;
}

@Injectable()
export class AppService {
  getHealth(): HealthStatus {
    return {
      status: 'ok',
      service: 'w-tech-store-api',
      timestamp: new Date().toISOString(),
    };
  }
}
