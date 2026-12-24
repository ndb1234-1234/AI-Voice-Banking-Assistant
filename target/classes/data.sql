-- ===========================================
-- AI Banking Assistant - Seed Data
-- ===========================================

-- Admin User (password: Admin@1234)
INSERT INTO users (id, full_name, email, phone, password_hash, role, status) VALUES
(1, 'System Admin', 'admin@aibank.com', '+91-9999999999',
 '$2a$12$EdPx9Tism1GsxZbOKqb84uDcrAtIgx5S1GHtp3Mz95/vBhDS67CeG', 'ADMIN', 'ACTIVE')
ON DUPLICATE KEY UPDATE password_hash = '$2a$12$EdPx9Tism1GsxZbOKqb84uDcrAtIgx5S1GHtp3Mz95/vBhDS67CeG', status = 'ACTIVE';

-- Customer User (password: Customer@1234)
INSERT INTO users (id, full_name, email, phone, password_hash, role, status) VALUES
(2, 'Dhanababu K', 'dhanababu@aibank.com', '+91-9876543210',
 '$2a$12$MN9kaTbahphP3Cno60EjV.4TUC8Z.xBxwdz9ZhVeVu6Bg/hPmMtUO', 'CUSTOMER', 'ACTIVE')
ON DUPLICATE KEY UPDATE password_hash = '$2a$12$MN9kaTbahphP3Cno60EjV.4TUC8Z.xBxwdz9ZhVeVu6Bg/hPmMtUO', status = 'ACTIVE';

-- Seed Accounts for Dhanababu K
INSERT IGNORE INTO accounts (id, user_id, account_number, account_type, balance, currency, account_status, created_at) VALUES
(1, 2, 'ACC100000000001', 'SAVINGS', 28450.00, 'INR', 'ACTIVE', NOW() - INTERVAL 30 DAY),
(2, 2, 'ACC100000000002', 'CURRENT', 65200.00, 'INR', 'ACTIVE', NOW() - INTERVAL 15 DAY);

-- Seed Accounts for Admin
INSERT IGNORE INTO accounts (id, user_id, account_number, account_type, balance, currency, account_status, created_at) VALUES
(3, 1, 'ACC100000000003', 'SAVINGS', 150000.00, 'INR', 'ACTIVE', NOW() - INTERVAL 60 DAY);

-- Seed Realistic Transactions for Dhanababu K
INSERT IGNORE INTO transactions (id, sender_account_id, receiver_account_id, transaction_type, amount, description, reference_number, status, created_at) VALUES
(1, NULL, 1, 'DEPOSIT', 25000.00, 'Monthly Salary TechCorp India', 'TXN98234101', 'COMPLETED', NOW() - INTERVAL 1 DAY),
(2, 1, NULL, 'WITHDRAWAL', 2000.00, 'ATM Cash Withdrawal HDFC ATM', 'TXN98234102', 'COMPLETED', NOW() - INTERVAL 1 DAY),
(3, 1, 3, 'TRANSFER', 4500.00, 'Fiber Broadband & Utility Payment', 'TXN98234103', 'COMPLETED', NOW() - INTERVAL 2 DAY),
(4, NULL, 1, 'DEPOSIT', 7500.00, 'Freelance Consulting Payment', 'TXN98234104', 'COMPLETED', NOW() - INTERVAL 3 DAY),
(5, 1, 3, 'TRANSFER', 1250.00, 'Supermarket Groceries UPI', 'TXN98234105', 'COMPLETED', NOW() - INTERVAL 4 DAY),
(6, 1, NULL, 'WITHDRAWAL', 699.00, 'Digital Entertainment Subscription', 'TXN98234106', 'COMPLETED', NOW() - INTERVAL 5 DAY);
