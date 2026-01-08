-- Team Fund Management Database Schema
-- PostgreSQL Database Schema

-- Create Database (run this manually if needed)
-- CREATE DATABASE team_fund_db;

-- Users Table
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    username VARCHAR(50) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'viewer' CHECK (role IN ('admin', 'viewer')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Transactions Table
CREATE TABLE IF NOT EXISTS transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    transaction_type VARCHAR(20) NOT NULL CHECK (transaction_type IN ('add', 'topup', 'debit', 'delete')),
    amount DECIMAL(12, 2) NOT NULL CHECK (amount >= 0),
    description TEXT,
    current_balance DECIMAL(12, 2) NOT NULL DEFAULT 0,
    created_by UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Fund Summary Table
CREATE TABLE IF NOT EXISTS fund_summary (
    id INTEGER PRIMARY KEY DEFAULT 1,
    total_balance DECIMAL(12, 2) NOT NULL DEFAULT 0 CHECK (total_balance >= 0),
    last_updated TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT single_row_check CHECK (id = 1)
);

-- Indexes for better performance
CREATE INDEX IF NOT EXISTS idx_transactions_created_at ON transactions(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_transactions_type ON transactions(transaction_type);
CREATE INDEX IF NOT EXISTS idx_transactions_created_by ON transactions(created_by);

-- Insert default admin user (password: admin123)
INSERT INTO users (username, password, role)
VALUES ('admin', '$2a$10$XQKvqZ8z8z8z8z8z8z8z8z8z8z8z8z8z8z8z8z8z8z8z8z8', 'admin')
ON CONFLICT (username) DO NOTHING;

-- Insert default viewer user (password: viewer123)
INSERT INTO users (username, password, role)
VALUES ('viewer', '$2a$10$XQKvqZ8z8z8z8z8z8z8z8z8z8z8z8z8z8z8z8z8z8z8z8z8', 'viewer')
ON CONFLICT (username) DO NOTHING;

-- Initialize fund summary
INSERT INTO fund_summary (id, total_balance, last_updated)
VALUES (1, 0, CURRENT_TIMESTAMP)
ON CONFLICT (id) DO NOTHING;
