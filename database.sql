-- This is a public demonstration database with no login, so the anon role can read and change the demo data.
-- Create the categories table.
create table categories (
  id bigint primary key generated always as identity,
  name text not null
);

-- Create the tasks table. Every task must belong to a category.
create table tasks (
  id bigint primary key generated always as identity,
  title text not null,
  description text,
  completed boolean default false,
  category_id bigint not null references categories(id)
);

-- Add three example categories.
insert into categories (name) values
  ('University'),
  ('Work'),
  ('Personal');

-- Add four example tasks.
insert into tasks (title, description, completed, category_id) values
  ('Finish database assignment', 'Write the SQL file and test the REST API.', false, (select id from categories where name = 'University')),
  ('Prepare for the exam', 'Read the lecture notes.', true, (select id from categories where name = 'University')),
  ('Send the weekly report', 'Send the report to the manager.', false, (select id from categories where name = 'Work')),
  ('Buy some food', 'Milk, bread and eggs.', false, (select id from categories where name = 'Personal'));

-- Give the anon role (the public key) permission to use the tables.
grant select, insert on categories to anon;
grant select, insert, update, delete on tasks to anon;

-- Turn on Row Level Security on both tables.
alter table categories enable row level security;
alter table tasks enable row level security;

-- Let the anon role read and add categories.
create policy "anon can read categories"
  on categories for select
  to anon
  using (true);

create policy "anon can insert categories"
  on categories for insert
  to anon
  with check (true);

-- Let the anon role read, add, change and delete tasks.
create policy "anon can read tasks"
  on tasks for select
  to anon
  using (true);

create policy "anon can insert tasks"
  on tasks for insert
  to anon
  with check (true);

create policy "anon can update tasks"
  on tasks for update
  to anon
  using (true)
  with check (true);

create policy "anon can delete tasks"
  on tasks for delete
  to anon
  using (true);
