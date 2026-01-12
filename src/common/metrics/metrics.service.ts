import { Injectable } from '@nestjs/common';
import { InjectMetric } from '@willsoto/nestjs-prometheus';
import { Counter, Histogram } from 'prom-client';

@Injectable()
export class MetricsService {
  constructor(
    @InjectMetric('topup_total')
    private readonly topupCounter: Counter<string>,
    @InjectMetric('topup_duration')
    private readonly topupDuration: Histogram<string>,
    @InjectMetric('topup_success_total')
    private readonly topupSuccessCounter: Counter<string>,
    @InjectMetric('topup_failure_total')
    private readonly topupFailureCounter: Counter<string>,
  ) {}

  incrementTopupTotal(provider: string) {
    this.topupCounter.inc({ provider });
  }

  incrementTopupSuccess(provider: string) {
    this.topupSuccessCounter.inc({ provider });
  }

  incrementTopupFailure(provider: string) {
    this.topupFailureCounter.inc({ provider });
  }

  recordTopupDuration(provider: string, duration: number) {
    this.topupDuration.observe({ provider }, duration);
  }
}