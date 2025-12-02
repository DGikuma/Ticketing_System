-- Migration: Add Notifications Table
-- Run this to add notifications functionality to existing database
-- Usage: psql -U postgres -d ticketing_system -f migration_add_notifications.sql

-- Create notifications table
CREATE TABLE IF NOT EXISTS notifications (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    ticket_id INTEGER REFERENCES tickets (id) ON DELETE CASCADE,
    type VARCHAR(50) DEFAULT 'info', -- info, assignment, comment, status_change, escalation
    message TEXT NOT NULL,
    read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT NOW(),
    read_at TIMESTAMP
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_notification_user ON notifications (user_id);

CREATE INDEX IF NOT EXISTS idx_notification_read ON notifications (read);

CREATE INDEX IF NOT EXISTS idx_notification_ticket ON notifications (ticket_id);

CREATE INDEX IF NOT EXISTS idx_notification_created ON notifications (created_at);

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

-- Verify table was created
SELECT 'Notifications table created successfully' AS status;