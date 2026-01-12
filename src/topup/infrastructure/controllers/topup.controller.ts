import { Body, Controller, Post } from '@nestjs/common';
import { ProcessTopUpUseCase } from '../../application/use-cases/process-topup.use-case';
import { CreateTopupDto } from '../dtos/create-topup.dto';
import { TopUp } from '../../domain/entities/topup.entity';

@Controller('topups')
export class TopUpController {
    constructor(private readonly processTopUpUseCase: ProcessTopUpUseCase) {}

    @Post()
    async createTopup(@Body() dto: CreateTopupDto): Promise<TopUp> {
        return this.processTopUpUseCase.execute(dto.phoneNumber, dto.amount);
    }
}