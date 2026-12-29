CREATE TABLE users (
    id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    full_name VARCHAR(255) NOT NULL,
    role VARCHAR(255) NOT NULL,
    verified BIT NOT NULL DEFAULT b'0'
);

CREATE TABLE otp_codes (
    id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(255) NOT NULL,
    code VARCHAR(255) NOT NULL,
    verified BIT NOT NULL DEFAULT b'0',
    expires_at DATETIME(6) NOT NULL
);

CREATE TABLE loans (
    id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT,
    book_id VARCHAR(255),
    loan_date VARCHAR(255),
    return_date VARCHAR(255),
    due_date VARCHAR(255),
    approval_date VARCHAR(255),
    notes VARCHAR(255),
    status VARCHAR(255)
);
