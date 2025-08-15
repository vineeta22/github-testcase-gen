import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import routes from './routes.js';

const app = express();
const PORT = process.env.PORT || 5050;

app.use(cors({
  origin: ['http://localhost:5173'],
  credentials: true
}));
app.use(express.json({ limit: '2mb' }));

app.use('/api', routes);

app.get('/', (req, res) => {
  res.json({ ok: true, service: 'testcase-generator-backend' });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
