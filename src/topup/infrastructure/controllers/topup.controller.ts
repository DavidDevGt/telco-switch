import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { ProcessTopUpUseCase } from '../../application/use-cases/process-topup.use-case';
import { GetTopUpsUseCase } from '../../application/use-cases/get-topups.use-case';
import { GetTopUpUseCase } from '../../application/use-cases/get-topup.use-case';
import { CreateTopupDto } from '../dtos/create-topup.dto';
import { TopUp } from '../../domain/entities/topup.entity';

@Controller('topups')
export class TopUpController {
    constructor(
        private readonly processTopUpUseCase: ProcessTopUpUseCase,
        private readonly getTopUpsUseCase: GetTopUpsUseCase,
        private readonly getTopUpUseCase: GetTopUpUseCase,
    ) {}

    @Post()
    async createTopup(@Body() dto: CreateTopupDto): Promise<TopUp> {
        return this.processTopUpUseCase.execute(dto.phoneNumber, dto.amount);
    }

    @Get()
    async getTopups(): Promise<TopUp[]> {
        return this.getTopUpsUseCase.execute();
    }

    @Get(':id')
    async getTopup(@Param('id') id: string): Promise<TopUp> {
        return this.getTopUpUseCase.execute(id);
    }
}