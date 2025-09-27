const express = require('express');
const db = require('../database/db');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Submit a review
router.post('/', authenticateToken, (req, res) => {
  try {
    const { revieweeId, projectId, rating, comment } = req.body;

    // Validate rating
    if (rating < 1 || rating > 5) {
      return res.status(400).json({ message: 'Rating must be between 1 and 5' });
    }

    // Check if project exists and is completed
    const project = db.getProjectById(projectId);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    if (project.status !== 'completed') {
      return res.status(400).json({ message: 'Can only review completed projects' });
    }

    // Check if user is involved in the project
    if (project.clientId !== req.user.userId && project.assignedFreelancerId !== req.user.userId) {
      return res.status(403).json({ message: 'Not authorized to review this project' });
    }

    // Check if review already exists
    const existingReview = db.reviews.find(r => 
      r.projectId === projectId && r.reviewerId === req.user.userId
    );
    if (existingReview) {
      return res.status(400).json({ message: 'Review already submitted for this project' });
    }

    const review = db.createReview({
      reviewerId: req.user.userId,
      revieweeId,
      projectId,
      rating,
      comment
    });

    // Update reviewee's rating
    const revieweeReviews = db.getReviewsByUserId(revieweeId);
    const totalRating = revieweeReviews.reduce((sum, r) => sum + r.rating, 0);
    const averageRating = totalRating / revieweeReviews.length;

    db.updateUser(revieweeId, { rating: Math.round(averageRating * 10) / 10 });

    res.status(201).json(review);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get reviews for a user
router.get('/user/:userId', (req, res) => {
  try {
    const reviews = db.getReviewsByUserId(req.params.userId);
    
    // Populate reviewer information
    const reviewsWithReviewers = reviews.map(review => {
      const reviewer = db.findUserById(review.reviewerId);
      const { password, ...reviewerWithoutPassword } = reviewer;
      return {
        ...review,
        reviewer: reviewerWithoutPassword
      };
    });

    res.json(reviewsWithReviewers);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get review for a specific project
router.get('/project/:projectId', authenticateToken, (req, res) => {
  try {
    const project = db.getProjectById(req.params.projectId);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    // Check if user is involved in the project
    if (project.clientId !== req.user.userId && project.assignedFreelancerId !== req.user.userId) {
      return res.status(403).json({ message: 'Not authorized to view reviews for this project' });
    }

    const reviews = db.reviews.filter(r => r.projectId === req.params.projectId);
    
    // Populate reviewer information
    const reviewsWithReviewers = reviews.map(review => {
      const reviewer = db.findUserById(review.reviewerId);
      const { password, ...reviewerWithoutPassword } = reviewer;
      return {
        ...review,
        reviewer: reviewerWithoutPassword
      };
    });

    res.json(reviewsWithReviewers);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;
