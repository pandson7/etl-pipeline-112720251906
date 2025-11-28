# ETL Pipeline Solution Cost Analysis Estimate Report

## Service Overview

ETL Pipeline Solution is a fully managed, serverless service that allows you to This project uses multiple AWS services.. This service follows a pay-as-you-go pricing model, making it cost-effective for various workloads.

## Pricing Model

This cost analysis estimate is based on the following pricing model:
- **ON DEMAND** pricing (pay-as-you-go) unless otherwise specified
- Standard service configurations without reserved capacity or savings plans
- No caching or optimization techniques applied

## Assumptions

- Standard ON DEMAND pricing model for all services
- US East (N. Virginia) region for all resources
- Glue ETL jobs use G.1X worker type with 2 DPUs maximum
- Lambda functions use 512MB memory allocation
- S3 Standard storage class for both input and output buckets
- DynamoDB on-demand billing mode
- API Gateway REST API (not HTTP API)
- No data transfer costs between services in same region
- No CloudWatch detailed monitoring costs included

## Limitations and Exclusions

- Data transfer costs between regions
- CloudWatch logs and monitoring costs
- Development and testing environment costs
- IAM and security service costs
- Network ACL and security group costs
- AWS support plan costs
- Reserved instance or Savings Plans discounts

## Cost Breakdown

### Unit Pricing Details

| Service | Resource Type | Unit | Price | Free Tier |
|---------|--------------|------|-------|------------|
| AWS Glue ETL | Etl Dpu Hour | DPU-Hour | $0.44 | No free tier for AWS Glue |
| AWS Lambda | Requests | 1,000,000 requests | $0.20 | First 1M requests and 400,000 GB-seconds per month free |
| AWS Lambda | Compute | GB-second | $0.0000166667 | First 1M requests and 400,000 GB-seconds per month free |
| Amazon S3 | Storage | GB-month (first 50TB) | $0.023 | First 5GB storage, 20,000 GET requests, 2,000 PUT requests per month free for 12 months |
| Amazon S3 | Put Requests | 1,000 requests | $0.005 | First 5GB storage, 20,000 GET requests, 2,000 PUT requests per month free for 12 months |
| Amazon S3 | Get Requests | 1,000 requests | $0.0004 | First 5GB storage, 20,000 GET requests, 2,000 PUT requests per month free for 12 months |
| Amazon DynamoDB | Storage | GB-month (beyond 25GB free) | $0.25 | First 25GB storage, 2.5M read requests, 1M write requests per month free |
| Amazon DynamoDB | Read Requests | 1,000,000 read request read requests | $0.125 | First 25GB storage, 2.5M read requests, 1M write requests per month free |
| Amazon DynamoDB | Write Requests | 1,000,000 write request write requests | $0.625 | First 25GB storage, 2.5M read requests, 1M write requests per month free |
| Amazon API Gateway | Api Requests | 1,000,000 requests (first 333M requests) | $3.50 | First 1M API calls per month free for 12 months |

### Cost Calculation

| Service | Usage | Calculation | Monthly Cost |
|---------|-------|-------------|-------------|
| AWS Glue ETL | Processing Parquet to JSON transformation jobs (Low: 20 DPU-hours per month (10 jobs × 2 DPUs × 1 hour), Medium: 80 DPU-hours per month (40 jobs × 2 DPUs × 1 hour), High: 200 DPU-hours per month (100 jobs × 2 DPUs × 1 hour)) | Low: $0.44 × 20 DPU-hours = $8.80, Medium: $0.44 × 80 DPU-hours = $35.20, High: $0.44 × 200 DPU-hours = $88.00 | N/A |
| AWS Lambda | API backend functions for file upload, job management, and status polling (Low: 10,000 requests, 5,000 GB-seconds per month, Medium: 40,000 requests, 20,000 GB-seconds per month, High: 100,000 requests, 50,000 GB-seconds per month) | Low: $0.20/1M × 0.01M requests + $0.0000166667 × 5,000 GB-seconds = $0.42, Medium: $0.20/1M × 0.04M requests + $0.0000166667 × 20,000 GB-seconds = $1.68, High: $0.20/1M × 0.1M requests + $0.0000166667 × 50,000 GB-seconds = $4.20 | N/A |
| Amazon S3 | Storage for input Parquet files and output JSON files, plus API requests (Low: 100GB storage, 1,000 PUT requests, 5,000 GET requests per month, Medium: 400GB storage, 4,000 PUT requests, 20,000 GET requests per month, High: 1,000GB storage, 10,000 PUT requests, 50,000 GET requests per month) | Low: $0.023 × 100GB + $0.005 × 1 + $0.0004 × 5 = $2.53, Medium: $0.023 × 400GB + $0.005 × 4 + $0.0004 × 20 = $10.12, High: $0.023 × 1,000GB + $0.005 × 10 + $0.0004 × 50 = $25.30 | N/A |
| Amazon DynamoDB | Job metadata storage with on-demand read/write capacity (Low: 1GB storage, 50,000 reads, 10,000 writes per month, Medium: 4GB storage, 200,000 reads, 40,000 writes per month, High: 10GB storage, 500,000 reads, 100,000 writes per month) | Low: $0 storage (free tier) + $0.125/1M × 0.05M reads + $0.625/1M × 0.01M writes = $0.31, Medium: $0 storage (free tier) + $0.125/1M × 0.2M reads + $0.625/1M × 0.04M writes = $1.25, High: $0 storage (free tier) + $0.125/1M × 0.5M reads + $0.625/1M × 0.1M writes = $3.13 | N/A |
| Amazon API Gateway | REST API endpoints for file upload, job management, and status polling (Low: 100,000 API requests per month, Medium: 400,000 API requests per month, High: 1,000,000 API requests per month) | Low: $3.50/1M × 0.1M requests = $0.35, Medium: $3.50/1M × 0.4M requests = $1.40, High: $3.50/1M × 1M requests = $3.50 | N/A |

### Free Tier

Free tier information by service:
- **AWS Glue ETL**: No free tier for AWS Glue
- **AWS Lambda**: First 1M requests and 400,000 GB-seconds per month free
- **Amazon S3**: First 5GB storage, 20,000 GET requests, 2,000 PUT requests per month free for 12 months
- **Amazon DynamoDB**: First 25GB storage, 2.5M read requests, 1M write requests per month free
- **Amazon API Gateway**: First 1M API calls per month free for 12 months

## Cost Scaling with Usage

The following table illustrates how cost estimates scale with different usage levels:

| Service | Low Usage | Medium Usage | High Usage |
|---------|-----------|--------------|------------|
| AWS Glue ETL | $8.80 | $35.20 | $88.00 |
| AWS Lambda | $0.42 | $1.68 | $4.20 |
| Amazon S3 | $2.53 | $10.12 | $25.30 |
| Amazon DynamoDB | $0.31 | $1.25 | $3.13 |
| Amazon API Gateway | $0.35 | $1.40 | $3.50 |
| **Total Monthly Cost** | **$12.41** | **$49.65** | **$124.13** |

### Key Cost Factors

- **AWS Glue ETL**: Processing Parquet to JSON transformation jobs
- **AWS Lambda**: API backend functions for file upload, job management, and status polling
- **Amazon S3**: Storage for input Parquet files and output JSON files, plus API requests
- **Amazon DynamoDB**: Job metadata storage with on-demand read/write capacity
- **Amazon API Gateway**: REST API endpoints for file upload, job management, and status polling

## Projected Costs Over Time

The following projections show estimated monthly costs over a 12-month period based on different growth patterns:

Insufficient data to generate cost projections. See Custom Analysis Data section for available cost information.

## Detailed Cost Analysis

### Pricing Model

ON DEMAND


### Exclusions

- Data transfer costs between regions
- CloudWatch logs and monitoring costs
- Development and testing environment costs
- IAM and security service costs
- Network ACL and security group costs
- AWS support plan costs
- Reserved instance or Savings Plans discounts

### Recommendations

#### Immediate Actions

- Optimize Glue job DPU allocation based on actual data processing requirements
- Implement S3 Intelligent Tiering for long-term storage cost optimization
- Use Lambda provisioned concurrency only if consistent low latency is required
- Monitor DynamoDB usage patterns and consider provisioned capacity for predictable workloads
- Implement API Gateway caching for frequently accessed endpoints
#### Best Practices

- Set up CloudWatch alarms for cost monitoring and budget alerts
- Use S3 lifecycle policies to transition older files to cheaper storage classes
- Implement proper error handling and retry logic to avoid unnecessary costs
- Consider using AWS Glue job bookmarks to avoid reprocessing data
- Use AWS Cost Explorer to track and analyze spending patterns
- Implement resource tagging for better cost allocation and tracking



## Cost Optimization Recommendations

### Immediate Actions

- Optimize Glue job DPU allocation based on actual data processing requirements
- Implement S3 Intelligent Tiering for long-term storage cost optimization
- Use Lambda provisioned concurrency only if consistent low latency is required

### Best Practices

- Set up CloudWatch alarms for cost monitoring and budget alerts
- Use S3 lifecycle policies to transition older files to cheaper storage classes
- Implement proper error handling and retry logic to avoid unnecessary costs

## Conclusion

By following the recommendations in this report, you can optimize your ETL Pipeline Solution costs while maintaining performance and reliability. Regular monitoring and adjustment of your usage patterns will help ensure cost efficiency as your workload evolves.
