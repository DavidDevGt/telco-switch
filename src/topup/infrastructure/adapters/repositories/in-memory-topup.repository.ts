import { Injectable } from '@nestjs/common';
import { ITopUpRepository } from '../../../application/ports/topup-repository.port';
import { TopUp } from '../../../domain/entities/topup.entity';

@Injectable()
export class InMemoryTopUpRepository implements ITopUpRepository {
    private topups: Map<string, TopUp> = new Map();

    async save(topup: TopUp): Promise<void> {
        this.topups.set(topup.id, topup);
        console.log(`[Repository] TopUp ${topup.id} guardado con estado: ${topup.status}`);
    }

    async findById(id: string): Promise<TopUp | null> {
        return this.topups.get(id) || null;
    }

    async findAll(): Promise<TopUp[]> {
        return Array.from(this.topups.values());
    }
}