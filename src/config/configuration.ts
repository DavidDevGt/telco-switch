export default () => ({
    port: parseInt(process.env.PORT || '3000', 10),
    database: {
        host: process.env.DB_HOST || 'localhost',
        port: parseInt(process.env.DB_PORT || '5433', 10),
        username: process.env.DB_USERNAME || 'admin',
        password: process.env.DB_PASSWORD || 'password123',
        name: process.env.DB_NAME || 'telco_switch',
    },
    aws: {
        region: process.env.AWS_REGION || 'us-east-1',
        accessKeyId: process.env.AWS_ACCESS_KEY_ID || 'test',
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || 'test',
        dynamodbEndpoint: process.env.DYNAMODB_ENDPOINT || 'http://localhost:4567',
    },
    features: {
        failoverEnabled: process.env.FAILOVER_ENABLED !== 'false',
    },
    logging: {
        level: process.env.LOG_LEVEL || 'info',
    },
});