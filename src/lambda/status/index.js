const { DynamoDBClient, ScanCommand, GetItemCommand } = require('@aws-sdk/client-dynamodb');
const { marshall, unmarshall } = require('@aws-sdk/util-dynamodb');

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
    const { pathParameters } = event;
    
    if (pathParameters && pathParameters.jobId) {
      // Get specific job
      const result = await dynamodb.send(new GetItemCommand({
        TableName: process.env.JOBS_TABLE,
        Key: { jobId: { S: pathParameters.jobId } }
      }));
      
      if (!result.Item) {
        return {
          statusCode: 404,
          headers,
          body: JSON.stringify({ error: 'Job not found' })
        };
      }
      
      return {
        statusCode: 200,
        headers,
        body: JSON.stringify(unmarshall(result.Item))
      };
    } else {
      // List all jobs
      const result = await dynamodb.send(new ScanCommand({
        TableName: process.env.JOBS_TABLE
      }));
      
      const jobs = result.Items.map(item => unmarshall(item));
      jobs.sort((a, b) => new Date(b.uploadTimestamp) - new Date(a.uploadTimestamp));
      
      return {
        statusCode: 200,
        headers,
        body: JSON.stringify(jobs)
      };
    }
  } catch (error) {
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: error.message })
    };
  }
};
