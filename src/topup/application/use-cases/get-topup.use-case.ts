import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { TopUp } from '../../domain/entities/topup.entity';
import type { ITopUpRepository } from '../ports/topup-repository.port';

@Injectable()
export class GetTopUpUseCase {
    constructor(
        @Inject('TopUpRepository') private readonly repository: ITopUpRepository,
    ) {}

    async execute(id: string): Promise<TopUp> {
        const topup = await this.repository.findById(id);
        if (!topup) {
            throw new NotFoundException(`TopUp with id ${id} not found`);
        }
        return topup;
    }
}