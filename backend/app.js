import express from 'express';
import cors from 'cors';
import authRouter from './routes/auth.js';
import usersRouter from './routes/users.js';
import transactionsRouter from './routes/transactions.js';
import debtsRouter from './routes/debts.js';
import rentRouter from './routes/rent.js';

const app = express();

app.use(cors());
app.use(express.json());

app.get('/', (_req, res) => {
  res.json({ name: 'Smart Home Ledger API', status: 'running' });
});

app.use('/api/auth', authRouter);
app.use('/api/users', usersRouter);
app.use('/api/transactions', transactionsRouter);
app.use('/api/debts', debtsRouter);
app.use('/api/rent', rentRouter);

export default app;
