# API Endpoints

## Auth
- `POST /api/auth/login`
- `GET /api/auth/me`

## Resources
- `GET /api/resources`
- `GET /api/resources/{id}`
- `POST /api/resources`
- `PUT /api/resources/{id}`
- `DELETE /api/resources/{id}`

## Bookings
- `GET /api/bookings`
- `POST /api/bookings`
- `PATCH /api/bookings/{id}/decision`
- `PATCH /api/bookings/{id}/cancel`

## Tickets
- `GET /api/tickets`
- `POST /api/tickets`
- `PATCH /api/tickets/{id}/status`
- `PATCH /api/tickets/{id}/assign`

## Comments
- `POST /api/tickets/{ticketId}/comments`
- `PUT /api/tickets/{ticketId}/comments/{commentId}`
- `DELETE /api/tickets/{ticketId}/comments/{commentId}`

## Notifications
- `GET /api/notifications`
- `PATCH /api/notifications/{id}/read`

## Contact
- `POST /api/contact`
