import { validate } from 'class-validator';
import { CreateTopupDto } from './create-topup.dto';

describe('CreateTopupDto', () => {
    it('debería validar un DTO válido', async () => {
        const dto = new CreateTopupDto();
        dto.phoneNumber = '50212345678';
        dto.amount = 10.50;

        const errors = await validate(dto);
        expect(errors.length).toBe(0);
    });

    it('debería fallar con número de teléfono inválido (no comienza con 502)', async () => {
        const dto = new CreateTopupDto();
        dto.phoneNumber = '50112345678';
        dto.amount = 10.00;

        const errors = await validate(dto);
        expect(errors.length).toBeGreaterThan(0);
        expect(errors[0].constraints).toHaveProperty('matches');
    });

    it('debería fallar con número de teléfono demasiado corto', async () => {
        const dto = new CreateTopupDto();
        dto.phoneNumber = '5021234567';
        dto.amount = 10.00;

        const errors = await validate(dto);
        expect(errors.length).toBeGreaterThan(0);
        expect(errors[0].constraints).toHaveProperty('matches');
    });

    it('debería fallar con monto cero', async () => {
        const dto = new CreateTopupDto();
        dto.phoneNumber = '50212345678';
        dto.amount = 0;

        const errors = await validate(dto);
        expect(errors.length).toBeGreaterThan(0);
        expect(errors[0].constraints).toHaveProperty('isPositive');
    });

    it('debería fallar con monto negativo', async () => {
        const dto = new CreateTopupDto();
        dto.phoneNumber = '50212345678';
        dto.amount = -5.00;

        const errors = await validate(dto);
        expect(errors.length).toBeGreaterThan(0);
        expect(errors[0].constraints).toHaveProperty('isPositive');
    });

    it('debería validar monto con decimales', async () => {
        const dto = new CreateTopupDto();
        dto.phoneNumber = '50212345678';
        dto.amount = 10.99;

        const errors = await validate(dto);
        expect(errors.length).toBe(0);
    });

    it('debería fallar sin número de teléfono', async () => {
        const dto = new CreateTopupDto();
        dto.amount = 10.00;

        const errors = await validate(dto);
        expect(errors.length).toBeGreaterThan(0);
        expect(errors.some(error => error.property === 'phoneNumber')).toBe(true);
    });

    it('debería fallar sin monto', async () => {
        const dto = new CreateTopupDto();
        dto.phoneNumber = '50212345678';

        const errors = await validate(dto);
        expect(errors.length).toBeGreaterThan(0);
        expect(errors.some(error => error.property === 'amount')).toBe(true);
    });
});