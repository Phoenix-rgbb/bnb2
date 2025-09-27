const express = require('express');
const db = require('../database/db');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Submit a bid
router.post('/', authenticateToken, (req, res) => {
  try {
    if (req.user.role !== 'freelancer') {
      return res.status(403).json({ message: 'Only freelancers can submit bids' });
    }

    const { projectId, proposal, price } = req.body;
    
    // Check if project exists
    const project = db.getProjectById(projectId);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    if (project.status !== 'open') {
      return res.status(400).json({ message: 'Project is not accepting bids' });
    }

    const bid = db.createBid({
      projectId,
      freelancerId: req.user.userId,
      proposal,
      price
    });

    res.status(201).json(bid);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get bids for a project
router.get('/project/:projectId', authenticateToken, (req, res) => {
  try {
    const project = db.getProjectById(req.params.projectId);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    // Only project owner can see all bids
    if (project.clientId !== req.user.userId) {
      return res.status(403).json({ message: 'Not authorized to view these bids' });
    }

    const bids = db.getBidsByProjectId(req.params.projectId);
    
    // Populate freelancer information
    const bidsWithFreelancers = bids.map(bid => {
      const freelancer = db.findUserById(bid.freelancerId);
      const { password, ...freelancerWithoutPassword } = freelancer;
      return {
        ...bid,
        freelancer: freelancerWithoutPassword
      };
    });

    res.json(bidsWithFreelancers);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get bids by freelancer
router.get('/freelancer/:freelancerId', (req, res) => {
  try {
    const bids = db.getBidsByFreelancerId(req.params.freelancerId);
    
    // Populate project information
    const bidsWithProjects = bids.map(bid => {
      const project = db.getProjectById(bid.projectId);
      return {
        ...bid,
        project
      };
    });

    res.json(bidsWithProjects);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Accept a bid
router.post('/:bidId/accept', authenticateToken, (req, res) => {
  try {
    const bid = db.bids.find(b => b.id === req.params.bidId);
    if (!bid) {
      return res.status(404).json({ message: 'Bid not found' });
    }

    const project = db.getProjectById(bid.projectId);
    if (project.clientId !== req.user.userId) {
      return res.status(403).json({ message: 'Not authorized to accept this bid' });
    }

    // Update bid status
    const updatedBid = db.updateBid(req.params.bidId, { status: 'accepted' });
    
    // Update project status and assign freelancer
    db.updateProject(bid.projectId, { 
      status: 'in_progress', 
      assignedFreelancerId: bid.freelancerId 
    });

    // Create escrow
    const escrow = db.createEscrow({
      projectId: bid.projectId,
      clientId: req.user.userId,
      freelancerId: bid.freelancerId,
      amount: bid.price
    });

    // Create chat between client and freelancer
    const existingChat = db.getChatByParticipants(req.user.userId, bid.freelancerId);
    if (!existingChat) {
      db.createChat({
        participant1Id: req.user.userId,
        participant2Id: bid.freelancerId,
        projectId: bid.projectId
      });
    }

    res.json({ 
      message: 'Bid accepted successfully', 
      bid: updatedBid, 
      escrow 
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;
