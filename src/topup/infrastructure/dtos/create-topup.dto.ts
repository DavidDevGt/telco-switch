import { IsNotEmpty, IsNumber, IsPositive, Matches } from 'class-validator';

export class CreateTopupDto {
    @IsNotEmpty()
    @Matches(/^502[0-9]{8}$/, { message: 'El número de teléfono debe comenzar con 502 y tener 11 dígitos en total' })
    phoneNumber: string;

    @IsNumber({ maxDecimalPlaces: 2 }, { message: 'El monto debe ser un número con máximo 2 decimales' })
    @IsPositive({ message: 'El monto debe ser mayor a cero' })
    amount: number;
}