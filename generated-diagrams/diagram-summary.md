# ETL Pipeline Architecture Diagrams

## Overview
Generated AWS architecture diagrams for the ETL pipeline project based on the technical design specifications. The diagrams illustrate a serverless ETL system that processes Parquet files to JSON format using AWS services.

## Generated Diagrams

### 1. ETL Pipeline Architecture (`etl-pipeline-architecture.png`)
**Purpose**: High-level system architecture overview
**Components**:
- User interface with React frontend (local development)
- API Gateway and Lambda for API handling
- S3 buckets for input (Parquet) and output (JSON) storage
- DynamoDB for job metadata tracking
- AWS Glue for ETL processing
- CloudWatch for monitoring and logging

**Key Features**:
- Serverless architecture using Lambda and Glue
- Separation of input and output data storage
- Real-time job status tracking via DynamoDB
- Comprehensive monitoring with CloudWatch

### 2. ETL Pipeline Data Flow (`etl-pipeline-dataflow.png`)
**Purpose**: Step-by-step data processing workflow
**Process Flow**:
1. **File Upload**: User uploads Parquet file via React frontend
2. **API Processing**: API Gateway routes to Lambda upload handler
3. **Storage & Job Creation**: File stored in S3, job record created in DynamoDB
4. **ETL Processing**: Glue job triggered, processes Parquet to JSON
5. **Status Updates**: Job status updated in DynamoDB throughout process
6. **Monitoring**: All components log to CloudWatch for observability

**Data Movement**:
- Parquet files: User → S3 Input Bucket → Glue → S3 Output Bucket
- Metadata: Lambda → DynamoDB → Status API → Frontend (polling)
- Logs: All services → CloudWatch

### 3. ETL Pipeline Infrastructure (`etl-pipeline-infrastructure.png`)
**Purpose**: Detailed infrastructure components and relationships
**Infrastructure Components**:
- **Frontend Layer**: React application for local development
- **API Layer**: API Gateway with 4 Lambda functions (upload, jobs list, status, download)
- **Processing Layer**: AWS Glue job with G.1X workers for ETL operations
- **Storage Layer**: S3 buckets with lifecycle policies and size limits
- **Database Layer**: DynamoDB table with on-demand billing
- **Security & Monitoring**: IAM roles with least privilege, CloudWatch logging

**Technical Specifications**:
- Glue Job: G.1X workers (4 vCPU, 16 GB memory), 2 DPUs max capacity
- S3 Input: 100MB file size limit, Parquet format validation
- S3 Output: JSON files with lifecycle policies for cost optimization
- DynamoDB: On-demand billing, job tracking with timestamps and status
- Lambda: Node.js runtime for API functions
- IAM: Least privilege access for all service roles

## Architecture Principles

### Serverless Design
- No server management required
- Automatic scaling based on demand
- Pay-per-use pricing model

### Data Flow Optimization
- Direct S3 integration for file storage
- Efficient Parquet to JSON transformation
- Real-time status updates via polling

### Security & Compliance
- IAM roles with minimal required permissions
- Private S3 buckets with controlled access
- Encrypted data storage (DynamoDB, S3)

### Monitoring & Observability
- Comprehensive CloudWatch logging
- Job execution metrics and timing
- Error tracking and alerting capabilities

### Cost Optimization
- On-demand DynamoDB billing
- S3 lifecycle policies for storage management
- Glue job timeout limits to prevent runaway costs
- Efficient resource allocation (G.1X workers)

## File Locations
All diagrams are saved in: `/home/pandson/echo-architect-artifacts/etl-pipeline-112720251906/generated-diagrams/generated-diagrams/`

1. `etl-pipeline-architecture.png` - High-level architecture
2. `etl-pipeline-dataflow.png` - Data flow process
3. `etl-pipeline-infrastructure.png` - Infrastructure details

## Technical Implementation Notes
- Frontend uses React with local development server
- Backend API implemented as Lambda functions with Express framework
- ETL processing uses AWS Glue with Python runtime
- Real-time updates achieved through frontend polling every 5 seconds
- Job status states: PENDING, RUNNING, COMPLETED, FAILED
- Maximum file size: 100MB for cost and performance optimization
- Glue job timeout: 30 minutes with 2 retry attempts
