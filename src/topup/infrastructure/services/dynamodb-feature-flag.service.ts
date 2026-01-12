import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DynamoDBClient, GetItemCommand } from '@aws-sdk/client-dynamodb';

@Injectable()
export class DynamodbFeatureFlagService {
    private client: DynamoDBClient;

    constructor(private configService: ConfigService) {
        this.client = new DynamoDBClient({
            endpoint: this.configService.get('aws.dynamodbEndpoint'),
            region: this.configService.get('aws.region'),
        });
    }

    async isFailoverEnabled(): Promise<boolean> {
        try {
            const command = new GetItemCommand({
                TableName: 'FeatureFlags',
                Key: {
                    flagName: { S: 'failover_enabled' },
                },
            });

            const response = await this.client.send(command);
            return response.Item?.enabled?.BOOL ?? true; // Default true
        } catch (error) {
            console.warn('Error reading feature flag, defaulting to true:', error.message);
            return true;
        }
    }
}