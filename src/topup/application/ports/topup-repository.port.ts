import { TopUp } from '../../domain/entities/topup.entity';

export interface ITopUpRepository {
    save(topup: TopUp): Promise<void>;
    findById(id: string): Promise<TopUp | null>;
    findAll(): Promise<TopUp[]>;
}