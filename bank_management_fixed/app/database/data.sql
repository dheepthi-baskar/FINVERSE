USE finverse_bank;

-- Insert Users (password is 'password' for all, BCrypt: $2a$10$w36RF3JiJXACgbKPcAWgAu/V6HrRpXhjLk9B14M1ZUX0kRFZimxru)
INSERT INTO users (id, username, password, email, full_name, phone, role, status) VALUES
(1, 'admin', '$2a$10$w36RF3JiJXACgbKPcAWgAu/V6HrRpXhjLk9B14M1ZUX0kRFZimxru', 'admin@finverse.com', 'System Admin', '1234567890', 'ROLE_ADMIN', 'ACTIVE'),
(2, 'john_doe', '$2a$10$w36RF3JiJXACgbKPcAWgAu/V6HrRpXhjLk9B14M1ZUX0kRFZimxru', 'john@gmail.com', 'John Doe', '9876543210', 'ROLE_CUSTOMER', 'ACTIVE'),
(3, 'jane_smith', '$2a$10$w36RF3JiJXACgbKPcAWgAu/V6HrRpXhjLk9B14M1ZUX0kRFZimxru', 'jane@gmail.com', 'Jane Smith', '5556667777', 'ROLE_CUSTOMER', 'ACTIVE'),
(4, 'bob_johnson', '$2a$10$w36RF3JiJXACgbKPcAWgAu/V6HrRpXhjLk9B14M1ZUX0kRFZimxru', 'bob@gmail.com', 'Bob Johnson', '4443332222', 'ROLE_CUSTOMER', 'INACTIVE');

-- Insert Admin details
INSERT INTO admins (id, user_id, department, admin_level) VALUES
(1, 1, 'Executive Board', 3);

-- Insert Accounts
INSERT INTO accounts (id, user_id, account_number, account_type, balance, status) VALUES
(1, 2, 'FV-10029381', 'SAVINGS', 5000.00, 'ACTIVE'),
(2, 2, 'FV-10029382', 'CHECKING', 1250.50, 'ACTIVE'),
(3, 3, 'FV-20098311', 'SAVINGS', 12500.00, 'ACTIVE'),
(4, 4, 'FV-30048122', 'CHECKING', 0.00, 'INACTIVE');

-- Insert Beneficiaries
INSERT INTO beneficiaries (id, user_id, name, account_number, bank_name) VALUES
(1, 2, 'Jane Smith', 'FV-20098311', 'FinVerse Bank'),
(2, 2, 'External Bob', '9988776655', 'Chase Bank'),
(3, 3, 'John Doe', 'FV-10029381', 'FinVerse Bank');

-- Insert Transactions
INSERT INTO transactions (id, source_account_id, target_account_id, transaction_type, amount, description) VALUES
(1, NULL, 1, 'DEPOSIT', 5000.00, 'Initial deposit'),
(2, NULL, 2, 'DEPOSIT', 1500.00, 'Cash deposit'),
(3, 2, NULL, 'WITHDRAWAL', 249.50, 'ATM withdrawal'),
(4, 1, 3, 'TRANSFER', 500.00, 'Rent payment'),
(5, NULL, 3, 'DEPOSIT', 12000.00, 'Salary credit');
