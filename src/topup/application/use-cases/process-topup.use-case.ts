import { Inject, Injectable } from '@nestjs/common';
import { TopUp, TopUpStatus } from '../../domain/entities/topup.entity';
import type { IMobileProvider } from '../ports/mobile-provider.port';
import type { ITopUpRepository } from '../ports/topup-repository.port';
import { DynamodbFeatureFlagService } from '../../infrastructure/services/dynamodb-feature-flag.service';
import { MetricsService } from '../../../common/metrics/metrics.service';
const { v4: uuidv4 } = require('uuid');

@Injectable()
export class ProcessTopUpUseCase {
    constructor(
        @Inject('TopUpRepository') private readonly repository: ITopUpRepository,
        @Inject('PrimaryProvider') private readonly primaryProvider: IMobileProvider,
        @Inject('BackupProvider') private readonly backupProvider: IMobileProvider,
        private readonly featureFlagService: DynamodbFeatureFlagService,
        private readonly metricsService: MetricsService,
    ) { }

    async execute(phone: string, amount: number): Promise<TopUp> {
        const startTime = Date.now();

        const topup = new TopUp(
            uuidv4(),
            phone,
            amount,
            this.primaryProvider.getName(),
            TopUpStatus.PENDING,
            new Date(),
        );

        await this.repository.save(topup);

        try {
            console.log(`Intentando recarga con ${this.primaryProvider.getName()}...`);
            const response = await this.primaryProvider.sendTopUp(phone, amount);

            if (response.success) {
                topup.markAsSuccessful(response.transactionId!);
                this.metricsService.incrementTopupSuccess(topup.providerName);
            } else {
                try {
                    const failoverEnabled = await this.featureFlagService.isFailoverEnabled();
                    if (failoverEnabled) {
                        console.warn(`${this.primaryProvider.getName()} falló. Intentando con respaldo: ${this.backupProvider.getName()}...`);
                        topup.providerName = this.backupProvider.getName();

                        const backupResponse = await this.backupProvider.sendTopUp(phone, amount);

                        if (backupResponse.success) {
                            topup.markAsSuccessful(backupResponse.transactionId!);
                            this.metricsService.incrementTopupSuccess(topup.providerName);
                        } else {
                            topup.markAsFailed();
                            this.metricsService.incrementTopupFailure(topup.providerName);
                        }
                    } else {
                        console.warn(`${this.primaryProvider.getName()} falló y failover está deshabilitado.`);
                        topup.markAsFailed();
                        this.metricsService.incrementTopupFailure(topup.providerName);
                    }
                } catch (flagError) {
                    console.warn('Error leyendo feature flag, defaulting failover to enabled:', flagError.message);
                    console.warn(`${this.primaryProvider.getName()} falló. Intentando con respaldo: ${this.backupProvider.getName()}...`);
                    topup.providerName = this.backupProvider.getName();

                    const backupResponse = await this.backupProvider.sendTopUp(phone, amount);

                    if (backupResponse.success) {
                        topup.markAsSuccessful(backupResponse.transactionId!);
                        this.metricsService.incrementTopupSuccess(topup.providerName);
                    } else {
                        topup.markAsFailed();
                        this.metricsService.incrementTopupFailure(topup.providerName);
                    }
                }
            }
        } catch (error) {
            topup.markAsFailed();
            this.metricsService.incrementTopupFailure(topup.providerName);
            console.error('Error crítico en el proceso de recarga:', error.message);
        }

        await this.repository.save(topup);

        const duration = (Date.now() - startTime) / 1000; // en segundos
        this.metricsService.recordTopupDuration(topup.providerName, duration);
        this.metricsService.incrementTopupTotal(topup.providerName);

        return topup;
    }
}