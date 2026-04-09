create table if not exists app_user (
  id bigserial primary key,
  email varchar(255) not null,
  password varchar(255),
  full_name varchar(255),
  role varchar(50),
  constraint uk_app_user_email unique (email)
);

create table if not exists resources (
  id bigserial primary key,
  name varchar(255),
  type varchar(255),
  capacity integer,
  location varchar(255),
  availability_window varchar(255),
  status varchar(50)
);

create table if not exists booking (
  id bigserial primary key,
  resource_id bigint not null,
  requested_by_id bigint not null,
  start_time timestamp,
  end_time timestamp,
  purpose varchar(255),
  expected_attendees integer,
  status varchar(50),
  decision_reason varchar(255),
  constraint fk_booking_resource foreign key (resource_id) references resources(id),
  constraint fk_booking_requested_by foreign key (requested_by_id) references app_user(id)
);

create table if not exists ticket (
  id bigserial primary key,
  resource_id bigint not null,
  created_by_id bigint not null,
  assigned_to_id bigint,
  category varchar(255),
  description varchar(1200),
  priority varchar(50),
  preferred_contact varchar(255),
  status varchar(50),
  resolution_notes varchar(255),
  constraint fk_ticket_resource foreign key (resource_id) references resources(id),
  constraint fk_ticket_created_by foreign key (created_by_id) references app_user(id),
  constraint fk_ticket_assigned_to foreign key (assigned_to_id) references app_user(id)
);

create table if not exists notification (
  id bigserial primary key,
  recipient_id bigint not null,
  message varchar(255),
  "read" boolean,
  created_at timestamp,
  constraint fk_notification_recipient foreign key (recipient_id) references app_user(id)
);

create table if not exists ticket_comment (
  id bigserial primary key,
  ticket_id bigint not null,
  author_id bigint not null,
  content varchar(800),
  created_at timestamp,
  constraint fk_ticket_comment_ticket foreign key (ticket_id) references ticket(id),
  constraint fk_ticket_comment_author foreign key (author_id) references app_user(id)
);
