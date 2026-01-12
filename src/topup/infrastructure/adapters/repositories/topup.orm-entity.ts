import { Entity, PrimaryColumn, Column, CreateDateColumn } from 'typeorm';
import { TopUp, TopUpStatus } from '../../../domain/entities/topup.entity';

@Entity('topups')
export class TopUpOrmEntity {
    @PrimaryColumn()
    id: string;

    @Column()
    phoneNumber: string;

    @Column({ type: 'integer' })
    amountInCents: number; // Monto en centavos para evitar precisión decimal

    @Column()
    providerName: string;

    @Column({ type: 'enum', enum: TopUpStatus })
    status: TopUpStatus;

    @CreateDateColumn()
    createdAt: Date;

    @Column({ nullable: true })
    externalTransactionId?: string;

    static fromDomain(topup: TopUp): TopUpOrmEntity {
        const entity = new TopUpOrmEntity();
        entity.id = topup.id;
        entity.phoneNumber = topup.phoneNumber;
        entity.amountInCents = Math.round(topup.amount * 100); // Convertir a centavos
        entity.providerName = topup.providerName;
        entity.status = topup.status;
        entity.createdAt = topup.createdAt;
        entity.externalTransactionId = topup.externalTransactionId;
        return entity;
    }

    toDomain(): TopUp {
        return new TopUp(
            this.id,
            this.phoneNumber,
            this.amountInCents / 100, // Convertir de centavos a decimal
            this.providerName,
            this.status,
            this.createdAt,
            this.externalTransactionId,
        );
    }
}