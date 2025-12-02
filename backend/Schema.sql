-- Create users table
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(10) DEFAULT 'user',
    status VARCHAR(20) DEFAULT 'active', -- active, inactive
    avatar VARCHAR(255),
    department VARCHAR(100),
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    CONSTRAINT chk_role CHECK (
        role IN (
            'user',
            'admin',
            'agent',
            'support'
        )
    ),
    CONSTRAINT chk_status CHECK (
        status IN ('active', 'inactive')
    )
);

-- Create tickets table
CREATE TABLE tickets (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users (id) ON DELETE SET NULL,
    created_by VARCHAR(100) NOT NULL, -- Email of the creator
    assigned_to INTEGER REFERENCES users (id) ON DELETE SET NULL,
    subject VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    status VARCHAR(20) DEFAULT 'open',
    priority VARCHAR(10) DEFAULT 'Medium',
    department_id INTEGER,
    needs_escalation BOOLEAN DEFAULT FALSE,
    attachment_url VARCHAR(255),
    file_url VARCHAR(255),
    due_date TIMESTAMP,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    CONSTRAINT chk_status CHECK (
        status IN (
            'open',
            'in_progress',
            'closed',
            'pending'
        )
    ),
    CONSTRAINT chk_priority CHECK (
        priority IN (
            'Low',
            'Medium',
            'High',
            'low',
            'medium',
            'high'
        )
    )
);

-- Automatically update updated_at timestamp on row update
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER trigger_update_ticket
BEFORE UPDATE ON tickets
FOR EACH ROW
EXECUTE PROCEDURE update_updated_at_column();

-- Create comments table
-- Note: Use 'comment' field (not 'message') for new code
CREATE TABLE comments (
    id SERIAL PRIMARY KEY,
    ticket_id INTEGER NOT NULL REFERENCES tickets (id) ON DELETE CASCADE,
    user_id INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    comment TEXT NOT NULL, -- Primary field for comment content
    message TEXT, -- Deprecated: kept for backward compatibility, use 'comment' instead
    parent_id INTEGER REFERENCES comments (id) ON DELETE CASCADE,
    attachment VARCHAR(255),
    created_at TIMESTAMP DEFAULT NOW(),
    edited_at TIMESTAMP
);

-- Create attachments table
CREATE TABLE attachments (
    id SERIAL PRIMARY KEY,
    ticket_id INTEGER NOT NULL REFERENCES tickets (id) ON DELETE CASCADE,
    file_name VARCHAR(255) NOT NULL,
    file_url VARCHAR(255) NOT NULL,
    file_size INTEGER,
    file_type VARCHAR(100),
    uploaded_by INTEGER REFERENCES users (id) ON DELETE SET NULL,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Create refresh_tokens table
CREATE TABLE refresh_tokens (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    token VARCHAR(255) NOT NULL UNIQUE,
    expires_at TIMESTAMP NOT NULL,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Optional: Password resets
CREATE TABLE password_resets (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    token VARCHAR(255) NOT NULL,
    expires_at TIMESTAMP NOT NULL,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Create notifications table
CREATE TABLE notifications (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    ticket_id INTEGER REFERENCES tickets (id) ON DELETE CASCADE,
    type VARCHAR(50) DEFAULT 'info', -- info, assignment, comment, status_change, escalation
    message TEXT NOT NULL,
    read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT NOW(),
    read_at TIMESTAMP
);

-- Indexes for performance
CREATE INDEX idx_ticket_user ON tickets (user_id);

CREATE INDEX idx_ticket_created_by ON tickets (created_by);

CREATE INDEX idx_ticket_assigned ON tickets (assigned_to);

CREATE INDEX idx_ticket_status ON tickets (status);

CREATE INDEX idx_ticket_priority ON tickets (priority);

CREATE INDEX idx_ticket_department ON tickets (department_id);

CREATE INDEX idx_ticket_created_at ON tickets (created_at);

CREATE INDEX idx_comment_ticket ON comments (ticket_id);

CREATE INDEX idx_comment_user ON comments (user_id);

CREATE INDEX idx_comment_parent ON comments (parent_id);

CREATE INDEX idx_attachment_ticket ON attachments (ticket_id);

CREATE INDEX idx_refresh_token_user ON refresh_tokens (user_id);

CREATE INDEX idx_refresh_token_token ON refresh_tokens (token);

CREATE INDEX idx_password_reset_user ON password_resets (user_id);

CREATE INDEX idx_password_reset_token ON password_resets (token);

CREATE INDEX idx_users_email ON users (email);

CREATE INDEX idx_users_role ON users (role);

CREATE INDEX idx_users_department ON users (department);

CREATE INDEX idx_users_status ON users (status);

CREATE INDEX idx_notification_user ON notifications (user_id);

CREATE INDEX idx_notification_read ON notifications (read);

CREATE INDEX idx_notification_ticket ON notifications (ticket_id);

CREATE INDEX idx_notification_created ON notifications (created_at);

-- Trigger to update updated_at for users table
CREATE TRIGGER trigger_update_user
BEFORE UPDATE ON users
FOR EACH ROW
EXECUTE PROCEDURE update_updated_at_column();

-- Function to create notification
CREATE OR REPLACE FUNCTION create_notification(
    p_user_id INTEGER,
    p_ticket_id INTEGER,
    p_type VARCHAR,
    p_message TEXT
)
RETURNS INTEGER AS $$
DECLARE
    notification_id INTEGER;
BEGIN
    INSERT INTO notifications (user_id, ticket_id, type, message)
    VALUES (p_user_id, p_ticket_id, p_type, p_message)
    RETURNING id INTO notification_id;
    
    RETURN notification_id;
END;
$$ LANGUAGE plpgsql;