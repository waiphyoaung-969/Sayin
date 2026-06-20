-- Enable real-time
ALTER PUBLICATION supabase_realtime ADD TABLE users, transactions, transaction_shares, rent_prepayments;

-- Users table
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('admin', 'user')) DEFAULT 'user',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Transactions table
CREATE TABLE transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  payer_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  amount NUMERIC(10, 2) NOT NULL DEFAULT 0,
  description TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Transaction shares (individual debtor amounts)
CREATE TABLE transaction_shares (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  transaction_id UUID NOT NULL REFERENCES transactions(id) ON DELETE CASCADE,
  debtor_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  amount NUMERIC(10, 2) NOT NULL CHECK (amount > 0)
);

-- Rent prepayments
CREATE TABLE rent_prepayments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  payer_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  months INT NOT NULL CHECK (months > 0),
  start_month DATE NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Indexes
CREATE INDEX idx_transactions_payer ON transactions(payer_id);
CREATE INDEX idx_transaction_shares_txn ON transaction_shares(transaction_id);
CREATE INDEX idx_transaction_shares_debtor ON transaction_shares(debtor_id);
CREATE INDEX idx_rent_prepayments_payer ON rent_prepayments(payer_id);

-- Seed users
INSERT INTO users (id, name, role) VALUES
  ('u1', 'Wai Phyo Aung', 'admin'),
  ('u2', 'Nyi Lynn Htwe', 'user'),
  ('u3', 'Arkar Min Thant Kyaw', 'user'),
  ('u4', 'Htet Oo Wai Yan', 'user');
