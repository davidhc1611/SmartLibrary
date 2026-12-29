ALTER TABLE users
    ADD COLUMN pending_email VARCHAR(255) NULL,
    ADD COLUMN two_factor_enabled BIT NOT NULL DEFAULT b'0',
    ADD COLUMN notify_approvals BIT NOT NULL DEFAULT b'1',
    ADD COLUMN notify_due_soon BIT NOT NULL DEFAULT b'1',
    ADD COLUMN notify_fines BIT NOT NULL DEFAULT b'1';

ALTER TABLE otp_codes
    ADD COLUMN purpose VARCHAR(40) NOT NULL DEFAULT 'REGISTRATION';
