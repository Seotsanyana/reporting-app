-- Initial schema for LUCT Reporting App
-- Run with Server/run_migrations.js

SET FOREIGN_KEY_CHECKS = 0;

CREATE TABLE IF NOT EXISTS users (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  user_type ENUM('student','lecturer','program_leader','principal_lecturer','admin') NOT NULL DEFAULT 'student',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS courses (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name VARCHAR(255) NOT NULL,
  code VARCHAR(100) NOT NULL,
  credits INT DEFAULT 0,
  stream VARCHAR(255) DEFAULT NULL,
  assigned_lecturer_id INT UNSIGNED DEFAULT NULL,
  created_by INT UNSIGNED DEFAULT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  INDEX (assigned_lecturer_id),
  CONSTRAINT fk_courses_lecturer FOREIGN KEY (assigned_lecturer_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS lecture_reports (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  faculty_name VARCHAR(255) DEFAULT NULL,
  class_name VARCHAR(255) DEFAULT NULL,
  week_of_reporting VARCHAR(100) DEFAULT NULL,
  date_of_lecture DATE DEFAULT NULL,
  course_name VARCHAR(255) DEFAULT NULL,
  course_code VARCHAR(100) DEFAULT NULL,
  lecturer_name VARCHAR(255) DEFAULT NULL,
  actual_students_present INT DEFAULT NULL,
  total_registered_students INT DEFAULT NULL,
  venue VARCHAR(255) DEFAULT NULL,
  scheduled_time VARCHAR(100) DEFAULT NULL,
  topic_taught TEXT,
  learning_outcomes TEXT,
  recommendations TEXT,
  lecturer_id INT UNSIGNED DEFAULT NULL,
  prl_feedback TEXT,
  status VARCHAR(50) DEFAULT 'pending',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  INDEX (lecturer_id),
  CONSTRAINT fk_reports_lecturer FOREIGN KEY (lecturer_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS ratings (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  course_id INT UNSIGNED NOT NULL,
  lecturer_id INT UNSIGNED NOT NULL,
  student_id INT UNSIGNED NOT NULL,
  rating TINYINT UNSIGNED NOT NULL,
  overall_rating TINYINT UNSIGNED,
  teaching_quality TINYINT UNSIGNED,
  course_material TINYINT UNSIGNED,
  feedback TEXT,
  comments TEXT,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  CONSTRAINT fk_ratings_course FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE,
  CONSTRAINT fk_ratings_lecturer FOREIGN KEY (lecturer_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_ratings_student FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Basic CRUD table for demonstration
CREATE TABLE IF NOT EXISTS items (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  price DECIMAL(10,2) DEFAULT 0.00,
  created_by INT UNSIGNED DEFAULT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  INDEX (created_by),
  CONSTRAINT fk_items_user FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

SET FOREIGN_KEY_CHECKS = 1;
