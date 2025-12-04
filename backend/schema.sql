CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- USERS TABLE
CREATE TABLE users (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);


-- INTERVIEWS TABLE (email driven)
CREATE TABLE interviews (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  company_name VARCHAR(150) NOT NULL,
  role_title VARCHAR(150) DEFAULT 'Unknown Role',
  interview_type VARCHAR(20) DEFAULT 'real',          
  job_type VARCHAR(20) DEFAULT 'fulltime',           
  current_status VARCHAR(30) NOT NULL DEFAULT 'applied',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),

  -- Ensure one active interview per company per user
  CONSTRAINT unique_user_company UNIQUE (user_id, company_name)
);


-- INTERVIEW ROUNDS TABLE
CREATE TABLE interview_rounds (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  interview_id uuid NOT NULL REFERENCES interviews(id) ON DELETE CASCADE,
  round_number INT NOT NULL CHECK (round_number > 0),
  round_type VARCHAR(50),
  verdict VARCHAR(20) NOT NULL CHECK (verdict IN ('pass', 'fail', 'pending')),
  feedback TEXT,
  conducted_at TIMESTAMPTZ DEFAULT NOW()
);


CREATE TABLE email_events (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id uuid REFERENCES users(id) ON DELETE CASCADE,
  email_from TEXT,
  email_to TEXT NOT NULL,
  subject TEXT NOT NULL,
  body TEXT NOT NULL,
  processed BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);


-- INDEXES FOR PERFORMANCE
CREATE INDEX idx_interviews_user ON interviews(user_id);
CREATE INDEX idx_interview_company ON interviews(company_name);
CREATE INDEX idx_rounds_interview ON interview_rounds(interview_id);
CREATE INDEX idx_email_user ON email_events(user_id);
