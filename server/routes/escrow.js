const express = require('express');
const db = require('../database/db');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Get escrow for a project
router.get('/project/:projectId', authenticateToken, (req, res) => {
  try {
    const escrow = db.getEscrowByProjectId(req.params.projectId);
    if (!escrow) {
      return res.status(404).json({ message: 'Escrow not found' });
    }

    // Check if user is involved in the escrow
    if (escrow.clientId !== req.user.userId && escrow.freelancerId !== req.user.userId) {
      return res.status(403).json({ message: 'Not authorized to view this escrow' });
    }

    res.json(escrow);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Release payment (client approves work completion)
router.post('/:escrowId/release', authenticateToken, (req, res) => {
  try {
    const escrow = db.escrows.find(e => e.id === req.params.escrowId);
    if (!escrow) {
      return res.status(404).json({ message: 'Escrow not found' });
    }

    // Only client can release payment
    if (escrow.clientId !== req.user.userId) {
      return res.status(403).json({ message: 'Only the client can release payment' });
    }

    if (escrow.status !== 'held') {
      return res.status(400).json({ message: 'Payment has already been processed' });
    }

    // Update escrow status
    const updatedEscrow = db.updateEscrow(req.params.escrowId, { 
      status: 'released',
      releasedAt: new Date()
    });

    // Update project status
    const project = db.getProjectById(escrow.projectId);
    db.updateProject(escrow.projectId, { status: 'completed' });

    // Update freelancer's completed projects count
    const freelancer = db.findUserById(escrow.freelancerId);
    db.updateUser(escrow.freelancerId, { 
      completedProjects: freelancer.completedProjects + 1 
    });

    // Add project to freelancer's portfolio
    db.addToPortfolio({
      freelancerId: escrow.freelancerId,
      projectId: escrow.projectId,
      title: project.title,
      description: project.description,
      amount: escrow.amount
    });

    res.json({ 
      message: 'Payment released successfully', 
      escrow: updatedEscrow 
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Request refund (in case of disputes - simplified)
router.post('/:escrowId/refund', authenticateToken, (req, res) => {
  try {
    const escrow = db.escrows.find(e => e.id === req.params.escrowId);
    if (!escrow) {
      return res.status(404).json({ message: 'Escrow not found' });
    }

    // Only client can request refund
    if (escrow.clientId !== req.user.userId) {
      return res.status(403).json({ message: 'Only the client can request a refund' });
    }

    if (escrow.status !== 'held') {
      return res.status(400).json({ message: 'Payment has already been processed' });
    }

    // Update escrow status
    const updatedEscrow = db.updateEscrow(req.params.escrowId, { 
      status: 'refunded',
      refundedAt: new Date()
    });

    // Update project status
    db.updateProject(escrow.projectId, { status: 'cancelled' });

    res.json({ 
      message: 'Refund processed successfully', 
      escrow: updatedEscrow 
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;
