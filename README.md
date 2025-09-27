# GigCampus - Student Freelance Hub

A hyperlocal student freelance platform that connects talented students with exciting projects on campus. Built with React, Node.js, Express, and Socket.io.

## Features

### 🔐 User System
- Student freelancers and clients can sign up and log in
- Profile management with name, role, skills, and ratings
- Secure JWT-based authentication

### 🛍️ Project Marketplace
- Clients can post projects with title, description, deadline, and budget
- Freelancers can browse projects and submit competitive bids
- Advanced filtering by status, budget, and skills

### 💰 Secure Payment Escrow Simulation
- Payment held in escrow when bid is accepted
- Simulated payment release after client approval
- Protection for both clients and freelancers

### 💬 Real-Time Chat
- Built-in messaging between clients and freelancers
- Text messages and file upload support
- Real-time communication using Socket.io

### 🏆 Portfolio & Reputation System
- Completed projects automatically added to freelancer portfolio
- Mutual rating and review system
- Dynamic reputation score updates

### 🎨 Modern UI/UX
- Clean, responsive design with Tailwind CSS
- Mobile-friendly interface
- Animated progress indicators and smooth transitions

## Tech Stack

### Frontend
- **React 18** - Modern React with hooks
- **React Router** - Client-side routing
- **Tailwind CSS** - Utility-first CSS framework
- **Axios** - HTTP client for API calls
- **Socket.io Client** - Real-time communication
- **React Toastify** - Toast notifications
- **Lucide React** - Beautiful icons

### Backend
- **Node.js** - JavaScript runtime
- **Express.js** - Web application framework
- **Socket.io** - Real-time bidirectional communication
- **JWT** - JSON Web Tokens for authentication
- **Bcrypt** - Password hashing
- **Multer** - File upload handling
- **CORS** - Cross-origin resource sharing

### Database
- **Mock Database** - In-memory database for demo purposes
- (Can be easily replaced with MongoDB, PostgreSQL, or Firebase)

## Installation & Setup

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn

### 1. Clone the Repository
```bash
git clone <repository-url>
cd gigcampus
```

### 2. Install Dependencies
```bash
# Install root dependencies
npm install

# Install all dependencies (root, server, and client)
npm run install-all
```

### 3. Environment Setup
The server uses environment variables. The `.env` file is already created with default values:

```env
PORT=5000
JWT_SECRET=your_jwt_secret_key_here_change_in_production
NODE_ENV=development
```

**Important**: Change the `JWT_SECRET` in production!

### 4. Start the Application

#### Development Mode (Recommended)
```bash
# Starts both server and client concurrently
npm run dev
```

This will start:
- Backend server on `http://localhost:5000`
- Frontend client on `http://localhost:3000`

#### Production Mode
```bash
# Build the client
npm run build

# Start the server
npm start
```

### 5. Access the Application
Open your browser and navigate to `http://localhost:3000`

## Demo Accounts

For testing purposes, you can use these demo accounts:

### Client Account
- **Email**: client@demo.com
- **Password**: password123

### Freelancer Account
- **Email**: freelancer@demo.com
- **Password**: password123

## Project Structure

```
gigcampus/
├── client/                 # React frontend
│   ├── public/
│   ├── src/
│   │   ├── components/     # Reusable components
│   │   ├── contexts/       # React contexts
│   │   ├── pages/          # Page components
│   │   └── ...
│   ├── package.json
│   └── tailwind.config.js
├── server/                 # Express backend
│   ├── database/           # Mock database
│   ├── middleware/         # Custom middleware
│   ├── routes/             # API routes
│   ├── uploads/            # File uploads
│   ├── .env                # Environment variables
│   ├── index.js            # Server entry point
│   └── package.json
├── package.json            # Root package.json
└── README.md
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login

### Users
- `GET /api/users/profile/:id` - Get user profile
- `PUT /api/users/profile` - Update user profile
- `GET /api/users/portfolio/:id` - Get user portfolio
- `GET /api/users/reviews/:id` - Get user reviews

### Projects
- `GET /api/projects` - Get all projects
- `POST /api/projects` - Create new project
- `GET /api/projects/:id` - Get project by ID
- `PUT /api/projects/:id` - Update project
- `GET /api/projects/client/:clientId` - Get projects by client

### Bids
- `POST /api/bids` - Submit a bid
- `GET /api/bids/project/:projectId` - Get bids for project
- `GET /api/bids/freelancer/:freelancerId` - Get bids by freelancer
- `POST /api/bids/:bidId/accept` - Accept a bid

### Chat
- `GET /api/chat` - Get user's chats
- `GET /api/chat/:chatId/messages` - Get chat messages
- `POST /api/chat/:chatId/messages` - Send message
- `POST /api/chat/:chatId/upload` - Upload file

### Escrow
- `GET /api/escrow/project/:projectId` - Get escrow for project
- `POST /api/escrow/:escrowId/release` - Release payment
- `POST /api/escrow/:escrowId/refund` - Request refund

### Reviews
- `POST /api/reviews` - Submit review
- `GET /api/reviews/user/:userId` - Get user reviews
- `GET /api/reviews/project/:projectId` - Get project reviews

## Features in Detail

### User Authentication
- Secure registration and login system
- JWT token-based authentication
- Password hashing with bcrypt
- Role-based access control (client/freelancer)

### Project Management
- Rich project creation with skills tagging
- Advanced filtering and search
- Project status tracking (open, in_progress, completed, cancelled)
- Deadline management

### Bidding System
- Competitive bidding with proposals
- Bid acceptance and rejection
- Automatic escrow creation on bid acceptance
- Bid history and status tracking

### Real-time Communication
- Instant messaging between users
- File sharing capabilities
- Online status indicators
- Chat history persistence

### Payment Escrow
- Secure payment holding
- Client-controlled payment release
- Dispute handling (refund system)
- Transaction history

### Reputation System
- 5-star rating system
- Written reviews and feedback
- Automatic rating calculation
- Portfolio building for freelancers

## Customization

### Database Integration
To integrate with a real database:

1. Replace the mock database in `server/database/db.js`
2. Install your preferred database driver (mongoose for MongoDB, pg for PostgreSQL, etc.)
3. Update the database operations in the routes

### Styling
- Modify `client/tailwind.config.js` for theme customization
- Update `client/src/index.css` for global styles
- Component styles are in individual component files

### Environment Variables
Add additional environment variables in `server/.env`:
- Database connection strings
- Third-party API keys
- Email service configuration
- File storage configuration

## Deployment

### Frontend Deployment
```bash
cd client
npm run build
# Deploy the build folder to your hosting service
```

### Backend Deployment
```bash
cd server
# Deploy to your preferred hosting service (Heroku, Vercel, etc.)
```

### Environment Setup for Production
- Set `NODE_ENV=production`
- Use strong JWT secrets
- Configure proper CORS origins
- Set up SSL certificates
- Configure file storage (AWS S3, Cloudinary, etc.)

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For support and questions:
- Create an issue in the repository
- Contact the development team

## Acknowledgments

- Built with modern web technologies
- Inspired by freelance platforms like Upwork and Fiverr
- Designed specifically for student communities
- Icons by Lucide React
- UI components styled with Tailwind CSS

---

**GigCampus** - Empowering student freelancers, one project at a time! 🚀
