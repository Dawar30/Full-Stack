# User Update Functionality - Documentation

## Overview

Added comprehensive user update functionality to the backend API, allowing users to update their profiles and admins to manage all user accounts.

## New API Endpoints

### 1. Get User by ID

**Endpoint:** `GET /api/user/:id`

**Authentication:** Required (protect middleware)

**Description:** Retrieve a specific user's information by their ID.

**Request:**
```http
GET /api/user/507f1f77bcf86cd799439011
Authorization: Bearer <token>
```

**Response:**
```json
{
  "_id": "507f1f77bcf86cd799439011",
  "name": "John Doe",
  "email": "john@example.com",
  "role": "student",
  "avatar": "https://example.com/avatar.jpg",
  "bookmarks": [],
  "isVerified": false,
  "createdAt": "2024-01-01T00:00:00.000Z",
  "updatedAt": "2024-01-01T00:00:00.000Z"
}
```

---

### 2. Update User

**Endpoint:** `PUT /api/user/:id`

**Authentication:** Required (protect middleware)

**Authorization:**
- Users can update their own profile
- Admins can update any user's profile

**Description:** Update user information including name, email, password, avatar, and role (admin only).

**Request:**
```http
PUT /api/user/507f1f77bcf86cd799439011
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "John Smith",
  "email": "johnsmith@example.com",
  "password": "newpassword123",
  "avatar": "https://example.com/new-avatar.jpg"
}
```

**Request Body Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| name | String | No | User's full name |
| email | String | No | User's email address (must be unique) |
| password | String | No | New password (will be hashed automatically) |
| avatar | String | No | URL to user's avatar image |
| role | String | No | User role: "student" or "admin" (admin only) |

**Response:**
```json
{
  "message": "User updated successfully",
  "user": {
    "_id": "507f1f77bcf86cd799439011",
    "name": "John Smith",
    "email": "johnsmith@example.com",
    "role": "student",
    "avatar": "https://example.com/new-avatar.jpg",
    "bookmarks": [],
    "isVerified": false,
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-02T00:00:00.000Z"
  }
}
```

**Error Responses:**

- **404 Not Found:** User not found
```json
{
  "message": "User not found"
}
```

- **403 Forbidden:** Not authorized to update this user
```json
{
  "message": "Not authorized to update this user"
}
```

- **400 Bad Request:** Email already in use
```json
{
  "message": "Email already in use"
}
```

---

## Security Features

### 1. Authorization Logic

- **Own Profile:** Any authenticated user can update their own profile
- **Other Profiles:** Only admins can update other users' profiles
- **Role Changes:** Only admins can modify user roles

### 2. Password Security

- Passwords are automatically hashed using bcrypt with salt rounds of 10
- Password field is optional - only updated if provided
- Original password is never exposed in responses

### 3. Email Validation

- Checks for email uniqueness before updating
- Prevents duplicate emails across different users
- Email validation excludes the current user being updated

## Implementation Details

### Updated Files

#### 1. [user.controller.js](file:///c:/Users/Lenovo/OneDrive/Desktop/student%20notes%20sharing%20site/backend/src/controllers/user.controller.js)

**New Functions:**
- `getUserById` - Retrieves a single user by ID
- `updateUser` - Updates user information with authorization checks

**Key Features:**
- Authorization validation (own profile or admin)
- Email uniqueness check
- Password hashing
- Role update restriction (admin only)
- Selective field updates

#### 2. [user.routes.js](file:///c:/Users/Lenovo/OneDrive/Desktop/student%20notes%20sharing%20site/backend/src/routes/user.routes.js)

**New Routes:**
```javascript
// Get user by ID - requires authentication
router.get("/:id", protect, getUserById);

// Update user - requires authentication, own profile or admin
router.put("/:id", protect, updateUser);
```

## Usage Examples

### Example 1: User Updating Own Profile

```javascript
// Frontend code
const token = localStorage.getItem('token');
const userId = JSON.parse(localStorage.getItem('user'))._id;

const response = await fetch(`http://localhost:5000/api/user/${userId}`, {
  method: 'PUT',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  },
  body: JSON.stringify({
    name: 'New Name',
    email: 'newemail@example.com'
  })
});

const data = await response.json();
console.log(data.message); // "User updated successfully"
```

### Example 2: Admin Changing User Role

```javascript
const response = await fetch(`http://localhost:5000/api/user/${targetUserId}`, {
  method: 'PUT',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${adminToken}`
  },
  body: JSON.stringify({
    role: 'admin'
  })
});
```

### Example 3: Changing Password

```javascript
const response = await fetch(`http://localhost:5000/api/user/${userId}`, {
  method: 'PUT',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  },
  body: JSON.stringify({
    password: 'newSecurePassword123'
  })
});
```

### Example 4: Getting User Details

```javascript
const response = await fetch(`http://localhost:5000/api/user/${userId}`, {
  method: 'GET',
  headers: {
    'Authorization': `Bearer ${token}`
  }
});

const user = await response.json();
console.log(user.name, user.email);
```

## Testing

### Test with cURL

**Get User:**
```bash
curl -X GET http://localhost:5000/api/user/USER_ID \
  -H "Authorization: Bearer YOUR_TOKEN"
```

**Update User:**
```bash
curl -X PUT http://localhost:5000/api/user/USER_ID \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{"name":"Updated Name","email":"updated@email.com"}'
```

## Complete API Routes

| Method | Endpoint | Auth | Role | Description |
|--------|----------|------|------|-------------|
| GET | `/api/user` | ✓ | Admin | Get all users |
| GET | `/api/user/:id` | ✓ | Any | Get user by ID |
| PUT | `/api/user/:id` | ✓ | Owner/Admin | Update user |
| DELETE | `/api/user/:id` | ✓ | Admin | Delete user |

## Notes

- All routes require authentication via JWT token
- Password updates are optional but automatically hashed when provided
- Email must be unique across all users
- Users cannot delete themselves
- Role changes require admin privileges
- The updated user object excludes the password field for security
