import { Test, TestingModule } from '@nestjs/testing';
import { TopUpController } from './topup.controller';
import { ProcessTopUpUseCase } from '../../application/use-cases/process-topup.use-case';
import { TopUp, TopUpStatus } from '../../domain/entities/topup.entity';

describe('TopUpController', () => {
    let controller: TopUpController;
    let useCase: jest.Mocked<ProcessTopUpUseCase>;

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            controllers: [TopUpController],
            providers: [
                {
                    provide: ProcessTopUpUseCase,
                    useValue: {
                        execute: jest.fn(),
                    },
                },
            ],
        }).compile();

        controller = module.get<TopUpController>(TopUpController);
        useCase = module.get(ProcessTopUpUseCase);
    });

    it('debería procesar una recarga exitosa', async () => {
        const mockTopUp = new TopUp(
            'test-id',
            '50212345678',
            10.00,
            'BlueCell',
            TopUpStatus.SUCCESSFUL,
            new Date(),
            'BC-123'
        );

        useCase.execute.mockResolvedValue(mockTopUp);

        const result = await controller.createTopup({
            phoneNumber: '50212345678',
            amount: 10.00
        });

        expect(result).toEqual(mockTopUp);
        expect(useCase.execute).toHaveBeenCalledWith('50212345678', 10.00);
    });

    it('debería procesar una recarga fallida', async () => {
        const mockTopUp = new TopUp(
            'test-id',
            '50212345678',
            10.00,
            'BlueCell',
            TopUpStatus.FAILED,
            new Date()
        );

        useCase.execute.mockResolvedValue(mockTopUp);

        const result = await controller.createTopup({
            phoneNumber: '50212345678',
            amount: 10.00
        });

        expect(result.status).toBe(TopUpStatus.FAILED);
    });
});