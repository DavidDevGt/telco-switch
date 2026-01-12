import { Test, TestingModule } from '@nestjs/testing';
import { TopUpController } from './topup.controller';
import { ProcessTopUpUseCase } from '../../application/use-cases/process-topup.use-case';
import { GetTopUpsUseCase } from '../../application/use-cases/get-topups.use-case';
import { GetTopUpUseCase } from '../../application/use-cases/get-topup.use-case';
import { TopUp, TopUpStatus } from '../../domain/entities/topup.entity';

describe('TopUpController', () => {
    let controller: TopUpController;
    let processUseCase: jest.Mocked<ProcessTopUpUseCase>;
    let getTopUpsUseCase: jest.Mocked<GetTopUpsUseCase>;
    let getTopUpUseCase: jest.Mocked<GetTopUpUseCase>;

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
                {
                    provide: GetTopUpsUseCase,
                    useValue: {
                        execute: jest.fn(),
                    },
                },
                {
                    provide: GetTopUpUseCase,
                    useValue: {
                        execute: jest.fn(),
                    },
                },
            ],
        }).compile();

        controller = module.get<TopUpController>(TopUpController);
        processUseCase = module.get(ProcessTopUpUseCase);
        getTopUpsUseCase = module.get(GetTopUpsUseCase);
        getTopUpUseCase = module.get(GetTopUpUseCase);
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

        processUseCase.execute.mockResolvedValue(mockTopUp);

        const result = await controller.createTopup({
            phoneNumber: '50212345678',
            amount: 10.00
        });

        expect(result).toEqual(mockTopUp);
        expect(processUseCase.execute).toHaveBeenCalledWith('50212345678', 10.00);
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

        processUseCase.execute.mockResolvedValue(mockTopUp);

        const result = await controller.createTopup({
            phoneNumber: '50212345678',
            amount: 10.00
        });

        expect(result.status).toBe(TopUpStatus.FAILED);
    });
});