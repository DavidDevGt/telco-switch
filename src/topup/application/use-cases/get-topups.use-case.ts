import { Inject, Injectable } from '@nestjs/common';
import { TopUp } from '../../domain/entities/topup.entity';
import type { ITopUpRepository } from '../ports/topup-repository.port';

@Injectable()
export class GetTopUpsUseCase {
    constructor(
        @Inject('TopUpRepository') private readonly repository: ITopUpRepository,
    ) {}

    async execute(): Promise<TopUp[]> {
        return this.repository.findAll();
    }
}