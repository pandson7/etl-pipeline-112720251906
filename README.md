# ETL Pipeline Project

A comprehensive ETL (Extract, Transform, Load) pipeline built on AWS using modern cloud-native technologies. This project demonstrates a scalable, serverless data processing architecture with automated infrastructure deployment.

## 🏗️ Architecture Overview

This ETL pipeline consists of:

- **Data Ingestion**: S3 buckets for raw and processed data storage
- **Processing Engine**: AWS Glue for ETL transformations
- **Orchestration**: Lambda functions for workflow management
- **Monitoring**: CloudWatch for logging and metrics
- **Frontend**: React application for pipeline monitoring
- **Infrastructure**: AWS CDK for Infrastructure as Code

## 📁 Project Structure

```
etl-pipeline-112720251906/
├── cdk-app/                    # AWS CDK Infrastructure
│   ├── lib/                    # CDK stack definitions
│   ├── bin/                    # CDK app entry point
│   └── test/                   # Infrastructure tests
├── src/
│   ├── lambda/                 # Lambda function code
│   │   ├── trigger/            # Pipeline trigger functions
│   │   ├── status/             # Status monitoring functions
│   │   ├── upload/             # Data upload handlers
│   │   └── download/           # Data download handlers
│   └── glue/                   # Glue ETL scripts
├── frontend/                   # React monitoring dashboard
├── specs/                      # Project specifications
├── generated-diagrams/         # Architecture diagrams
├── pricing/                    # Cost analysis
└── qr-code/                   # Project QR code
```

## 🚀 Quick Start

### Prerequisites

- AWS CLI configured with appropriate permissions
- Node.js 18+ and npm
- AWS CDK CLI installed (`npm install -g aws-cdk`)
- Python 3.9+ (for Glue scripts)

### Deployment

1. **Clone the repository**
   ```bash
   git clone https://github.com/pandson7/etl-pipeline-112720251906.git
   cd etl-pipeline-112720251906
   ```

2. **Deploy Infrastructure**
   ```bash
   cd cdk-app
   npm install
   cdk bootstrap  # First time only
   cdk deploy
   ```

3. **Start Frontend Dashboard**
   ```bash
   cd frontend
   npm install
   npm start
   ```

## 🔧 Components

### Infrastructure (CDK)

The CDK application defines:
- S3 buckets for data storage
- Lambda functions for processing
- Glue jobs for ETL operations
- IAM roles and policies
- CloudWatch monitoring

### Lambda Functions

- **Trigger Function**: Initiates ETL pipeline on data arrival
- **Status Function**: Monitors pipeline execution status
- **Upload Function**: Handles data upload operations
- **Download Function**: Manages processed data retrieval

### Glue ETL Script

Python-based ETL script that:
- Extracts data from source S3 bucket
- Transforms data according to business rules
- Loads processed data to target S3 bucket

### Frontend Dashboard

React application providing:
- Pipeline status monitoring
- Job execution history
- Data processing metrics
- Real-time updates

## 📊 Architecture Diagrams

The project includes comprehensive architecture diagrams:

1. **High-Level Architecture**: Overall system design
2. **Infrastructure Diagram**: AWS resources and connections
3. **Data Flow Diagram**: Data processing workflow

View diagrams in the `generated-diagrams/` folder.

## 💰 Cost Analysis

Detailed cost analysis available in `pricing/etl_pipeline_cost_analysis.md` including:
- Monthly cost estimates
- Cost breakdown by service
- Optimization recommendations

## 🧪 Testing

Run infrastructure tests:
```bash
cd cdk-app
npm test
```

Run frontend tests:
```bash
cd frontend
npm test
```

## 📋 Project Management

The project includes Jira stories and specifications:
- **Requirements**: Detailed in `specs/requirements.md`
- **Design**: Architecture design in `specs/design.md`
- **Tasks**: Implementation tasks in `specs/tasks.md`
- **Jira Stories**: User stories in `jira-stories-summary.md`

## 🔍 Monitoring

The pipeline includes comprehensive monitoring:
- CloudWatch logs for all components
- Metrics for data processing volumes
- Alerts for pipeline failures
- Dashboard for real-time monitoring

## 🛠️ Development

### Adding New Lambda Functions

1. Create function code in `src/lambda/`
2. Update CDK stack in `cdk-app/lib/cdk-app-stack.ts`
3. Deploy changes with `cdk deploy`

### Modifying ETL Logic

1. Update Glue script in `src/glue/etl-script.py`
2. Test locally with Glue development endpoint
3. Deploy via CDK

### Frontend Development

1. Navigate to `frontend/` directory
2. Make changes to React components
3. Test with `npm start`
4. Build for production with `npm run build`

## 📚 Documentation

- [Requirements](specs/requirements.md)
- [Design Document](specs/design.md)
- [Task Breakdown](specs/tasks.md)
- [Cost Analysis](pricing/etl_pipeline_cost_analysis.md)
- [Jira Stories](jira-stories-summary.md)

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

For questions or issues:
1. Check the documentation in the `specs/` folder
2. Review the architecture diagrams
3. Check CloudWatch logs for runtime issues
4. Create an issue in the repository

## 🏷️ Tags

`aws` `etl` `serverless` `cdk` `lambda` `glue` `s3` `react` `data-pipeline` `cloud-native`
