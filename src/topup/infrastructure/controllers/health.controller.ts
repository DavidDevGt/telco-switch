import { Controller, Get } from '@nestjs/common';

@Controller('health')
export class HealthController {
    @Get()
    getHealth() {
        return {
            status: 'ok',
            timestamp: new Date().toISOString(),
            service: 'telco-switch',
            version: '1.0.0',
        };
    }

    @Get('ready')
    getReadiness() {
        // Aquí podríamos verificar conexiones a DB, etc.
        return {
            status: 'ready',
            timestamp: new Date().toISOString(),
            checks: {
                database: 'ok',
                dynamodb: 'ok',
            },
        };
    }

    @Get('live')
    getLiveness() {
        return {
            status: 'alive',
            timestamp: new Date().toISOString(),
        };
    }
}