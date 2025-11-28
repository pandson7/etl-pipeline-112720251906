const { S3Client, GetObjectCommand, ListObjectsV2Command } = require('@aws-sdk/client-s3');
const { getSignedUrl } = require('@aws-sdk/s3-request-presigner');

const s3 = new S3Client({});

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
    const jobId = pathParameters.jobId;
    
    // List objects in the output folder
    const listResult = await s3.send(new ListObjectsV2Command({
      Bucket: process.env.OUTPUT_BUCKET,
      Prefix: `output/${jobId}/`
    }));
    
    if (!listResult.Contents || listResult.Contents.length === 0) {
      return {
        statusCode: 404,
        headers,
        body: JSON.stringify({ error: 'Output file not found' })
      };
    }
    
    // Find the JSON file (not the _SUCCESS file)
    const jsonFile = listResult.Contents.find(obj => 
      obj.Key.endsWith('.json') && !obj.Key.includes('_SUCCESS')
    );
    
    if (!jsonFile) {
      return {
        statusCode: 404,
        headers,
        body: JSON.stringify({ error: 'JSON output file not found' })
      };
    }
    
    // Generate signed URL
    const command = new GetObjectCommand({
      Bucket: process.env.OUTPUT_BUCKET,
      Key: jsonFile.Key
    });
    
    const downloadUrl = await getSignedUrl(s3, command, { expiresIn: 3600 });
    
    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({ downloadUrl })
    };
  } catch (error) {
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: error.message })
    };
  }
};
