export interface TopUpResponse {
    success: boolean;
    transactionId?: string;
    errorMessage?: string;
}

export interface IMobileProvider {
    getName(): string;
    sendTopUp(phone: string, amount: number): Promise<TopUpResponse>;
}