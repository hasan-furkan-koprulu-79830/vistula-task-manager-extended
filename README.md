# Vistula Task Manager Extended

Student: Hasan Furkan Koprulu
Student ID: 79830

Deployed application: https://hasan-furkan-koprulu-79830.github.io/vistula-task-manager-extended/

- [info.json](info.json)
- [statistics.html](statistics.html)

## Features

- Show all tasks with title, description, category, completed checkbox, Edit button and Delete button.
- Add a new task with a title, an optional description and a category.
- Edit a task, including its category.
- Mark a task as completed or incomplete.
- Delete a task.
- Show all categories and add a new category.
- Filter the task list by category and status at the same time.
- A statistics page with totals, completed percentage and tasks per category.

## Technologies

- HTML
- CSS
- JavaScript (plain, no libraries)
- Supabase REST API with `fetch()`
- GitHub Pages

## Database structure

### categories table

| Column | Type | Notes |
| --- | --- | --- |
| id | BIGINT | Primary key, generated always as identity |
| name | TEXT | Not null |

### tasks table

| Column | Type | Notes |
| --- | --- | --- |
| id | BIGINT | Primary key, generated always as identity |
| title | TEXT | Not null |
| description | TEXT | Optional |
| completed | BOOLEAN | Default false |
| category_id | BIGINT | Required (NOT NULL), foreign key to categories(id) |

### One-to-many relationship

One category can have many tasks, and each task belongs to one category. The foreign key `tasks.category_id` points to `categories.id`.

## Example REST API requests

All examples use the public anon key in the `apikey` and `Authorization` headers.

### Get all categories

```bash
curl "https://lnrltvcywgfjcwzcglmk.supabase.co/rest/v1/categories?select=*" \
  -H "apikey: sb_publishable_XyeYjmKC-VvUmvGNUO_2_w_iNZCw-8C" \
  -H "Authorization: Bearer sb_publishable_XyeYjmKC-VvUmvGNUO_2_w_iNZCw-8C"
```

### Add a category

```bash
curl -X POST "https://lnrltvcywgfjcwzcglmk.supabase.co/rest/v1/categories" \
  -H "apikey: sb_publishable_XyeYjmKC-VvUmvGNUO_2_w_iNZCw-8C" \
  -H "Authorization: Bearer sb_publishable_XyeYjmKC-VvUmvGNUO_2_w_iNZCw-8C" \
  -H "Content-Type: application/json" \
  -d '{"name":"New Category"}'
```

### Get all tasks with the category name

```bash
curl "https://lnrltvcywgfjcwzcglmk.supabase.co/rest/v1/tasks?select=*,categories(name)" \
  -H "apikey: sb_publishable_XyeYjmKC-VvUmvGNUO_2_w_iNZCw-8C" \
  -H "Authorization: Bearer sb_publishable_XyeYjmKC-VvUmvGNUO_2_w_iNZCw-8C"
```

### Get the tasks of category 1

```bash
curl "https://lnrltvcywgfjcwzcglmk.supabase.co/rest/v1/tasks?category_id=eq.1" \
  -H "apikey: sb_publishable_XyeYjmKC-VvUmvGNUO_2_w_iNZCw-8C" \
  -H "Authorization: Bearer sb_publishable_XyeYjmKC-VvUmvGNUO_2_w_iNZCw-8C"
```

### Get the incomplete tasks

```bash
curl "https://lnrltvcywgfjcwzcglmk.supabase.co/rest/v1/tasks?completed=eq.false" \
  -H "apikey: sb_publishable_XyeYjmKC-VvUmvGNUO_2_w_iNZCw-8C" \
  -H "Authorization: Bearer sb_publishable_XyeYjmKC-VvUmvGNUO_2_w_iNZCw-8C"
```

### Mark task 1 as completed

```bash
curl -X PATCH "https://lnrltvcywgfjcwzcglmk.supabase.co/rest/v1/tasks?id=eq.1" \
  -H "apikey: sb_publishable_XyeYjmKC-VvUmvGNUO_2_w_iNZCw-8C" \
  -H "Authorization: Bearer sb_publishable_XyeYjmKC-VvUmvGNUO_2_w_iNZCw-8C" \
  -H "Content-Type: application/json" \
  -d '{"completed":true}'
```

### Move task 1 to another category

```bash
curl -X PATCH "https://lnrltvcywgfjcwzcglmk.supabase.co/rest/v1/tasks?id=eq.1" \
  -H "apikey: sb_publishable_XyeYjmKC-VvUmvGNUO_2_w_iNZCw-8C" \
  -H "Authorization: Bearer sb_publishable_XyeYjmKC-VvUmvGNUO_2_w_iNZCw-8C" \
  -H "Content-Type: application/json" \
  -d '{"category_id": 2}'
```

## Security note

Only the public anon key is stored in this repository. Row Level Security (RLS) is enabled on both tables, and the policies let the anon role read and change the demonstration data. There is no login.

## How to set up your own copy

1. Create a Supabase project.
2. Open the SQL editor and run `database.sql`.
3. Put your Supabase project URL and public anon key in `config.json`.
4. Publish the folder with GitHub Pages and open the deployed link.

## Team collaboration

This application was made together with Berkay Boyar (student ID 79881).

- Partner's Pull Request in this repository: https://github.com/hasan-furkan-koprulu-79830/vistula-task-manager-extended/pull/1
- My Pull Request in my partner's repository: https://github.com/berkay-boyar-79881/vistula-task-manager-extended/pull/1
