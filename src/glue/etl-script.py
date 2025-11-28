import sys
from awsglue.transforms import *
from awsglue.utils import getResolvedOptions
from pyspark.context import SparkContext
from awsglue.context import GlueContext
from awsglue.job import Job
import boto3
from datetime import datetime

args = getResolvedOptions(sys.argv, ['JOB_NAME', 'INPUT_PATH', 'OUTPUT_PATH', 'ETL_JOB_ID', 'TABLE_NAME'])

sc = SparkContext()
glueContext = GlueContext(sc)
spark = glueContext.spark_session
job = Job(glueContext)
job.init(args['JOB_NAME'], args)

dynamodb = boto3.resource('dynamodb')
table = dynamodb.Table(args['TABLE_NAME'])

try:
    # Update status to RUNNING
    table.update_item(
        Key={'jobId': args['ETL_JOB_ID']},
        UpdateExpression='SET #status = :status, startTime = :start_time',
        ExpressionAttributeNames={'#status': 'status'},
        ExpressionAttributeValues={
            ':status': 'RUNNING',
            ':start_time': datetime.utcnow().isoformat()
        }
    )
    
    # Read Parquet file
    df = spark.read.parquet(args['INPUT_PATH'])
    record_count = df.count()
    
    # Write as JSON
    df.coalesce(1).write.mode("overwrite").format("json").save(args['OUTPUT_PATH'])
    
    # Update status to COMPLETED
    table.update_item(
        Key={'jobId': args['ETL_JOB_ID']},
        UpdateExpression='SET #status = :status, endTime = :end_time, recordCount = :count',
        ExpressionAttributeNames={'#status': 'status'},
        ExpressionAttributeValues={
            ':status': 'COMPLETED',
            ':end_time': datetime.utcnow().isoformat(),
            ':count': record_count
        }
    )
    
except Exception as e:
    # Update status to FAILED
    table.update_item(
        Key={'jobId': args['ETL_JOB_ID']},
        UpdateExpression='SET #status = :status, endTime = :end_time, errorMessage = :error',
        ExpressionAttributeNames={'#status': 'status'},
        ExpressionAttributeValues={
            ':status': 'FAILED',
            ':end_time': datetime.utcnow().isoformat(),
            ':error': str(e)
        }
    )
    raise e

job.commit()
