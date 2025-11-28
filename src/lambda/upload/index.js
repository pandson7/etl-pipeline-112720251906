const { S3Client, PutObjectCommand } = require('@aws-sdk/client-s3');
const { getSignedUrl } = require('@aws-sdk/s3-request-presigner');
const { DynamoDBClient, PutItemCommand } = require('@aws-sdk/client-dynamodb');
const { randomUUID } = require('crypto');

const s3 = new S3Client({});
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
    const { fileName, fileSize } = body;
    
    if (!fileName.endsWith('.parquet')) {
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({ error: 'Only Parquet files are allowed' })
      };
    }
    
    if (fileSize > 100 * 1024 * 1024) {
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({ error: 'File size must be less than 100MB' })
      };
    }
    
    const jobId = randomUUID();
    const s3Key = `uploads/${jobId}/${fileName}`;
    
    // Generate presigned URL
    const command = new PutObjectCommand({
      Bucket: process.env.INPUT_BUCKET,
      Key: s3Key,
      ContentType: 'application/octet-stream'
    });
    
    const uploadUrl = await getSignedUrl(s3, command, { expiresIn: 3600 });
    
    // Create DynamoDB record
    await dynamodb.send(new PutItemCommand({
      TableName: process.env.JOBS_TABLE,
      Item: {
        jobId: { S: jobId },
        fileName: { S: fileName },
        fileSize: { N: fileSize.toString() },
        uploadTimestamp: { S: new Date().toISOString() },
        status: { S: 'PENDING' },
        inputS3Key: { S: s3Key }
      }
    }));
    
    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({ jobId, uploadUrl })
    };
  } catch (error) {
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: error.message })
    };
  }
};
