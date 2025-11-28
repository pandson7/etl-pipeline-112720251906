const { GlueClient, StartJobRunCommand } = require('@aws-sdk/client-glue');
const { DynamoDBClient, UpdateItemCommand } = require('@aws-sdk/client-dynamodb');

const glue = new GlueClient({});
const dynamodb = new DynamoDBClient({});

exports.handler = async (event) => {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Requested-With',
  };

  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers };
  }

  try {
    const body = JSON.parse(event.body);
    const { jobId } = body;
    
    const inputPath = `s3://${process.env.INPUT_BUCKET}/uploads/${jobId}/`;
    const outputPath = `s3://${process.env.OUTPUT_BUCKET}/output/${jobId}/`;
    
    const result = await glue.send(new StartJobRunCommand({
      JobName: process.env.GLUE_JOB_NAME,
      Arguments: {
        '--INPUT_PATH': inputPath,
        '--OUTPUT_PATH': outputPath,
        '--ETL_JOB_ID': jobId,
        '--TABLE_NAME': process.env.JOBS_TABLE
      }
    }));
    
    await dynamodb.send(new UpdateItemCommand({
      TableName: process.env.JOBS_TABLE,
      Key: { jobId: { S: jobId } },
      UpdateExpression: 'SET glueJobId = :glueJobId, outputS3Key = :outputKey',
      ExpressionAttributeValues: {
        ':glueJobId': { S: result.JobRunId },
        ':outputKey': { S: `output/${jobId}/` }
      }
    }));
    
    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({ success: true, glueJobId: result.JobRunId })
    };
  } catch (error) {
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: error.message })
    };
  }
};
