import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { DynamodbFeatureFlagService } from './dynamodb-feature-flag.service';

describe('DynamodbFeatureFlagService', () => {
    let service: DynamodbFeatureFlagService;
    let configService: jest.Mocked<ConfigService>;

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [
                DynamodbFeatureFlagService,
                {
                    provide: ConfigService,
                    useValue: {
                        get: jest.fn((key: string) => {
                            const config = {
                                'aws.dynamodbEndpoint': 'http://localhost:8000',
                                'aws.region': 'us-east-1',
                            };
                            return config[key];
                        }),
                    },
                },
            ],
        }).compile();

        service = module.get<DynamodbFeatureFlagService>(DynamodbFeatureFlagService);
        configService = module.get(ConfigService);
    });

    it('should be defined', () => {
        expect(service).toBeDefined();
    });

    it('should use config service values', () => {
        // Test that config service is called correctly
        expect(configService.get).toHaveBeenCalledWith('aws.dynamodbEndpoint');
        expect(configService.get).toHaveBeenCalledWith('aws.region');
    });

    // Note: Full integration tests with DynamoDB would require a test database
    // These unit tests focus on service instantiation and configuration
});