-- Gen AI Tech Solution database
-- Open this file in MySQL Workbench, connect to a MySQL server,
-- then execute the complete script.

CREATE DATABASE IF NOT EXISTS `genai_tech_solution`
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE `genai_tech_solution`;

CREATE TABLE IF NOT EXISTS `alembic_version` (
    `version_num` VARCHAR(32) NOT NULL,
    PRIMARY KEY (`version_num`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT IGNORE INTO `alembic_version` (`version_num`)
VALUES ('f4b7c9a02e61');

CREATE TABLE IF NOT EXISTS `user` (
    `id` INT NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(120) NOT NULL,
    `email` VARCHAR(254) NOT NULL,
    `phone_number` VARCHAR(10) NULL,
    `password_hash` VARCHAR(255) NOT NULL,
    `role` VARCHAR(20) NOT NULL DEFAULT 'user',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    UNIQUE KEY `ix_user_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `material` (
    `id` INT NOT NULL AUTO_INCREMENT,
    `slug` VARCHAR(120) NOT NULL,
    `kind` VARCHAR(30) NOT NULL DEFAULT 'study_material',
    `title` VARCHAR(200) NOT NULL,
    `subtitle` VARCHAR(300) NOT NULL DEFAULT '',
    `description` TEXT NOT NULL,
    `price_paise` INT NULL,
    `original_price_paise` INT NULL,
    `badge` VARCHAR(60) NOT NULL DEFAULT 'PDF Notes',
    `rating` FLOAT NULL,
    `students` VARCHAR(80) NULL,
    `pdf_filename` VARCHAR(255) NULL,
    `active` BOOLEAN NOT NULL DEFAULT TRUE,
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    UNIQUE KEY `ix_material_slug` (`slug`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `cart_item` (
    `id` INT NOT NULL AUTO_INCREMENT,
    `user_id` INT NOT NULL,
    `material_id` INT NOT NULL,
    `quantity` INT NOT NULL DEFAULT 1,
    PRIMARY KEY (`id`),
    UNIQUE KEY `uq_cart_user_material` (`user_id`, `material_id`),
    CONSTRAINT `fk_cart_item_user`
        FOREIGN KEY (`user_id`) REFERENCES `user` (`id`)
        ON DELETE CASCADE,
    CONSTRAINT `fk_cart_item_material`
        FOREIGN KEY (`material_id`) REFERENCES `material` (`id`)
        ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `order` (
    `id` VARCHAR(36) NOT NULL,
    `user_id` INT NOT NULL,
    `status` VARCHAR(20) NOT NULL DEFAULT 'pending',
    `total_paise` INT NOT NULL,
    `razorpay_order_id` VARCHAR(120) NULL,
    `razorpay_payment_id` VARCHAR(120) NULL,
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    UNIQUE KEY `uq_order_razorpay_order_id` (`razorpay_order_id`),
    UNIQUE KEY `uq_order_razorpay_payment_id` (`razorpay_payment_id`),
    KEY `ix_order_user_id` (`user_id`),
    KEY `ix_order_status` (`status`),
    CONSTRAINT `fk_order_user`
        FOREIGN KEY (`user_id`) REFERENCES `user` (`id`)
        ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `order_item` (
    `id` INT NOT NULL AUTO_INCREMENT,
    `order_id` VARCHAR(36) NOT NULL,
    `material_id` INT NOT NULL,
    `title` VARCHAR(200) NOT NULL,
    `quantity` INT NOT NULL,
    `unit_price_paise` INT NOT NULL,
    PRIMARY KEY (`id`),
    KEY `ix_order_item_order_id` (`order_id`),
    KEY `ix_order_item_material_id` (`material_id`),
    CONSTRAINT `fk_order_item_order`
        FOREIGN KEY (`order_id`) REFERENCES `order` (`id`)
        ON DELETE CASCADE,
    CONSTRAINT `fk_order_item_material`
        FOREIGN KEY (`material_id`) REFERENCES `material` (`id`)
        ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `contact_message` (
    `id` INT NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(120) NOT NULL,
    `email` VARCHAR(254) NOT NULL,
    `message` TEXT NOT NULL,
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT IGNORE INTO `material`
    (`slug`, `kind`, `title`, `subtitle`, `description`,
     `price_paise`, `original_price_paise`, `badge`, `rating`, `students`, `active`)
VALUES
    ('rag-agentic-ai', 'study_material', 'RAG to Agentic AI Engineering', '141 Topics',
     '141 Topics', 49900, NULL, 'PDF Notes', 4.9, '320+ students', TRUE),
    ('python-programming', 'study_material', 'Python Programming', 'Beginner to Advanced',
     'Beginner to Advanced', 100, NULL, 'PDF Notes', 4.8, '280+ students', TRUE),
    ('machine-learning', 'study_material', 'Machine Learning', 'Concepts, Algorithms & Projects',
     'Concepts, Algorithms & Projects', 49900, NULL, 'PDF Notes', 4.8, '210+ students', TRUE),
    ('langchain-langgraph', 'study_material', 'LangChain and LangGraph', 'Build AI Agents',
     'Build AI Agents', 49900, NULL, 'PDF Notes', 4.7, '180+ students', TRUE),
    ('genai-interview-guide', 'study_material', 'GenAI and LLM Interview Guide', '100+ Q&A',
     '100+ Q&A', 49900, NULL, 'PDF Notes', 4.8, '250+ students', TRUE),
    ('full-stack-ai-engineering-roadmap', 'study_material', 'Full Stack AI Engineering Roadmap',
     'A project-led path from foundations to deployed AI systems',
     'A project-led path from foundations to deployed AI systems',
     0, NULL, 'Free Guide', NULL, NULL, TRUE);

-- The course catalog is stored as purchasable products so course orders can
-- use the same server-side pricing and Razorpay verification as PDF orders.
INSERT IGNORE INTO `material`
    (`slug`, `kind`, `title`, `subtitle`, `description`, `price_paise`,
     `original_price_paise`, `badge`, `rating`, `students`, `active`)
VALUES
    ('course-rag-agentic-ai', 'course', 'RAG to Agentic AI Engineering',
     'Online course enrollment', 'Online course enrollment', 29900,
     NULL, 'Course', NULL, NULL, TRUE),
    ('course-python-programming', 'course', 'Python Programming',
     'Online course enrollment', 'Online course enrollment', 19900,
     NULL, 'Course', NULL, NULL, TRUE),
    ('course-machine-learning', 'course', 'Machine Learning',
     'Online course enrollment', 'Online course enrollment', 24900,
     NULL, 'Course', NULL, NULL, TRUE),
    ('course-langchain-langgraph', 'course', 'LangChain and LangGraph',
     'Online course enrollment', 'Online course enrollment', 19900,
     NULL, 'Course', NULL, NULL, TRUE);

-- Link the included Python handbook PDF when it is present in the configured
-- private upload folder (backend/instance/private_uploads).
UPDATE `material`
SET `pdf_filename` = 'python-programming.pdf'
WHERE `slug` = 'python-programming'
  AND (`pdf_filename` IS NULL OR `pdf_filename` = '');

UPDATE `material`
SET `price_paise` = 100, `original_price_paise` = NULL
WHERE `slug` = 'python-programming'
  AND `kind` = 'study_material';
