import { Injectable } from '@nestjs/common';
import { IMobileProvider, TopUpResponse } from '../../../application/ports/mobile-provider.port';

@Injectable()
export class BlueCellAdapter implements IMobileProvider {
    getName(): string {
        return 'BlueCell';
    }

    async sendTopUp(phone: string, amount: number): Promise<TopUpResponse> {
        console.log(`[BlueCell] Procesando recarga de Q${amount} para ${phone}...`);

        // Simular latencia de red (1.5 segundos)
        await new Promise((resolve) => setTimeout(resolve, 1500));

        // Simular fallo aleatorio (Falla el 40% de las veces)
        const isSuccess = Math.random() > 0.4;

        if (!isSuccess) {
            console.error(`[BlueCell] Error: El servidor no responde (Simulated Timeout)`);
            return {
                success: false,
                errorMessage: 'TIMEOUT_FROM_BLUECELL',
            };
        }

        const transactionId = `BC-${Math.floor(Math.random() * 1000000)}`;
        console.log(`[BlueCell] Éxito. Transacción: ${transactionId}`);

        return {
            success: true,
            transactionId,
        };
    }
}