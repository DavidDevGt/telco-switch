import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProcessTopUpUseCase } from './application/use-cases/process-topup.use-case';
import { PostgresTopupRepository } from './infrastructure/adapters/repositories/postgres-topup.repository';
import { TopUpOrmEntity } from './infrastructure/adapters/repositories/topup.orm-entity';
import { BlueCellAdapter } from './infrastructure/adapters/providers/bluecell.adapter';
import { RedNetAdapter } from './infrastructure/adapters/providers/rednet.adapter';
import { TopUpController } from './infrastructure/controllers/topup.controller';
import { HealthController } from './infrastructure/controllers/health.controller';
import { DynamodbFeatureFlagService } from './infrastructure/services/dynamodb-feature-flag.service';

@Module({
    imports: [TypeOrmModule.forFeature([TopUpOrmEntity])],
    controllers: [TopUpController, HealthController],
    providers: [
        ProcessTopUpUseCase,
        DynamodbFeatureFlagService,
        {
            provide: 'TopUpRepository',
            useClass: PostgresTopupRepository,
        },
        {
            provide: 'PrimaryProvider',
            useClass: BlueCellAdapter,
        },
        {
            provide: 'BackupProvider',
            useClass: RedNetAdapter,
        },
    ],
    exports: [ProcessTopUpUseCase],
})
export class TopupModule {}