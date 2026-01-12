import { Test, TestingModule } from '@nestjs/testing';
import { ProcessTopUpUseCase } from './process-topup.use-case';
import { TopUp, TopUpStatus } from '../../domain/entities/topup.entity';
import { IMobileProvider } from '../../application/ports/mobile-provider.port';
import { ITopUpRepository } from '../../application/ports/topup-repository.port';
import { DynamodbFeatureFlagService } from '../../infrastructure/services/dynamodb-feature-flag.service';
import { MetricsService } from '../../../common/metrics/metrics.service';

describe('ProcessTopUpUseCase', () => {
    let useCase: ProcessTopUpUseCase;
    let repository: jest.Mocked<ITopUpRepository>;
    let primaryProvider: jest.Mocked<IMobileProvider>;
    let backupProvider: jest.Mocked<IMobileProvider>;
    let featureFlagService: jest.Mocked<DynamodbFeatureFlagService>;
    let metricsService: jest.Mocked<MetricsService>;

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [
                ProcessTopUpUseCase,
                {
                    provide: 'TopUpRepository',
                    useValue: {
                        save: jest.fn(),
                        findById: jest.fn(),
                    },
                },
                {
                    provide: 'PrimaryProvider',
                    useValue: {
                        getName: jest.fn().mockReturnValue('TelcoPrimary'),
                        sendTopUp: jest.fn(),
                    },
                },
                {
                    provide: 'BackupProvider',
                    useValue: {
                        getName: jest.fn().mockReturnValue('TelcoBackup'),
                        sendTopUp: jest.fn(),
                    },
                },
                {
                    provide: DynamodbFeatureFlagService,
                    useValue: {
                        isFailoverEnabled: jest.fn(),
                    },
                },
                {
                    provide: MetricsService,
                    useValue: {
                        incrementTopupTotal: jest.fn(),
                        incrementTopupSuccess: jest.fn(),
                        incrementTopupFailure: jest.fn(),
                        recordTopupDuration: jest.fn(),
                    },
                },
            ],
        }).compile();

        useCase = module.get<ProcessTopUpUseCase>(ProcessTopUpUseCase);
        repository = module.get('TopUpRepository');
        primaryProvider = module.get('PrimaryProvider');
        backupProvider = module.get('BackupProvider');
        featureFlagService = module.get(DynamodbFeatureFlagService);
        metricsService = module.get(MetricsService);
    });

    it('Caso A: Éxito con proveedor primario', async () => {
        primaryProvider.sendTopUp.mockResolvedValue({ success: true, transactionId: 'TP-123' });
        featureFlagService.isFailoverEnabled.mockResolvedValue(true);

        const result = await useCase.execute('50212345678', 10.00);

        expect(result.status).toBe(TopUpStatus.SUCCESSFUL);
        expect(result.providerName).toBe('TelcoPrimary');
        expect(result.externalTransactionId).toBe('TP-123');
        expect(repository.save).toHaveBeenCalledTimes(2);
    });

    it('Caso B: Fallo del primario y éxito con el de respaldo', async () => {
        primaryProvider.sendTopUp.mockResolvedValue({ success: false });
        backupProvider.sendTopUp.mockResolvedValue({ success: true, transactionId: 'TB-456' });
        featureFlagService.isFailoverEnabled.mockResolvedValue(true);

        const result = await useCase.execute('50212345678', 10.00);

        expect(result.status).toBe(TopUpStatus.SUCCESSFUL);
        expect(result.providerName).toBe('TelcoBackup');
        expect(result.externalTransactionId).toBe('TB-456');
        expect(repository.save).toHaveBeenCalledTimes(2);
    });

    it('Caso C: Ambos fallan', async () => {
        primaryProvider.sendTopUp.mockResolvedValue({ success: false });
        backupProvider.sendTopUp.mockResolvedValue({ success: false });
        featureFlagService.isFailoverEnabled.mockResolvedValue(true);

        const result = await useCase.execute('50212345678', 10.00);

        expect(result.status).toBe(TopUpStatus.FAILED);
        expect(result.providerName).toBe('TelcoBackup');
        expect(repository.save).toHaveBeenCalledTimes(2);
    });

    it('Caso D: Fallo primario y failover deshabilitado', async () => {
        primaryProvider.sendTopUp.mockResolvedValue({ success: false });
        featureFlagService.isFailoverEnabled.mockResolvedValue(false);

        const result = await useCase.execute('50212345678', 10.00);

        expect(result.status).toBe(TopUpStatus.FAILED);
        expect(result.providerName).toBe('TelcoPrimary');
        expect(backupProvider.sendTopUp).not.toHaveBeenCalled();
    });

    it('Caso E: Error de excepción en proveedor primario', async () => {
        primaryProvider.sendTopUp.mockRejectedValue(new Error('Network timeout'));
        featureFlagService.isFailoverEnabled.mockResolvedValue(true);

        const result = await useCase.execute('50212345678', 10.00);

        expect(result.status).toBe(TopUpStatus.FAILED);
        expect(result.providerName).toBe('TelcoPrimary');
        expect(backupProvider.sendTopUp).not.toHaveBeenCalled();
    });

    it('Caso F: Monto cero debería fallar en validación de dominio', async () => {
        await expect(useCase.execute('50212345678', 0)).rejects.toThrow('El monto debe ser mayor a cero');
    });

    it('Caso G: Número de teléfono inválido', async () => {
        await expect(useCase.execute('50112345678', 10.00)).rejects.toThrow('Formato de numero de teléfono invalido');
    });

    it('Caso H: Monto negativo', async () => {
        await expect(useCase.execute('50212345678', -5.00)).rejects.toThrow('El monto debe ser mayor a cero');
    });

    it('Caso I: Feature flag service falla, default a true', async () => {
        primaryProvider.sendTopUp.mockResolvedValue({ success: false });
        backupProvider.sendTopUp.mockResolvedValue({ success: true, transactionId: 'RN-999' });
        featureFlagService.isFailoverEnabled.mockRejectedValue(new Error('DynamoDB down'));

        const result = await useCase.execute('50212345678', 10.00);

        expect(result.status).toBe(TopUpStatus.SUCCESSFUL);
        expect(result.providerName).toBe('TelcoBackup');
    });
});