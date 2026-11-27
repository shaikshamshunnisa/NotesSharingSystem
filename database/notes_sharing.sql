CREATE DATABASE IF NOT EXISTS notes_sharing_db;
USE notes_sharing_db;

CREATE TABLE IF NOT EXISTS notes (
    id INT PRIMARY KEY AUTO_INCREMENT,
    title VARCHAR(120) NOT NULL,
    subject VARCHAR(80) NOT NULL,
    category VARCHAR(60) NOT NULL,
    description VARCHAR(500),
    original_name VARCHAR(255) NOT NULL,
    stored_name VARCHAR(255) NOT NULL,
    uploaded_by VARCHAR(80) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Optional sample records are not inserted because each note record
-- must correspond to a real file in the uploads folder.
