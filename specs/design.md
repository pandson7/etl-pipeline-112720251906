# Technical Design Document

## Architecture Overview

The ETL pipeline system consists of a React frontend, Node.js backend API, AWS Glue for data processing, S3 for file storage, and DynamoDB for metadata management. The architecture follows serverless principles for scalability and cost-effectiveness.

## System Components

### Frontend Application
- **Technology**: React.js with local development server
- **Purpose**: File upload interface, job monitoring dashboard, and output management
- **Key Features**: 
  - Drag-and-drop file upload
  - Real-time status updates via polling
  - Job history and filtering
  - Direct download links

### Backend API
- **Technology**: Node.js with Express framework
- **Runtime**: AWS Lambda with API Gateway
- **Purpose**: Handle file uploads, trigger ETL jobs, and serve job status
- **Endpoints**:
  - POST /upload - File upload and job initiation
  - GET /jobs - List all jobs with filtering
  - GET /jobs/{id} - Get specific job details
  - GET /jobs/{id}/download - Generate signed download URL

### ETL Processing
- **Technology**: AWS Glue with Python runtime
- **Purpose**: Transform Parquet files to JSON format
- **Job Configuration**:
  - Worker type: G.1X (4 vCPU, 16 GB memory)
  - Max capacity: 2 DPUs for cost optimization
  - Timeout: 30 minutes
  - Retry attempts: 2

### Data Storage
- **Input Storage**: S3 bucket for uploaded Parquet files
- **Output Storage**: S3 bucket for processed JSON files
- **Metadata Storage**: DynamoDB table for job tracking

### Real-time Updates
- **Method**: Frontend polling every 5 seconds for active jobs
- **Optimization**: Exponential backoff for completed jobs
- **Status States**: PENDING, RUNNING, COMPLETED, FAILED

## Data Flow Architecture

```
User Upload → Frontend → API Gateway → Lambda → S3 (Parquet)
                                    ↓
                              DynamoDB (Metadata)
                                    ↓
                              AWS Glue Job Trigger
                                    ↓
                         Glue ETL (Parquet → JSON)
                                    ↓
                              S3 (JSON Output)
                                    ↓
                         DynamoDB Status Update
                                    ↓
                         Frontend Polling → Display Results
```

## Database Schema

### DynamoDB Table: etl-jobs
```json
{
  "jobId": "string (partition key)",
  "fileName": "string",
  "fileSize": "number",
  "uploadTimestamp": "string (ISO 8601)",
  "status": "string (PENDING|RUNNING|COMPLETED|FAILED)",
  "glueJobId": "string",
  "inputS3Key": "string",
  "outputS3Key": "string",
  "startTime": "string (ISO 8601)",
  "endTime": "string (ISO 8601)",
  "errorMessage": "string",
  "recordCount": "number",
  "processingDuration": "number (seconds)"
}
```

## AWS Glue ETL Script

The Glue job will:
1. Read Parquet file from S3 input bucket
2. Convert to Spark DataFrame
3. Transform to JSON format with proper schema handling
4. Write JSON output to S3 output bucket
5. Update DynamoDB with completion status and metadata

```python
# Key transformation logic
df = spark.read.parquet(input_path)
df.coalesce(1).write.mode("overwrite").json(output_path)
```

## Security Considerations

- **S3 Buckets**: Private with IAM role-based access
- **API Gateway**: CORS enabled for frontend domain
- **Lambda Functions**: Minimal IAM permissions following least privilege
- **DynamoDB**: Encrypted at rest with AWS managed keys
- **File Upload**: Size limits (100MB) and format validation

## Infrastructure as Code

### CDK Stack Components
1. **S3 Buckets**: Input and output buckets with lifecycle policies
2. **DynamoDB Table**: Single table with on-demand billing
3. **Lambda Functions**: API handlers with appropriate IAM roles
4. **API Gateway**: REST API with CORS configuration
5. **Glue Job**: ETL job definition with required IAM role
6. **IAM Roles**: Service roles with minimal required permissions

### Deployment Strategy
- Single CDK stack deployment
- Environment-specific configuration via CDK context
- Automated resource cleanup on stack deletion

## Performance Optimization

### File Processing
- Glue job auto-scaling based on data size
- S3 multipart upload for large files
- Parallel processing for multiple jobs

### Frontend Performance
- Lazy loading for job history
- Pagination for large job lists
- Caching of completed job metadata

### Cost Optimization
- S3 Intelligent Tiering for long-term storage
- Glue job timeout to prevent runaway costs
- DynamoDB on-demand pricing for variable workloads

## Error Handling

### File Upload Errors
- Invalid file format validation
- File size limit enforcement
- S3 upload failure retry logic

### ETL Processing Errors
- Glue job failure notifications
- Automatic retry with exponential backoff
- Detailed error logging to CloudWatch

### API Error Responses
- Standardized error format
- Appropriate HTTP status codes
- User-friendly error messages

## Monitoring and Logging

### CloudWatch Integration
- Lambda function logs and metrics
- Glue job execution logs
- API Gateway access logs
- Custom metrics for job success rates

### Operational Dashboards
- Job processing times
- Error rates by component
- System resource utilization
- Cost tracking per job

## Testing Strategy

### Unit Testing
- Lambda function business logic
- Frontend component testing
- Glue job transformation logic

### Integration Testing
- End-to-end file processing workflow
- API endpoint testing
- S3 and DynamoDB integration

### Sample Data Testing
- Use provided green_tripdata_2025-01.parquet
- Validate complete transformation pipeline
- Performance testing with sample data
