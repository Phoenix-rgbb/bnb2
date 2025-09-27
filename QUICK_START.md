# 🚀 GigCampus Quick Start Guide

## Prerequisites
- Node.js (v16 or higher)
- npm or yarn

## Installation (3 steps)

### 1. Install Dependencies
```bash
npm run install-all
```

### 2. Start the Application
```bash
npm run dev
```

### 3. Open Your Browser
Navigate to `http://localhost:3000`

## Demo Accounts

### Client Account
- **Email**: `client@demo.com`
- **Password**: `password123`

### Freelancer Account
- **Email**: `freelancer@demo.com`
- **Password**: `password123`

## What You'll See

1. **Homepage** - Beautiful landing page with features overview
2. **Projects** - Browse available projects with filtering
3. **Dashboard** - Personalized dashboard based on user role
4. **Chat** - Real-time messaging between users
5. **Profile** - User profiles with portfolio and reviews

## Key Features to Test

### As a Client:
1. Login with client account
2. Create a new project
3. View bids on your projects
4. Accept a bid and see escrow in action
5. Chat with freelancers

### As a Freelancer:
1. Login with freelancer account
2. Browse and filter projects
3. Submit bids with proposals
4. View your bid status
5. Check your portfolio and reviews

## Troubleshooting

### Port Issues
If ports 3000 or 5000 are busy:
- Frontend: Change port in `client/package.json`
- Backend: Change PORT in `server/.env`

### Installation Issues
```bash
# Clear npm cache
npm cache clean --force

# Delete node_modules and reinstall
rm -rf node_modules
rm -rf client/node_modules
rm -rf server/node_modules
npm run install-all
```

### Database Reset
The app uses an in-memory database that resets on server restart. To reset data, simply restart the server.

## Next Steps

1. Explore all features with different user accounts
2. Test real-time chat functionality
3. Try the escrow payment simulation
4. Check the responsive design on mobile
5. Review the code structure for customization

Happy coding! 🎉
