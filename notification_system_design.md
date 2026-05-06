# Notification System Design

## Stage 1

### Core Actions 

 - Fetch all notifications
 - Fetch unread notifications
 - Mark notifications as read
 - Send notifications
 - Real-time notification delivery

---

## Get All Notifications

### Endpoint

GET /api/notifications

### Headers

Authorization: Bearer <token>

### Response

Response Example:

 - id: uuid
 - type: Placement
 - message: Amazon hiring
 - isRead: false
 - createdAt: 2026-05-06T10:00:00Z

---

## Get Unread Notifications

### Endpoint

GET /api/notifications/unread

### Response

Response: List of unread notifications

---

## Mark Notification as Read

### Endpoint

PATCH /api/notifications/:id/read

### Response

Response: Notification marked as read

---

## Send Notification

### Endpoint


POST /api/notifications


### Request Body

  - "studentId": 1042,
  - "type": "Placement",
  - "message": "Amazon hiring"


### Response

"message": "Notification sent successfully"

---

## Real-Time Notifications

Instead of repeatedly checking the server for updates, WebSockets or Server-Sent Events (SSE) can be used to instantly push notifications to users.

This helps reduce unnecessary API requests and improves response time.

---

# Stage 2

## Database Choice

PostgreSQL is chosen because:

 Structured relational database
 Good indexing support
 Reliable for large datasets
 Efficient query performance

---

## Database Schema

```
CREATE TABLE students (
    id SERIAL PRIMARY KEY,
    name TEXT,
    email TEXT
);

CREATE TABLE notifications (
    id UUID PRIMARY KEY,
    student_id INT REFERENCES students(id),
    type VARCHAR(20),
    message TEXT,
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

---

## Common Queries

### Fetch Notifications

```
SELECT 
FROM notifications
WHERE student_id = 1042
ORDER BY created_at DESC;
```

---

### Fetch Unread Notifications

```
SELECT 
FROM notifications
WHERE student_id = 1042
AND is_read = false;
```

---

### Mark Notification as Read

```
UPDATE notifications
SET is_read = true
WHERE id = 'notification_id';
```

---

### Insert Notification

```
INSERT INTO notifications (id, student_id, type, message)
VALUES ('uuid', 1042, 'Placement', 'Amazon hiring');
```

---

## Scaling Problems

As notification data increases, some issues start appearing:

- Queries become slower
- Sorting operations take more time
- Frequent reads overload the database
- Large tables affect performance

---

## Solutions

### Indexing

Indexes improve filtering and sorting speed.

### Pagination

Instead of loading everything at once, data can be fetched in smaller chunks using LIMIT and OFFSET.

### Archiving

Old notifications can be moved into archive tables.

### Caching

Redis can reduce repeated database reads.

---

# Stage 3

## Existing Query

```
SELECT 
FROM notifications
WHERE studentID = 1042
AND isRead = false
ORDER BY createdAt DESC;
```

---

## Problem Analysis

The query works correctly, but performance becomes slower with very large datasets because:

 Full table scans happen
 Sorting becomes expensive
 Large datasets increase response time

---

## Optimization

A composite index can improve performance.

```
CREATE INDEX idx_notifications_student_read_time
ON notifications(student_id, is_read, created_at DESC);
```

---

## Benefits

 Faster filtering
 Reduces full table scans
 Faster sorting
 Better overall query performance

---

## Important Note About Indexes

Adding indexes to every column is not a good approach because:

 Storage usage increases
 Insert and update operations become slower
 Some indexes may never be used

Indexes should only be added based on actual query patterns.

---

## Additional Query Example

```
SELECT 
FROM notifications
WHERE notificationType = 'Placement'
AND createdAt >= NOW() - INTERVAL '7 days';
```

---

# Stage 4

## Main Problem

If notifications are fetched every time a page loads, the database load increases heavily.

This affects both speed and scalability.

---

## Possible Solutions

### Caching

Redis can store frequently accessed notification data.

Tradeoff:
Cached data may sometimes be slightly outdated.

---

### Pagination

Load only a limited number of notifications at once.

Tradeoff:
More requests are needed to load older records.

---

### Real-Time Delivery

Use WebSockets or SSE instead of polling repeatedly.

Tradeoff:
Implementation becomes slightly more complex.

---

### Read Replicas

Replica databases can distribute read traffic.

Tradeoff:
Small replication delays may happen.

---

### Archiving Old Data

Older notifications can be shifted to archive tables.

Tradeoff:
Extra maintenance is required.

---

# Stage 5

## Problems in Current Design

 Sequential processing is slow
 No retry mechanism
 Failures are not handled properly
 Services are tightly coupled
 Difficult to scale efficiently

---

## Example Failure Scenario

Suppose email delivery fails for some users.

In the current setup:

 Notifications may get lost
 No retry happens
 Some users never receive updates

---

## Better Architecture

A queue-based asynchronous system is more reliable.

### Flow

1. Save notification in the database
2. Push the task into a queue
3. Workers process tasks separately

This improves scalability and fault tolerance.

---

## Should Database and Email Happen Together?

No,The reason is Database write is important for persistence
 Email and push notifications can happen asynchronously.
This prevents external failures from affecting the main application flow.

---

## Pseudocode

```pseudo
function notify_all(student_ids, message):

    for student_id in student_ids:
        notification_id = save_to_db(student_id, message)

        enqueue_job({
            student_id: student_id,
            notification_id: notification_id
        })


worker_process():

    while true:
        job = get_next_job()

        try:
            send_email(job.student_id)
            push_to_app(job.student_id)

            mark_job_success(job)

        except:
            retry_job(job)
```
