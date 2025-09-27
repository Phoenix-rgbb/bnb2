// Mock database implementation
// In a real application, you would use MongoDB, PostgreSQL, or Firebase

class MockDatabase {
  constructor() {
    this.users = [];
    this.projects = [];
    this.bids = [];
    this.chats = [];
    this.messages = [];
    this.escrows = [];
    this.reviews = [];
    this.portfolios = [];
  }

  // User operations
  createUser(user) {
    const newUser = {
      id: this.generateId(),
      ...user,
      createdAt: new Date(),
      rating: 0,
      completedProjects: 0
    };
    this.users.push(newUser);
    return newUser;
  }

  findUserByEmail(email) {
    return this.users.find(user => user.email === email);
  }

  findUserById(id) {
    return this.users.find(user => user.id === id);
  }

  updateUser(id, updates) {
    const userIndex = this.users.findIndex(user => user.id === id);
    if (userIndex !== -1) {
      this.users[userIndex] = { ...this.users[userIndex], ...updates };
      return this.users[userIndex];
    }
    return null;
  }

  // Project operations
  createProject(project) {
    const newProject = {
      id: this.generateId(),
      ...project,
      createdAt: new Date(),
      status: 'open',
      bids: []
    };
    this.projects.push(newProject);
    return newProject;
  }

  getAllProjects() {
    return this.projects.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }

  getProjectById(id) {
    return this.projects.find(project => project.id === id);
  }

  updateProject(id, updates) {
    const projectIndex = this.projects.findIndex(project => project.id === id);
    if (projectIndex !== -1) {
      this.projects[projectIndex] = { ...this.projects[projectIndex], ...updates };
      return this.projects[projectIndex];
    }
    return null;
  }

  getProjectsByClientId(clientId) {
    return this.projects.filter(project => project.clientId === clientId);
  }

  // Bid operations
  createBid(bid) {
    const newBid = {
      id: this.generateId(),
      ...bid,
      createdAt: new Date(),
      status: 'pending'
    };
    this.bids.push(newBid);
    return newBid;
  }

  getBidsByProjectId(projectId) {
    return this.bids.filter(bid => bid.projectId === projectId);
  }

  getBidsByFreelancerId(freelancerId) {
    return this.bids.filter(bid => bid.freelancerId === freelancerId);
  }

  updateBid(id, updates) {
    const bidIndex = this.bids.findIndex(bid => bid.id === id);
    if (bidIndex !== -1) {
      this.bids[bidIndex] = { ...this.bids[bidIndex], ...updates };
      return this.bids[bidIndex];
    }
    return null;
  }

  // Chat operations
  createChat(chat) {
    const newChat = {
      id: this.generateId(),
      ...chat,
      createdAt: new Date()
    };
    this.chats.push(newChat);
    return newChat;
  }

  getChatByParticipants(user1Id, user2Id) {
    return this.chats.find(chat => 
      (chat.participant1Id === user1Id && chat.participant2Id === user2Id) ||
      (chat.participant1Id === user2Id && chat.participant2Id === user1Id)
    );
  }

  getChatsByUserId(userId) {
    return this.chats.filter(chat => 
      chat.participant1Id === userId || chat.participant2Id === userId
    );
  }

  // Message operations
  createMessage(message) {
    const newMessage = {
      id: this.generateId(),
      ...message,
      createdAt: new Date()
    };
    this.messages.push(newMessage);
    return newMessage;
  }

  getMessagesByChatId(chatId) {
    return this.messages.filter(message => message.chatId === chatId)
      .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
  }

  // Escrow operations
  createEscrow(escrow) {
    const newEscrow = {
      id: this.generateId(),
      ...escrow,
      createdAt: new Date(),
      status: 'held'
    };
    this.escrows.push(newEscrow);
    return newEscrow;
  }

  getEscrowByProjectId(projectId) {
    return this.escrows.find(escrow => escrow.projectId === projectId);
  }

  updateEscrow(id, updates) {
    const escrowIndex = this.escrows.findIndex(escrow => escrow.id === id);
    if (escrowIndex !== -1) {
      this.escrows[escrowIndex] = { ...this.escrows[escrowIndex], ...updates };
      return this.escrows[escrowIndex];
    }
    return null;
  }

  // Review operations
  createReview(review) {
    const newReview = {
      id: this.generateId(),
      ...review,
      createdAt: new Date()
    };
    this.reviews.push(newReview);
    return newReview;
  }

  getReviewsByUserId(userId) {
    return this.reviews.filter(review => review.revieweeId === userId);
  }

  // Portfolio operations
  addToPortfolio(portfolioItem) {
    const newItem = {
      id: this.generateId(),
      ...portfolioItem,
      createdAt: new Date()
    };
    this.portfolios.push(newItem);
    return newItem;
  }

  getPortfolioByUserId(userId) {
    return this.portfolios.filter(item => item.freelancerId === userId);
  }

  // Utility
  generateId() {
    return Math.random().toString(36).substr(2, 9);
  }
}

module.exports = new MockDatabase();
