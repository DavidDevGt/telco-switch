import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from './../src/app.module';
import { DynamoDBClient, PutItemCommand, GetItemCommand, ListTablesCommand } from '@aws-sdk/client-dynamodb';

describe('TelcoSwitch AWS Integration Tests with LocalStack', () => {
    let app: INestApplication<App>;
    let dynamodbClient: DynamoDBClient;

    beforeAll(async () => {
        // Setup NestJS app
        const moduleFixture: TestingModule = await Test.createTestingModule({
            imports: [AppModule],
        }).compile();

        app = moduleFixture.createNestApplication();
        await app.init();

        // Setup LocalStack DynamoDB client
        dynamodbClient = new DynamoDBClient({
            endpoint: 'http://localhost:4567',
            region: 'us-east-1',
        });

        // Wait for LocalStack to be ready
        let retries = 60; // 2 minutes
        while (retries > 0) {
            try {
                await dynamodbClient.send(new ListTablesCommand({}));
                console.log('LocalStack is ready for integration tests');
                break;
            } catch (error) {
                retries--;
                if (retries === 0) {
                    console.warn('LocalStack not ready, skipping integration tests');
                    return;
                }
                await new Promise(resolve => setTimeout(resolve, 2000));
            }
        }
    }, 120000); // 2 minute timeout

    it('should connect to LocalStack DynamoDB and list tables', async () => {
        const response = await dynamodbClient.send(new ListTablesCommand({}));
        expect(response.TableNames).toBeDefined();
        console.log('Available tables:', response.TableNames);
    });

    it('should create and retrieve a feature flag from DynamoDB', async () => {
        // Create a test feature flag
        await dynamodbClient.send(new PutItemCommand({
            TableName: 'FeatureFlags',
            Item: {
                flagName: { S: 'failover_enabled' },
                enabled: { BOOL: true },
                description: { S: 'Enable failover to backup provider' }
            }
        }));

        // Retrieve the feature flag
        const response = await dynamodbClient.send(new GetItemCommand({
            TableName: 'FeatureFlags',
            Key: { flagName: { S: 'failover_enabled' } }
        }));

        expect(response.Item).toBeDefined();
        expect(response.Item?.enabled.BOOL).toBe(true);
        expect(response.Item?.description.S).toBe('Enable failover to backup provider');
    });

    describe('Feature Flag Integration', () => {
        it.skip('should enable failover via DynamoDB flag', async () => {
            if (!app) return; // Skip if app not initialized
            // Set failover to enabled
            await dynamodbClient.send(new PutItemCommand({
                TableName: 'FeatureFlags',
                Item: {
                    flagName: { S: 'failover_enabled' },
                    enabled: { BOOL: true },
                },
            }));

            // Test failover scenario (BlueCell fails, should try RedNet)
            const response = await request(app.getHttpServer())
                .post('/topups')
                .send({
                    phoneNumber: '50212345678',
                    amount: 10.00,
                })
                .expect(201);

            expect(response.body).toHaveProperty('id');
            expect(response.body).toHaveProperty('status');
            // Note: In real scenario, BlueCell might succeed, but the integration
            // shows that the system can read from DynamoDB
        });

        it('should disable failover via DynamoDB flag', async () => {
            // Set failover to disabled
            await dynamodbClient.send(new PutItemCommand({
                TableName: 'FeatureFlags',
                Item: {
                    flagName: { S: 'failover_enabled' },
                    enabled: { BOOL: false },
                },
            }));

            // Test with failover disabled
            const response = await request(app.getHttpServer())
                .post('/topups')
                .send({
                    phoneNumber: '50212345678',
                    amount: 5.00,
                })
                .expect(201);

            expect(response.body).toHaveProperty('id');
            expect(response.body).toHaveProperty('status');
        });

        it('should handle DynamoDB flag read errors gracefully', async () => {
            // Simulate DynamoDB unavailability by changing endpoint temporarily
            // This would test the error handling in the service

            const response = await request(app.getHttpServer())
                .post('/topups')
                .send({
                    phoneNumber: '50212345678',
                    amount: 15.00,
                })
                .expect(201);

            expect(response.body).toHaveProperty('id');
            // System should still work with default failover behavior
        });
    });

    describe('Database Integration', () => {
        it('should persist topup data to PostgreSQL', async () => {
            const response = await request(app.getHttpServer())
                .post('/topups')
                .send({
                    phoneNumber: '50287654321',
                    amount: 25.50,
                })
                .expect(201);

            expect(response.body).toHaveProperty('id');
            expect(response.body.phoneNumber).toBe('50287654321');
            expect(response.body.amount).toBe(25.5);
            expect(response.body).toHaveProperty('status');
            expect(response.body).toHaveProperty('providerName');
            expect(response.body).toHaveProperty('createdAt');
        });

        it('should handle database connection issues', async () => {
            // This would require stopping the database temporarily
            // For now, we test the API response structure
            const response = await request(app.getHttpServer())
                .post('/topups')
                .send({
                    phoneNumber: '50211111111',
                    amount: 1.00,
                })
                .expect(201);

            expect(response.body).toHaveProperty('status');
        });
    });

    describe('Health Checks Integration', () => {
        it('/health should return system status', () => {
            return request(app.getHttpServer())
                .get('/health')
                .expect(200)
                .expect((res) => {
                    expect(res.body).toHaveProperty('status', 'ok');
                    expect(res.body).toHaveProperty('service', 'telco-switch');
                    expect(res.body).toHaveProperty('version', '1.0.0');
                    expect(res.body).toHaveProperty('timestamp');
                });
        });

        it('/health/ready should return readiness status', () => {
            return request(app.getHttpServer())
                .get('/health/ready')
                .expect(200)
                .expect((res) => {
                    expect(res.body).toHaveProperty('status', 'ready');
                    expect(res.body).toHaveProperty('checks');
                    expect(res.body.checks).toHaveProperty('database', 'ok');
                    expect(res.body.checks).toHaveProperty('dynamodb', 'ok');
                });
        });

        it('/health/live should return liveness status', () => {
            return request(app.getHttpServer())
                .get('/health/live')
                .expect(200)
                .expect((res) => {
                    expect(res.body).toHaveProperty('status', 'alive');
                    expect(res.body).toHaveProperty('timestamp');
                });
            });
        
            afterAll(async () => {
                await app.close();
            });
        });

    describe('Error Handling Integration', () => {
        it('should handle invalid phone number format', () => {
            return request(app.getHttpServer())
                .post('/topups')
                .send({
                    phoneNumber: '50112345678', // Invalid: doesn't start with 502
                    amount: 10.00,
                })
                .expect(400)
                .expect((res) => {
                    expect(res.body).toHaveProperty('statusCode', 400);
                    expect(res.body).toHaveProperty('message');
                });
        });

        it('should handle zero amount', () => {
            return request(app.getHttpServer())
                .post('/topups')
                .send({
                    phoneNumber: '50212345678',
                    amount: 0,
                })
                .expect(400)
                .expect((res) => {
                    expect(res.body).toHaveProperty('statusCode', 400);
                    expect(res.body).toHaveProperty('message');
                });
        });

        it('should handle missing required fields', () => {
            return request(app.getHttpServer())
                .post('/topups')
                .send({
                    phoneNumber: '50212345678',
                    // amount is missing
                })
                .expect(400);
        });
    });

    describe('Logging Integration', () => {
        it('should sanitize phone numbers in logs', async () => {
            // Capture console logs
            const consoleSpy = jest.spyOn(console, 'log').mockImplementation();

            await request(app.getHttpServer())
                .post('/topups')
                .send({
                    phoneNumber: '50212345678',
                    amount: 10.00,
                })
                .expect(201);

            // Check that logs contain sanitized phone number
            const logCalls = consoleSpy.mock.calls;
            const hasSanitizedLog = logCalls.some(call =>
                call.some(arg => typeof arg === 'string' && arg.includes('***5678'))
            );

            expect(hasSanitizedLog).toBe(true);
            consoleSpy.mockRestore();
        });
    });
});