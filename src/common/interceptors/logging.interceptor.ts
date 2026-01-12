import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
    intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
        const request = context.switchToHttp().getRequest();
        const { method, url, body } = request;

        // Sanitizar el body: enmascarar números de teléfono
        const sanitizedBody = this.sanitizeBody(body);

        console.log(`[${method}] ${url} - Body: ${JSON.stringify(sanitizedBody)}`);

        const now = Date.now();
        return next.handle().pipe(
            tap(() => {
                console.log(`[${method}] ${url} - Response time: ${Date.now() - now}ms`);
            }),
        );
    }

    private sanitizeBody(body: any): any {
        if (!body) return body;

        const sanitized = { ...body };
        if (sanitized.phoneNumber) {
            // Enmascarar: mostrar solo los últimos 4 dígitos
            sanitized.phoneNumber = `***${sanitized.phoneNumber.slice(-4)}`;
        }
        return sanitized;
    }
}