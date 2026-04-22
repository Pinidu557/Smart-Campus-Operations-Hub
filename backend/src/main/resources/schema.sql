create table if not exists app_user (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  email varchar(255) not null,
  password varchar(255),
  full_name varchar(255),
  role varchar(50),
  provider varchar(50),
  provider_id varchar(255),
  image_url varchar(500),
  constraint uk_app_user_email unique (email)
);

create table if not exists resources (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  name varchar(255),
  type varchar(255),
  capacity INT,
  location varchar(255),
  availability_window varchar(255),
  status varchar(50)
);

create table if not exists booking (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  resource_id bigint not null,
  requested_by_id bigint not null,
  start_time timestamp,
  end_time timestamp,
  purpose varchar(255),
  expected_attendees INT,
  status varchar(50),
  decision_reason varchar(255),
  constraint fk_booking_resource foreign key (resource_id) references resources(id),
  constraint fk_booking_requested_by foreign key (requested_by_id) references app_user(id)
);

create table if not exists ticket (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  resource_id bigint not null,
  created_by_id bigint not null,
  assigned_to_id bigint,
  title varchar(255),
  category varchar(255),
  description varchar(1200),
  priority varchar(50),
  preferred_contact varchar(255),
  status varchar(50),
  created_at timestamp,
  resolution_notes varchar(255),
  image_attachment1 text,
  image_attachment2 text,
  image_attachment3 text,
  constraint fk_ticket_resource foreign key (resource_id) references resources(id),
  constraint fk_ticket_created_by foreign key (created_by_id) references app_user(id),
  constraint fk_ticket_assigned_to foreign key (assigned_to_id) references app_user(id)
);

create table if not exists notification (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  recipient_id bigint not null,
  message varchar(255),
  `read` boolean,
  created_at timestamp,
  constraint fk_notification_recipient foreign key (recipient_id) references app_user(id)
);

create table if not exists ticket_comment (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  ticket_id bigint not null,
  author_id bigint not null,
  content varchar(800),
  created_at timestamp,
  constraint fk_ticket_comment_ticket foreign key (ticket_id) references ticket(id),
  constraint fk_ticket_comment_author foreign key (author_id) references app_user(id)
);

create table if not exists contact (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  name varchar(255),
  email varchar(255) not null,
  subject varchar(255) not null,
  message varchar(2000) not null,
  created_at timestamp
);

-- Migration: Add image attachment columns to ticket table
-- Note: Run these commands manually if columns don't exist:
-- ALTER TABLE ticket ADD COLUMN image_attachment1 varchar(500);
-- ALTER TABLE ticket ADD COLUMN image_attachment2 varchar(500);
-- ALTER TABLE ticket ADD COLUMN image_attachment3 varchar(500);

-- Migration: Add created_at column for ticket submitted date
SET @ticket_created_at_exists := (
  SELECT COUNT(*)
  FROM information_schema.columns
  WHERE table_schema = DATABASE()
    AND table_name = 'ticket'
    AND column_name = 'created_at'
);
SET @ticket_created_at_ddl := IF(
  @ticket_created_at_exists = 0,
  'ALTER TABLE ticket ADD COLUMN created_at timestamp',
  'SELECT 1'
);
PREPARE ticket_created_at_stmt FROM @ticket_created_at_ddl;
EXECUTE ticket_created_at_stmt;
DEALLOCATE PREPARE ticket_created_at_stmt;
-- Migration: Add notification columns
-- Note: Run these commands manually if columns don't exist:
-- ALTER TABLE notification ADD COLUMN type varchar(50);
-- ALTER TABLE notification ADD COLUMN title varchar(255);
-- ALTER TABLE notification ADD COLUMN related_entity_type varchar(50);
-- ALTER TABLE notification ADD COLUMN related_entity_id bigint;

create table if not exists notification_preferences (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  user_id bigint not null,
  booking_enabled boolean default true,
  ticket_status_enabled boolean default true,
  comment_enabled boolean default true,
  constraint fk_notification_preferences_user foreign key (user_id) references app_user(id),
  constraint uk_notification_preferences_user unique (user_id)
);

-- Migration: Add status column to app_user table
-- Note: Run this command manually if column doesn't exist:
-- ALTER TABLE app_user ADD COLUMN status varchar(50) DEFAULT 'ACTIVE';
