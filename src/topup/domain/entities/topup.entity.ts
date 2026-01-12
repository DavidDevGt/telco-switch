export enum TopUpStatus {
    PENDING = 'PENDING',
    SUCCESSFUL = 'SUCCESSFUL',
    FAILED = 'FAILED',
}

export class TopUp {
    constructor(
        public readonly id: string,
        public readonly phoneNumber: string,
        public readonly amount: number,
        public providerName: string, // BlueCell o RedNet
        public status: TopUpStatus,
        public readonly createdAt: Date,
        public externalTransactionId?: string,
    ) {
        this.validate();
    }

    private validate() {
        if (this.amount <= 0) {
            throw new Error("El monto debe ser mayor a cero");
        }

        if (!/^502[0-9]{8}$/.test(this.phoneNumber)) {
            throw new Error("Formato de numero de teléfono invalido");
        }
    }

    markAsSuccessful(externalId: string) {
        this.status = TopUpStatus.SUCCESSFUL;
        this.externalTransactionId = externalId;
    }

    markAsFailed() {
        this.status = TopUpStatus.FAILED;
    }
}