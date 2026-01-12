#!/bin/bash

echo "Waiting for LocalStack to be ready..."
while ! awslocal dynamodb list-tables &>/dev/null; do
  echo "LocalStack not ready yet, waiting..."
  sleep 2
done

echo "LocalStack is ready! Creating DynamoDB table..."

# Create FeatureFlags table
awslocal dynamodb create-table \
    --table-name FeatureFlags \
    --attribute-definitions \
        AttributeName=flagName,AttributeType=S \
    --key-schema \
        AttributeName=flagName,KeyType=HASH \
    --billing-mode PAY_PER_REQUEST

echo "Table FeatureFlags created successfully!"

# Insert initial feature flag data
awslocal dynamodb put-item \
    --table-name FeatureFlags \
    --item '{
        "flagName": {"S": "failover_enabled"},
        "enabled": {"BOOL": true},
        "description": {"S": "Enable automatic failover to backup provider"},
        "lastModified": {"S": "'$(date -u +%Y-%m-%dT%H:%M:%SZ)'"}
    }'

echo "Feature flag 'failover_enabled' set to true"

# Verify table creation
echo "Verifying table creation..."
awslocal dynamodb list-tables
awslocal dynamodb describe-table --table-name FeatureFlags

echo "LocalStack initialization completed!"