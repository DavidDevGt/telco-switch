import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MetricsModule } from '../common/metrics/metrics.module';
import { ProcessTopUpUseCase } from './application/use-cases/process-topup.use-case';
import { GetTopUpsUseCase } from './application/use-cases/get-topups.use-case';
import { GetTopUpUseCase } from './application/use-cases/get-topup.use-case';
import { PostgresTopupRepository } from './infrastructure/adapters/repositories/postgres-topup.repository';
import { TopUpOrmEntity } from './infrastructure/adapters/repositories/topup.orm-entity';
import { BlueProviderAdapter } from './infrastructure/adapters/providers/blue-provider.adapter';
import { TelcoBackupAdapter } from './infrastructure/adapters/providers/telco-backup.adapter';
import { TopUpController } from './infrastructure/controllers/topup.controller';
import { HealthController } from './infrastructure/controllers/health.controller';
import { ConfigController } from './infrastructure/controllers/config.controller';
import { DynamodbFeatureFlagService } from './infrastructure/services/dynamodb-feature-flag.service';

@Module({
    imports: [TypeOrmModule.forFeature([TopUpOrmEntity]), MetricsModule],
    controllers: [TopUpController, HealthController, ConfigController],
    providers: [
        ProcessTopUpUseCase,
        GetTopUpsUseCase,
        GetTopUpUseCase,
        DynamodbFeatureFlagService,
        {
            provide: 'TopUpRepository',
            useClass: PostgresTopupRepository,
        },
        {
            provide: 'PrimaryProvider',
            useClass: BlueProviderAdapter,
        },
        {
            provide: 'BackupProvider',
            useClass: TelcoBackupAdapter,
        },
    ],
    exports: [ProcessTopUpUseCase],
})
export class TopupModule {}