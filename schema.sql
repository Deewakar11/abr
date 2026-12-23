-- ST. A.B.R. PUBLIC SCHOOL, Renukoot, Sonbhadra (U.P.)
-- Official Domain: stabrpublicschool.in
-- MySQL 8.0+ / MariaDB 10.6+ Production Schema

CREATE DATABASE IF NOT EXISTS stabr_school_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE stabr_school_db;

CREATE TABLE IF NOT EXISTS admin_users (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(120) NOT NULL,
  email VARCHAR(160) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('super_admin', 'content_editor', 'admission_officer', 'compliance_officer') NOT NULL DEFAULT 'content_editor',
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  last_login_at DATETIME NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS site_settings (
  setting_key VARCHAR(80) PRIMARY KEY,
  setting_value TEXT NOT NULL,
  is_placeholder TINYINT(1) NOT NULL DEFAULT 0,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS navigation_menus (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  parent_id INT UNSIGNED NULL,
  label VARCHAR(80) NOT NULL,
  slug VARCHAR(160) NOT NULL,
  sort_order INT NOT NULL DEFAULT 1,
  is_visible TINYINT(1) NOT NULL DEFAULT 1,
  CONSTRAINT fk_menu_parent FOREIGN KEY (parent_id) REFERENCES navigation_menus(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS custom_pages (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  slug VARCHAR(160) NOT NULL UNIQUE,
  title VARCHAR(180) NOT NULL,
  section_category ENUM('about', 'academics', 'cocurricular', 'admission', 'general') NOT NULL DEFAULT 'general',
  subtitle VARCHAR(255) NULL,
  body_text MEDIUMTEXT NOT NULL,
  highlights_text TEXT NULL,
  is_published TINYINT(1) NOT NULL DEFAULT 1,
  is_placeholder TINYINT(1) NOT NULL DEFAULT 0,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS teachers (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(120) NOT NULL,
  designation VARCHAR(120) NOT NULL,
  category ENUM('Principal', 'PGT', 'TGT', 'PRT', 'PET', 'Special Educator', 'Counsellor', 'Admin Staff') NOT NULL,
  qualification VARCHAR(140) NULL,
  subjects VARCHAR(180) NULL,
  experience VARCHAR(60) NULL,
  photo_path VARCHAR(255) NULL,
  is_placeholder TINYINT(1) NOT NULL DEFAULT 0,
  is_visible TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS academic_wings (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(120) NOT NULL,
  grade_range VARCHAR(80) NOT NULL,
  description TEXT NOT NULL,
  subjects_list TEXT NOT NULL,
  pedagogy_note VARCHAR(255) NULL,
  curriculum_pdf_path VARCHAR(255) NULL,
  sort_order INT NOT NULL DEFAULT 1,
  is_placeholder TINYINT(1) NOT NULL DEFAULT 0
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS cocurricular_activities (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(140) NOT NULL,
  category ENUM('Sports & Athletics', 'Clubs & Societies', 'Performing & Visual Arts', 'Competitions & Houses') NOT NULL,
  schedule_text VARCHAR(120) NULL,
  description TEXT NOT NULL,
  coordinator VARCHAR(120) NULL,
  is_placeholder TINYINT(1) NOT NULL DEFAULT 0
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS news_events (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(180) NOT NULL,
  item_type ENUM('News', 'Event', 'Circular') NOT NULL DEFAULT 'News',
  event_date DATE NOT NULL,
  summary VARCHAR(400) NULL,
  content MEDIUMTEXT NULL,
  attachment_pdf_path VARCHAR(255) NULL,
  is_published TINYINT(1) NOT NULL DEFAULT 1,
  is_placeholder TINYINT(1) NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS gallery_items (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(160) NOT NULL,
  media_type ENUM('photo', 'video') NOT NULL DEFAULT 'photo',
  category ENUM('Campus', 'Classrooms & Labs', 'Events & Celebrations', 'Sports', 'Achievements') NOT NULL DEFAULT 'Campus',
  media_url VARCHAR(300) NOT NULL,
  caption VARCHAR(300) NULL,
  captured_date DATE NOT NULL,
  is_placeholder TINYINT(1) NOT NULL DEFAULT 0
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS toppers_achievements (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  student_name VARCHAR(140) NOT NULL,
  exam_class ENUM('Class X', 'Class XII', 'Co-Curricular Award', 'Institutional Honour') NOT NULL,
  academic_year VARCHAR(30) NOT NULL,
  score_or_rank VARCHAR(80) NOT NULL,
  stream_or_subject VARCHAR(160) NULL,
  photo_path VARCHAR(255) NULL,
  is_placeholder TINYINT(1) NOT NULL DEFAULT 0
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS admission_enquiries (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  reference_code VARCHAR(32) NOT NULL UNIQUE,
  student_name VARCHAR(120) NOT NULL,
  parent_name VARCHAR(120) NOT NULL,
  applying_for_class VARCHAR(60) NOT NULL,
  academic_session VARCHAR(40) NOT NULL,
  phone VARCHAR(24) NOT NULL,
  email VARCHAR(160) NULL,
  previous_school VARCHAR(180) NULL,
  message TEXT NULL,
  status ENUM('New', 'Contacted', 'Scheduled', 'Admitted', 'Archived') NOT NULL DEFAULT 'New',
  internal_notes TEXT NULL,
  submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS contact_messages (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  reference_code VARCHAR(32) NOT NULL UNIQUE,
  sender_name VARCHAR(120) NOT NULL,
  phone VARCHAR(24) NULL,
  email VARCHAR(160) NULL,
  subject VARCHAR(180) NOT NULL,
  message TEXT NOT NULL,
  status ENUM('Unread', 'Replied', 'Archived') NOT NULL DEFAULT 'Unread',
  submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS cbse_disclosure_fields (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  section_code ENUM('A_GENERAL', 'D_STAFF', 'E_INFRASTRUCTURE') NOT NULL,
  sl_no INT NOT NULL,
  information VARCHAR(255) NOT NULL,
  details VARCHAR(500) NOT NULL,
  is_placeholder TINYINT(1) NOT NULL DEFAULT 1
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS cbse_documents (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  section_code ENUM('B_DOCUMENTS', 'C_ACADEMICS') NOT NULL,
  sl_no INT NOT NULL,
  document_code VARCHAR(64) NOT NULL UNIQUE,
  title VARCHAR(300) NOT NULL,
  pdf_path VARCHAR(255) NULL,
  original_filename VARCHAR(180) NULL,
  file_size_bytes INT UNSIGNED NOT NULL DEFAULT 0,
  uploaded_at DATETIME NULL,
  verified_status ENUM('Pending Upload', 'Uploaded & Verified') NOT NULL DEFAULT 'Pending Upload'
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS cbse_board_results (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  exam_class ENUM('Class X', 'Class XII') NOT NULL,
  sl_no INT NOT NULL,
  exam_year VARCHAR(30) NOT NULL,
  registered_students VARCHAR(40) NOT NULL,
  passed_students VARCHAR(40) NOT NULL,
  pass_percentage VARCHAR(40) NOT NULL,
  remarks VARCHAR(180) NULL,
  is_placeholder TINYINT(1) NOT NULL DEFAULT 1
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS committee_members (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  committee_type ENUM('SMC', 'PTA') NOT NULL,
  member_name VARCHAR(120) NOT NULL,
  designation VARCHAR(120) NOT NULL,
  representation VARCHAR(140) NOT NULL,
  notes VARCHAR(200) NULL,
  is_placeholder TINYINT(1) NOT NULL DEFAULT 1
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS infrastructure_facilities (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(120) NOT NULL,
  icon_key VARCHAR(40) NOT NULL,
  description TEXT NOT NULL,
  capacity_specs VARCHAR(180) NULL,
  image_path VARCHAR(255) NULL,
  sort_order INT NOT NULL DEFAULT 1,
  is_placeholder TINYINT(1) NOT NULL DEFAULT 1
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS audit_logs (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  actor_email VARCHAR(160) NOT NULL,
  actor_role VARCHAR(40) NOT NULL,
  action_name VARCHAR(120) NOT NULL,
  target_label VARCHAR(180) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- Seed Baseline Settings (Non-fabricated editable placeholders)
INSERT IGNORE INTO site_settings (setting_key, setting_value, is_placeholder) VALUES
('school_name', 'ST. A.B.R. PUBLIC SCHOOL', 0),
('domain', 'stabrpublicschool.in', 0),
('location_line', 'Renukoot, Sonbhadra, Uttar Pradesh', 0),
('affiliation_no', '[Placeholder — Enter Verified Affiliation No.]', 1),
('school_code', '[Placeholder — Enter Verified School Code]', 1),
('email_primary', 'info@stabrpublicschool.in', 0),
('phone_primary', '[Placeholder: +91-XXXXXXXXXX]', 1),
('current_session', '2026 – 27', 0);
