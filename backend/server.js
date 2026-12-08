const express = require('express');

const app = express();
const port = process.env.PORT || 5000;

app.get('/api/v1/health', (req, res) => {
  res.json({ success: true, message: 'SwiftParcel API is ready' });
});

app.listen(port, () => {
  console.log(`SwiftParcel API listening on port ${port}`);
});
