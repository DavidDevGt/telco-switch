import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import type { ITopUpRepository } from '../../../application/ports/topup-repository.port';
import { TopUp } from '../../../domain/entities/topup.entity';
import { TopUpOrmEntity } from './topup.orm-entity';

@Injectable()
export class PostgresTopupRepository implements ITopUpRepository {
    constructor(
        @InjectRepository(TopUpOrmEntity)
        private readonly repository: Repository<TopUpOrmEntity>,
    ) {}

    async save(topup: TopUp): Promise<void> {
        const entity = TopUpOrmEntity.fromDomain(topup);
        await this.repository.save(entity);
        console.log(`[PostgresRepository] TopUp ${topup.id} guardado con estado: ${topup.status}`);
    }

    async findById(id: string): Promise<TopUp | null> {
        const entity = await this.repository.findOne({ where: { id } });
        return entity ? entity.toDomain() : null;
    }

    async findAll(): Promise<TopUp[]> {
        const entities = await this.repository.find();
        return entities.map(entity => entity.toDomain());
    }
}