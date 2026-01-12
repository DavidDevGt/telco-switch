import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus } from '@nestjs/common';
import { Response } from 'express';

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
    catch(exception: unknown, host: ArgumentsHost) {
        const ctx = host.switchToHttp();
        const response = ctx.getResponse<Response>();

        let status = HttpStatus.INTERNAL_SERVER_ERROR;
        let message = 'Internal server error';

        if (exception instanceof HttpException) {
            status = exception.getStatus();
            message = exception.message;
        } else if (exception instanceof Error) {
            // Para errores de dominio, devolver 400 Bad Request
            if (exception.message.includes('invalido') || exception.message.includes('mayor a cero')) {
                status = HttpStatus.BAD_REQUEST;
                message = exception.message;
            } else {
                // Otros errores, loggear pero no exponer detalles
                console.error('Unexpected error:', exception.message);
                message = 'An unexpected error occurred';
            }
        }

        response.status(status).json({
            statusCode: status,
            message,
            timestamp: new Date().toISOString(),
        });
    }
}