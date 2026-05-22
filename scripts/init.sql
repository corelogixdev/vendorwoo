-- Create database if not exists
CREATE DATABASE IF NOT EXISTS vendorwoo_mvp;
USE vendorwoo_mvp;

-- Create indexes for faster queries
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_buyer_profiles_user_id ON buyer_profiles(userId);
CREATE INDEX idx_supplier_profiles_user_id ON supplier_profiles(userId);
CREATE INDEX idx_supplier_profiles_approval_status ON supplier_profiles(approvalStatus);
CREATE INDEX idx_rfqs_buyer_id ON rfqs(buyerId);
CREATE INDEX idx_rfqs_status ON rfqs(status);
CREATE INDEX idx_rfqs_created_at ON rfqs(createdAt);
CREATE INDEX idx_quotes_rfq_id ON quotes(rfqId);
CREATE INDEX idx_quotes_supplier_id ON quotes(supplierId);
CREATE INDEX idx_notifications_user_id ON notifications(userId);
CREATE INDEX idx_audit_logs_user_id ON audit_logs(userId);
CREATE INDEX idx_refresh_tokens_user_id ON refresh_tokens(userId);
CREATE INDEX idx_password_resets_user_id ON password_resets(userId);
