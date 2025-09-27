const bcrypt = require('bcryptjs');
const db = require('./db');

// Demo users data
const demoUsers = [
  {
    name: 'John Client',
    email: 'client@demo.com',
    password: 'password123',
    role: 'client',
    skills: [],
    bio: 'Looking for talented students to help with various projects. I believe in fair compensation and clear communication.'
  },
  {
    name: 'Sarah Developer',
    email: 'freelancer@demo.com',
    password: 'password123',
    role: 'freelancer',
    skills: ['React', 'Node.js', 'JavaScript', 'Web Development'],
    bio: 'Full-stack developer with 2 years of experience. I love creating beautiful and functional web applications.'
  },
  {
    name: 'Mike Designer',
    email: 'designer@demo.com',
    password: 'password123',
    role: 'freelancer',
    skills: ['Graphic Design', 'UI/UX Design', 'Photoshop', 'Figma'],
    bio: 'Creative designer passionate about creating stunning visuals and user experiences.'
  },
  {
    name: 'Lisa Writer',
    email: 'writer@demo.com',
    password: 'password123',
    role: 'freelancer',
    skills: ['Content Writing', 'Copywriting', 'Blog Writing', 'SEO'],
    bio: 'Professional content writer with expertise in various niches. I create engaging and SEO-friendly content.'
  }
];

// Demo projects data
const demoProjects = [
  {
    title: 'E-commerce Website Development',
    description: 'Need a modern e-commerce website for selling campus merchandise. Should include product catalog, shopping cart, payment integration, and admin panel. Looking for someone with React and Node.js experience.',
    budget: 25000,
    deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(), // 30 days from now
    skills: ['React', 'Node.js', 'MongoDB', 'Payment Integration'],
    status: 'open'
  },
  {
    title: 'Mobile App UI/UX Design',
    description: 'Design a modern and intuitive UI/UX for a campus events mobile app. Need complete wireframes, mockups, and a design system. Should be mobile-first and follow modern design principles.',
    budget: 15000,
    deadline: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000).toISOString(), // 20 days from now
    skills: ['UI/UX Design', 'Figma', 'Mobile Design', 'Wireframing'],
    status: 'open'
  },
  {
    title: 'Content Writing for Campus Blog',
    description: 'Looking for a talented writer to create engaging blog posts about campus life, student tips, and academic resources. Need 10 articles of 800-1000 words each.',
    budget: 8000,
    deadline: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString(), // 15 days from now
    skills: ['Content Writing', 'Blog Writing', 'SEO', 'Research'],
    status: 'open'
  },
  {
    title: 'Social Media Marketing Campaign',
    description: 'Create and manage a social media marketing campaign for our campus startup. Includes content creation, posting schedule, and engagement strategies for Instagram, Twitter, and LinkedIn.',
    budget: 12000,
    deadline: new Date(Date.now() + 25 * 24 * 60 * 60 * 1000).toISOString(), // 25 days from now
    skills: ['Social Media Marketing', 'Content Creation', 'Digital Marketing', 'Analytics'],
    status: 'open'
  },
  {
    title: 'Data Analysis and Visualization',
    description: 'Analyze student survey data and create interactive visualizations. Need someone proficient in Python, pandas, and data visualization libraries like matplotlib or plotly.',
    budget: 10000,
    deadline: new Date(Date.now() + 18 * 24 * 60 * 60 * 1000).toISOString(), // 18 days from now
    skills: ['Python', 'Data Analysis', 'Data Visualization', 'Statistics'],
    status: 'open'
  }
];

const seedDatabase = async () => {
  try {
    console.log('Seeding database with demo data...');

    // Clear existing data
    db.users = [];
    db.projects = [];
    db.bids = [];
    db.chats = [];
    db.messages = [];
    db.escrows = [];
    db.reviews = [];
    db.portfolios = [];

    // Create demo users
    for (const userData of demoUsers) {
      const hashedPassword = await bcrypt.hash(userData.password, 10);
      const user = db.createUser({
        ...userData,
        password: hashedPassword
      });
      console.log(`Created user: ${user.email}`);
    }

    // Get the client user for creating projects
    const clientUser = db.findUserByEmail('client@demo.com');

    // Create demo projects
    for (const projectData of demoProjects) {
      const project = db.createProject({
        ...projectData,
        clientId: clientUser.id
      });
      console.log(`Created project: ${project.title}`);
    }

    // Create some demo bids
    const freelancers = db.users.filter(user => user.role === 'freelancer');
    const projects = db.getAllProjects();

    // Sarah (developer) bids on web development projects
    const sarah = db.findUserByEmail('freelancer@demo.com');
    const webProject = projects.find(p => p.title.includes('E-commerce'));
    if (webProject) {
      db.createBid({
        projectId: webProject.id,
        freelancerId: sarah.id,
        proposal: 'I have extensive experience in React and Node.js development. I can deliver a high-quality e-commerce solution with all the requested features. My previous projects include similar platforms with payment integration.',
        price: 23000
      });
    }

    // Mike (designer) bids on design projects
    const mike = db.findUserByEmail('designer@demo.com');
    const designProject = projects.find(p => p.title.includes('UI/UX'));
    if (designProject) {
      db.createBid({
        projectId: designProject.id,
        freelancerId: mike.id,
        proposal: 'I specialize in mobile app UI/UX design and have created designs for several successful apps. I will provide complete wireframes, high-fidelity mockups, and a comprehensive design system.',
        price: 14000
      });
    }

    // Lisa (writer) bids on writing projects
    const lisa = db.findUserByEmail('writer@demo.com');
    const writingProject = projects.find(p => p.title.includes('Content Writing'));
    if (writingProject) {
      db.createBid({
        projectId: writingProject.id,
        freelancerId: lisa.id,
        proposal: 'I have been writing engaging content for various blogs and websites for over 3 years. I can create well-researched, SEO-optimized articles that will engage your campus audience.',
        price: 7500
      });
    }

    // Add some portfolio items for freelancers
    db.addToPortfolio({
      freelancerId: sarah.id,
      projectId: 'demo-1',
      title: 'Campus Food Delivery App',
      description: 'Full-stack web application for campus food delivery with real-time tracking',
      amount: 20000
    });

    db.addToPortfolio({
      freelancerId: mike.id,
      projectId: 'demo-2',
      title: 'Student Portal Redesign',
      description: 'Complete UI/UX redesign of the university student portal',
      amount: 15000
    });

    db.addToPortfolio({
      freelancerId: lisa.id,
      projectId: 'demo-3',
      title: 'Campus Newsletter Content',
      description: 'Monthly newsletter content creation for campus community',
      amount: 5000
    });

    // Add some reviews
    db.createReview({
      reviewerId: clientUser.id,
      revieweeId: sarah.id,
      projectId: 'demo-1',
      rating: 5,
      comment: 'Excellent work! Sarah delivered exactly what we needed and was very professional throughout the project.'
    });

    db.createReview({
      reviewerId: clientUser.id,
      revieweeId: mike.id,
      projectId: 'demo-2',
      rating: 4,
      comment: 'Great design skills and attention to detail. Mike created beautiful mockups that exceeded our expectations.'
    });

    // Update user ratings based on reviews
    const sarahReviews = db.getReviewsByUserId(sarah.id);
    const sarahRating = sarahReviews.reduce((sum, r) => sum + r.rating, 0) / sarahReviews.length;
    db.updateUser(sarah.id, { rating: Math.round(sarahRating * 10) / 10, completedProjects: 1 });

    const mikeReviews = db.getReviewsByUserId(mike.id);
    const mikeRating = mikeReviews.reduce((sum, r) => sum + r.rating, 0) / mikeReviews.length;
    db.updateUser(mike.id, { rating: Math.round(mikeRating * 10) / 10, completedProjects: 1 });

    console.log('Database seeded successfully!');
    console.log(`Created ${db.users.length} users`);
    console.log(`Created ${db.projects.length} projects`);
    console.log(`Created ${db.bids.length} bids`);
    console.log(`Created ${db.portfolios.length} portfolio items`);
    console.log(`Created ${db.reviews.length} reviews`);

  } catch (error) {
    console.error('Error seeding database:', error);
  }
};

module.exports = { seedDatabase };
