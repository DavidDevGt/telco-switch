#!/bin/bash

echo "🚀 Starting TelcoSwitch Integration Tests with LocalStack"
echo "======================================================="

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Function to print status
print_status() {
    echo -e "${GREEN}✅ $1${NC}"
}

print_warning() {
    echo -e "${YELLOW}⚠️  $1${NC}"
}

print_error() {
    echo -e "${RED}❌ $1${NC}"
}

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
    print_error "Docker is not running. Please start Docker first."
    exit 1
fi

# Start LocalStack and PostgreSQL
echo "Starting LocalStack and PostgreSQL..."
docker-compose up -d localstack postgres

# Wait for LocalStack to be ready
echo "Waiting for LocalStack to be ready..."
max_attempts=30
attempt=1

while [ $attempt -le $max_attempts ]; do
    if docker-compose exec -T localstack awslocal dynamodb list-tables > /dev/null 2>&1; then
        print_status "LocalStack is ready!"
        break
    fi

    echo "Attempt $attempt/$max_attempts: LocalStack not ready yet..."
    sleep 5
    attempt=$((attempt + 1))
done

if [ $attempt -gt $max_attempts ]; then
    print_error "LocalStack failed to start within expected time"
    docker-compose logs localstack
    exit 1
fi

# Wait for PostgreSQL to be ready
echo "Waiting for PostgreSQL to be ready..."
attempt=1
while [ $attempt -le $max_attempts ]; do
    if docker-compose exec -T postgres pg_isready -U admin -d telco_switch > /dev/null 2>&1; then
        print_status "PostgreSQL is ready!"
        break
    fi

    echo "Attempt $attempt/$max_attempts: PostgreSQL not ready yet..."
    sleep 3
    attempt=$((attempt + 1))
done

if [ $attempt -gt $max_attempts ]; then
    print_error "PostgreSQL failed to start within expected time"
    docker-compose logs postgres
    exit 1
fi

# Verify DynamoDB table exists
echo "Verifying DynamoDB setup..."
if docker-compose exec -T localstack awslocal dynamodb describe-table --table-name FeatureFlags > /dev/null 2>&1; then
    print_status "FeatureFlags table exists"
else
    print_error "FeatureFlags table not found"
    exit 1
fi

# Check feature flag data
echo "Checking feature flag data..."
FLAG_VALUE=$(docker-compose exec -T localstack awslocal dynamodb get-item --table-name FeatureFlags --key '{"flagName": {"S": "failover_enabled"}}' --query 'Item.enabled.BOOL' --output text 2>/dev/null)

if [ "$FLAG_VALUE" = "True" ]; then
    print_status "Failover flag is enabled (as expected)"
else
    print_warning "Failover flag status: $FLAG_VALUE"
fi

# Run integration tests
echo ""
echo "Running Integration Tests..."
echo "=========================="

if npm run test:integration; then
    print_status "All integration tests passed!"
else
    print_error "Some integration tests failed"
    exit 1
fi

# Run all tests
echo ""
echo "Running Complete Test Suite..."
echo "=============================="

if npm test; then
    print_status "All tests passed successfully!"
else
    print_error "Some tests failed"
    exit 1
fi

# Cleanup
echo ""
echo "Cleaning up..."
docker-compose down -v

print_status "Integration testing completed successfully! 🎉"
echo ""
echo "📊 Test Results Summary:"
echo "  ✅ LocalStack DynamoDB integration"
echo "  ✅ PostgreSQL database integration"
echo "  ✅ Feature flag dynamic configuration"
echo "  ✅ Health checks functionality"
echo "  ✅ Error handling and validation"
echo "  ✅ PII sanitization in logs"
echo "  ✅ Complete API workflow testing"