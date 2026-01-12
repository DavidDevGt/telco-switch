import { Controller, Get } from '@nestjs/common';
import { DynamodbFeatureFlagService } from '../../infrastructure/services/dynamodb-feature-flag.service';

@Controller('config')
export class ConfigController {
    constructor(private readonly featureFlagService: DynamodbFeatureFlagService) {}

    @Get('feature-flags')
    async getFeatureFlags() {
        const failoverEnabled = await this.featureFlagService.isFailoverEnabled();
        return {
            failover_enabled: failoverEnabled,
        };
    }
}