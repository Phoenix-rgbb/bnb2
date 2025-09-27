const express = require('express');
const db = require('../database/db');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Get all projects
router.get('/', (req, res) => {
  try {
    const projects = db.getAllProjects();
    res.json(projects);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get project by ID
router.get('/:id', (req, res) => {
  try {
    const project = db.getProjectById(req.params.id);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }
    res.json(project);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Create new project
router.post('/', authenticateToken, (req, res) => {
  try {
    if (req.user.role !== 'client') {
      return res.status(403).json({ message: 'Only clients can create projects' });
    }

    const { title, description, budget, deadline, skills } = req.body;
    const project = db.createProject({
      title,
      description,
      budget,
      deadline,
      skills: skills || [],
      clientId: req.user.userId
    });

    res.status(201).json(project);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Update project
router.put('/:id', authenticateToken, (req, res) => {
  try {
    const project = db.getProjectById(req.params.id);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    if (project.clientId !== req.user.userId) {
      return res.status(403).json({ message: 'Not authorized to update this project' });
    }

    const updatedProject = db.updateProject(req.params.id, req.body);
    res.json(updatedProject);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get projects by client
router.get('/client/:clientId', (req, res) => {
  try {
    const projects = db.getProjectsByClientId(req.params.clientId);
    res.json(projects);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;
