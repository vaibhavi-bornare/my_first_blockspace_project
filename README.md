# BlogSpace – Full Stack Blog Application

BlogSpace is a responsive full-stack blogging application where users can register, log in, create blog posts, view stories, edit their own blogs, and delete them.

The project is built using HTML, CSS, JavaScript, Node.js, Express.js, and MySQL.

## Features

- User Registration and Login
- Secure password hashing using bcryptjs
- JWT-based user authentication
- Create new blog posts
- View all published blogs
- View individual blog details
- Edit existing blog posts
- Delete blog posts
- Personal dashboard
- Search and filter blogs by category
- Responsive user interface
- MySQL database integration

## Technologies Used

### Frontend
- HTML5
- CSS3
- JavaScript

### Backend
- Node.js
- Express.js
- REST API
- JSON Web Token (JWT)
- bcryptjs

### Database
- MySQL

### Development Tools
- Visual Studio Code
- Git
- GitHub
- Live Server

## Project Structure

```text
Blockspace/
│
├── frontend/
│   ├── index.html
│   ├── login.html
│   ├── register.html
│   ├── dashboard.html
│   ├── blog-details.html
│   ├── app.js
│   └── style.css
│
└── backend/
    ├── server.js
    ├── db.js
    ├── middleware/
    │   └── authMiddleware.js
    ├── .env
    └── package.json
```

## Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/vaibhavi-bornare/my_first_blockspace_project.git
```

### 2. Open the Project

Open the project folder in Visual Studio Code.

### 3. Install Backend Dependencies

Open the terminal inside the backend folder:

```bash
npm install
```

### 4. Configure Environment Variables

Create a `.env` file inside the backend folder.

Add your database configuration and JWT secret.

```env
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=your_database_name
JWT_SECRET=your_secret_key
```

Replace the example values with your actual local configuration.

### 5. Start the Backend Server

```bash
node server.js
```

The backend server will run on:

```text
http://localhost:5000
```

### 6. Start the Frontend

Open `frontend/index.html` using the VS Code Live Server extension.

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/register` | Register a new user |
| POST | `/api/login` | User login |
| GET | `/api/blogs` | Get all blogs |
| GET | `/api/blogs/:id` | Get a single blog |
| POST | `/api/blogs` | Create a blog |
| GET | `/api/my-blogs` | Get logged-in user's blogs |
| PUT | `/api/blogs/:id` | Update a blog |
| DELETE | `/api/blogs/:id` | Delete a blog |

Protected endpoints require a valid JWT token.

## Database

BlogSpace uses MySQL to store user and blog information.

## Future Improvements

- Deploy the application online
- Add more blog categories
- Improve user experience
- Add additional blogging features

## Author

**Vaibhavi Bornare**

GitHub: https://github.com/vaibhavi-bornare