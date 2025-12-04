CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TABLE users (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE interviews (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id uuid REFERENCES users(id) ON DELETE CASCADE,
  company_name VARCHAR(150) NOT NULL,
  role_title VARCHAR(150) NOT NULL,
  interview_type VARCHAR(20) NOT NULL,  
  job_type VARCHAR(20) NOT NULL,        
  current_status VARCHAR(20) NOT NULL DEFAULT 'applied',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE interview_rounds (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  interview_id uuid REFERENCES interviews(id) ON DELETE CASCADE,
  round_number INT NOT NULL,
  round_type VARCHAR(50),
  verdict VARCHAR(20) NOT NULL,      
  feedback TEXT,
  conducted_at TIMESTAMPTZ DEFAULT NOW()
);
