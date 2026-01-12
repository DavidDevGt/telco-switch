import { Injectable } from '@nestjs/common';
import { IMobileProvider, TopUpResponse } from '../../../application/ports/mobile-provider.port';

@Injectable()
export class RedNetAdapter implements IMobileProvider {
  getName(): string {
    return 'RedNet';
  }

  async sendTopUp(phone: string, amount: number): Promise<TopUpResponse> {
    console.log(`[RedNet] Procesando recarga de respaldo para ${phone}...`);

    // RedNet es más rápido (0.5 segundos)
    await new Promise((resolve) => setTimeout(resolve, 500));

    // Simular fallo aleatorio (Falla solo el 10% de las veces)
    const isSuccess = Math.random() > 0.1;

    if (!isSuccess) {
      console.error(`[RedNet] Error crítico: Proveedor de respaldo también caído`);
      return {
        success: false,
        errorMessage: 'REDNET_DOWN',
      };
    }

    const transactionId = `RN-${Math.floor(Math.random() * 1000000)}`;
    console.log(`[RedNet] Éxito de respaldo. Transacción: ${transactionId}`);

    return {
      success: true,
      transactionId,
    };
  }
}