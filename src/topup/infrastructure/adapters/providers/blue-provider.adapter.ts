import { Injectable } from '@nestjs/common';
import { IMobileProvider, TopUpResponse } from '../../../application/ports/mobile-provider.port';

@Injectable()
export class BlueProviderAdapter implements IMobileProvider {
    getName(): string {
        return 'BlueProvider';
    }

    async sendTopUp(phone: string, amount: number): Promise<TopUpResponse> {
        console.log(`[BlueProvider] Procesando recarga de Q${amount} para ${phone}...`);

        // Simular latencia de red (1.5 segundos)
        await new Promise((resolve) => setTimeout(resolve, 1500));

        // Simular fallo aleatorio (Falla el 40% de las veces)
        const isSuccess = Math.random() > 0.4;

        if (!isSuccess) {
            console.error(`[BlueProvider] Error: El servidor no responde (Simulated Timeout)`);
            return {
                success: false,
                errorMessage: 'TIMEOUT_FROM_BLUE_PROVIDER',
            };
        }

        const transactionId = `BP-${Math.floor(Math.random() * 1000000)}`;
        console.log(`[BlueProvider] Éxito. Transacción: ${transactionId}`);

        return {
            success: true,
            transactionId,
        };
    }
}