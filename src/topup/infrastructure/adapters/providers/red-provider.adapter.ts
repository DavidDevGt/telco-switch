import { Injectable } from '@nestjs/common';
import { IMobileProvider, TopUpResponse } from '../../../application/ports/mobile-provider.port';

@Injectable()
export class RedProviderAdapter implements IMobileProvider {
  getName(): string {
    return 'RedProvider';
  }

  async sendTopUp(phone: string, amount: number): Promise<TopUpResponse> {
    console.log(`[RedProvider] Procesando recarga de respaldo para ${phone}...`);

    // RedProvider es más rápido (0.5 segundos)
    await new Promise((resolve) => setTimeout(resolve, 500));

    // Simular fallo aleatorio (Falla solo el 10% de las veces)
    const isSuccess = Math.random() > 0.1;

    if (!isSuccess) {
      console.error(`[RedProvider] Error crítico: Proveedor de respaldo también caído`);
      return {
        success: false,
        errorMessage: 'RED_PROVIDER_DOWN',
      };
    }

    const transactionId = `RP-${Math.floor(Math.random() * 1000000)}`;
    console.log(`[RedProvider] Éxito de respaldo. Transacción: ${transactionId}`);

    return {
      success: true,
      transactionId,
    };
  }
}