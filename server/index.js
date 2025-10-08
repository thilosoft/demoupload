const express = require('express');
const cors = require('cors');
const app = express();
const PORT = 5000;
app.use(cors());
app.use(express.json());
// AWS SDK v3 imports
const { S3Client, ListObjectsV2Command, PutObjectCommand } = require('@aws-sdk/client-s3');
const { getSignedUrl } = require('@aws-sdk/s3-request-presigner');

app.get('/api/message', (req, res) => {
  res.json({ message: 'Hello from Node.js server!' });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

const s3 = new S3Client({
  region: 'us-east-1',
  credentials: {
    accessKeyId: 'AKIARBRIVQ5VAS34WNOS',
    secretAccessKey: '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'
  }
});

app.post('/api/get-presigned-url', async (req, res) => {
  const { filename, filetype } = req.body;
  const command = new PutObjectCommand({
    Bucket: 'demodocupload',
    Key: `uploads/${filename}`,
    ContentType: filetype
  });
  const url = await getSignedUrl(s3, command, { expiresIn: 60 });
  res.json({ url });
});


// List batches and files from S3
app.get('/api/list-batches', async (req, res) => {
  try {
    const params = {
      Bucket: 'demodocupload',
      Prefix: 'uploads/batch_',
    };
   const command = new ListObjectsV2Command(params);
const data = await s3.send(command);
    // Group files by batchId
    const batches = {};
    for (const obj of data.Contents) {
      // Key: uploads/batch_1234567890/filename.pdf
      const match = obj.Key.match(/uploads\/(batch_[^\/]+)\/(.+)/);
      if (match) {
        const batchId = match[1];
        const fileName = match[2];
        if (!batches[batchId]) batches[batchId] = [];
        batches[batchId].push({
          name: fileName,
          size: obj.Size,
          status: 'Uploaded', // S3 only has uploaded files
        });
      }
    }
    // Format for frontend
    const batchList = Object.entries(batches).map(([batchId, files]) => ({ batchId, files }));
    res.json(batchList);
  } catch (err) {
    console.error('Error listing batches:', err);
    res.status(500).json({ error: 'Failed to list batches' });
  }
});
