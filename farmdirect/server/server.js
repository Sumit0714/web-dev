require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const routes = require('./routes');
const { notFound, errorHandler } = require('./middleware/error');

const app = express();
app.use(cors());
app.use(express.json());
app.get('/', (req, res) => res.send('FarmDirect API running'));
app.use('/api', routes);
app.use(notFound);
app.use(errorHandler);

connectDB().then(() =>
  app.listen(process.env.PORT || 5000, () => console.log('Server on port ' + (process.env.PORT || 5000)))
).catch(err => { console.error(err.message); process.exit(1); });
