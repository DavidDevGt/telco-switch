import { Module } from '@nestjs/common';
import { PrometheusModule, makeCounterProvider, makeHistogramProvider } from '@willsoto/nestjs-prometheus';
import { MetricsController } from './metrics.controller';
import { MetricsService } from './metrics.service';

@Module({
  imports: [
    PrometheusModule.register({
      defaultMetrics: {
        enabled: true,
      },
      defaultLabels: {
        service: 'telco-switch',
      },
    }),
  ],
  controllers: [MetricsController],
  providers: [
    makeCounterProvider({
      name: 'topup_total',
      help: 'Total number of topups processed',
      labelNames: ['provider'],
    }),
    makeCounterProvider({
      name: 'topup_success_total',
      help: 'Total number of successful topups',
      labelNames: ['provider'],
    }),
    makeCounterProvider({
      name: 'topup_failure_total',
      help: 'Total number of failed topups',
      labelNames: ['provider'],
    }),
    makeHistogramProvider({
      name: 'topup_duration',
      help: 'Duration of topup processing in seconds',
      labelNames: ['provider'],
      buckets: [0.1, 0.5, 1, 2, 5, 10],
    }),
    MetricsService,
  ],
  exports: [MetricsService],
})
export class MetricsModule {}