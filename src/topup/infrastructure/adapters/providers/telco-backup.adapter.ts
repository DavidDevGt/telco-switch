import { Injectable } from '@nestjs/common';
import { IMobileProvider, TopUpResponse } from '../../../application/ports/mobile-provider.port';

@Injectable()
export class TelcoBackupAdapter implements IMobileProvider {
  getName(): string {
    return 'TelcoBackup';
  }

  async sendTopUp(phone: string, amount: number): Promise<TopUpResponse> {
    console.log(`[TelcoBackup] Procesando recarga de respaldo para ${phone}...`);

    // TelcoBackup es más rápido (0.5 segundos)
    await new Promise((resolve) => setTimeout(resolve, 500));

    // Simular fallo aleatorio (Falla solo el 10% de las veces)
    const isSuccess = Math.random() > 0.1;

    if (!isSuccess) {
      console.error(`[TelcoBackup] Error crítico: Proveedor de respaldo también caído`);
      return {
        success: false,
        errorMessage: 'TELCO_BACKUP_DOWN',
      };
    }

    const transactionId = `TB-${Math.floor(Math.random() * 1000000)}`;
    console.log(`[TelcoBackup] Éxito de respaldo. Transacción: ${transactionId}`);

    return {
      success: true,
      transactionId,
    };
  }
}