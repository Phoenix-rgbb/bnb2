import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';
import { toast } from 'react-toastify';
import { 
  Calendar, DollarSign, User, Clock, MapPin, Star, 
  MessageCircle, Send, CheckCircle, AlertCircle 
} from 'lucide-react';

const ProjectDetail = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [project, setProject] = useState(null);
  const [bids, setBids] = useState([]);
  const [loading, setLoading] = useState(true);
  const [bidLoading, setBidLoading] = useState(false);
  const [showBidForm, setShowBidForm] = useState(false);
  const [bidForm, setBidForm] = useState({
    proposal: '',
    price: ''
  });
  const [escrow, setEscrow] = useState(null);

  useEffect(() => {
    fetchProjectDetails();
  }, [id]);

  const fetchProjectDetails = async () => {
    try {
      const projectResponse = await axios.get(`/api/projects/${id}`);
      setProject(projectResponse.data);

      // Fetch bids if user is the project owner
      if (user && projectResponse.data.clientId === user.id) {
        const bidsResponse = await axios.get(`/api/bids/project/${id}`);
        setBids(bidsResponse.data);
      }

      // Fetch escrow if project is in progress
      if (projectResponse.data.status === 'in_progress') {
        try {
          const escrowResponse = await axios.get(`/api/escrow/project/${id}`);
          setEscrow(escrowResponse.data);
        } catch (error) {
          // Escrow might not exist yet
        }
      }
    } catch (error) {
      console.error('Error fetching project details:', error);
      toast.error('Failed to load project details');
    } finally {
      setLoading(false);
    }
  };

  const handleBidSubmit = async (e) => {
    e.preventDefault();
    
    if (!user) {
      toast.error('Please login to submit a bid');
      navigate('/login');
      return;
    }

    if (user.role !== 'freelancer') {
      toast.error('Only freelancers can submit bids');
      return;
    }

    setBidLoading(true);

    try {
      await axios.post('/api/bids', {
        projectId: id,
        proposal: bidForm.proposal,
        price: parseFloat(bidForm.price)
      });

      toast.success('Bid submitted successfully!');
      setShowBidForm(false);
      setBidForm({ proposal: '', price: '' });
      fetchProjectDetails(); // Refresh to show updated bid count
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to submit bid';
      toast.error(message);
    } finally {
      setBidLoading(false);
    }
  };

  const handleAcceptBid = async (bidId) => {
    try {
      await axios.post(`/api/bids/${bidId}/accept`);
      toast.success('Bid accepted successfully!');
      fetchProjectDetails();
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to accept bid';
      toast.error(message);
    }
  };

  const handleReleasePayment = async () => {
    try {
      await axios.post(`/api/escrow/${escrow.id}/release`);
      toast.success('Payment released successfully!');
      fetchProjectDetails();
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to release payment';
      toast.error(message);
    }
  };

  const getStatusBadge = (status) => {
    const badges = {
      open: 'badge badge-success',
      in_progress: 'badge badge-warning',
      completed: 'badge badge-info',
      cancelled: 'badge badge-error'
    };
    return badges[status] || 'badge';
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const timeAgo = (dateString) => {
    const now = new Date();
    const date = new Date(dateString);
    const diffInHours = Math.floor((now - date) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return 'Just now';
    if (diffInHours < 24) return `${diffInHours}h ago`;
    
    const diffInDays = Math.floor(diffInHours / 24);
    if (diffInDays < 7) return `${diffInDays}d ago`;
    
    const diffInWeeks = Math.floor(diffInDays / 7);
    return `${diffInWeeks}w ago`;
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-bold text-gray-900">Project not found</h2>
        <p className="text-gray-600 mt-2">The project you're looking for doesn't exist.</p>
      </div>
    );
  }

  const isOwner = user && project.clientId === user.id;
  const canBid = user && user.role === 'freelancer' && project.status === 'open';

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Project Header */}
      <div className="card">
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between">
          <div className="flex-1">
            <div className="flex items-center space-x-3 mb-4">
              <h1 className="text-3xl font-bold text-gray-900">{project.title}</h1>
              <span className={getStatusBadge(project.status)}>
                {project.status.replace('_', ' ')}
              </span>
            </div>
            
            <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600 mb-4">
              <div className="flex items-center">
                <Calendar className="w-4 h-4 mr-1" />
                <span>Posted {timeAgo(project.createdAt)}</span>
              </div>
              
              {project.deadline && (
                <div className="flex items-center">
                  <Clock className="w-4 h-4 mr-1" />
                  <span>Deadline: {formatDate(project.deadline)}</span>
                </div>
              )}
              
              <div className="flex items-center">
                <MapPin className="w-4 h-4 mr-1" />
                <span>Campus Project</span>
              </div>
            </div>
          </div>
          
          <div className="lg:text-right">
            <div className="text-3xl font-bold text-primary-600 mb-2">
              ₹{project.budget.toLocaleString()}
            </div>
            <div className="text-sm text-gray-600">
              Project Budget
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Description */}
          <div className="card">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Project Description</h2>
            <div className="prose prose-gray max-w-none">
              <p className="whitespace-pre-wrap">{project.description}</p>
            </div>
          </div>

          {/* Skills Required */}
          {project.skills && project.skills.length > 0 && (
            <div className="card">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Skills Required</h2>
              <div className="flex flex-wrap gap-2">
                {project.skills.map((skill, index) => (
                  <span key={index} className="badge badge-info">
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Bid Form for Freelancers */}
          {canBid && (
            <div className="card">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-semibold text-gray-900">Submit Your Bid</h2>
                {!showBidForm && (
                  <button
                    onClick={() => setShowBidForm(true)}
                    className="btn-primary"
                  >
                    Place Bid
                  </button>
                )}
              </div>
              
              {showBidForm && (
                <form onSubmit={handleBidSubmit} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Your Proposal
                    </label>
                    <textarea
                      required
                      rows={4}
                      value={bidForm.proposal}
                      onChange={(e) => setBidForm({...bidForm, proposal: e.target.value})}
                      className="input-field resize-none"
                      placeholder="Explain why you're the best fit for this project..."
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Your Price (₹)
                    </label>
                    <input
                      type="number"
                      required
                      min="1"
                      value={bidForm.price}
                      onChange={(e) => setBidForm({...bidForm, price: e.target.value})}
                      className="input-field"
                      placeholder="Enter your bid amount"
                    />
                  </div>
                  
                  <div className="flex space-x-3">
                    <button
                      type="submit"
                      disabled={bidLoading}
                      className="btn-primary disabled:opacity-50"
                    >
                      {bidLoading ? 'Submitting...' : 'Submit Bid'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowBidForm(false)}
                      className="btn-secondary"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}

          {/* Bids Section for Project Owner */}
          {isOwner && bids.length > 0 && (
            <div className="card">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">
                Received Bids ({bids.length})
              </h2>
              <div className="space-y-4">
                {bids.map((bid) => (
                  <div key={bid.id} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex justify-between items-start mb-3">
                      <div className="flex items-center space-x-3">
                        <div className="bg-primary-100 p-2 rounded-full">
                          <User className="w-5 h-5 text-primary-600" />
                        </div>
                        <div>
                          <h4 className="font-medium text-gray-900">{bid.freelancer.name}</h4>
                          <div className="flex items-center text-sm text-gray-600">
                            <Star className="w-4 h-4 mr-1 text-yellow-400" />
                            <span>{bid.freelancer.rating}/5</span>
                            <span className="mx-2">•</span>
                            <span>{bid.freelancer.completedProjects || 0} projects</span>
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-xl font-bold text-primary-600">
                          ₹{bid.price.toLocaleString()}
                        </div>
                        <div className="text-sm text-gray-500">
                          {timeAgo(bid.createdAt)}
                        </div>
                      </div>
                    </div>
                    
                    <p className="text-gray-700 mb-3">{bid.proposal}</p>
                    
                    {project.status === 'open' && (
                      <div className="flex space-x-3">
                        <button
                          onClick={() => handleAcceptBid(bid.id)}
                          className="btn-primary"
                        >
                          Accept Bid
                        </button>
                        <button className="btn-outline">
                          Message Freelancer
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Project Progress for In-Progress Projects */}
          {project.status === 'in_progress' && escrow && (
            <div className="card">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Project Progress</h2>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-yellow-50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <AlertCircle className="w-6 h-6 text-yellow-600" />
                    <div>
                      <h4 className="font-medium text-yellow-900">Payment in Escrow</h4>
                      <p className="text-sm text-yellow-700">
                        ₹{escrow.amount.toLocaleString()} is being held securely
                      </p>
                    </div>
                  </div>
                  {isOwner && (
                    <button
                      onClick={handleReleasePayment}
                      className="btn-primary"
                    >
                      Release Payment
                    </button>
                  )}
                </div>
                
                <div className="flex justify-center">
                  <button className="btn-outline flex items-center space-x-2">
                    <MessageCircle className="w-5 h-5" />
                    <span>Chat with {isOwner ? 'Freelancer' : 'Client'}</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Client Info */}
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">About the Client</h3>
            <div className="flex items-center space-x-3 mb-4">
              <div className="bg-primary-100 p-3 rounded-full">
                <User className="w-6 h-6 text-primary-600" />
              </div>
              <div>
                <h4 className="font-medium text-gray-900">Client</h4>
                <div className="flex items-center text-sm text-gray-600">
                  <Star className="w-4 h-4 mr-1 text-yellow-400" />
                  <span>5.0/5 rating</span>
                </div>
              </div>
            </div>
            <p className="text-sm text-gray-600 mb-4">
              Active campus client looking for quality work from talented students.
            </p>
            {!isOwner && (
              <button className="btn-outline w-full flex items-center justify-center space-x-2">
                <MessageCircle className="w-4 h-4" />
                <span>Contact Client</span>
              </button>
            )}
          </div>

          {/* Project Stats */}
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Project Stats</h3>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-600">Status</span>
                <span className={getStatusBadge(project.status)}>
                  {project.status.replace('_', ' ')}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Budget</span>
                <span className="font-medium">₹{project.budget.toLocaleString()}</span>
              </div>
              {project.deadline && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Deadline</span>
                  <span className="font-medium">{formatDate(project.deadline)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-gray-600">Posted</span>
                <span className="font-medium">{timeAgo(project.createdAt)}</span>
              </div>
            </div>
          </div>

          {/* Similar Projects */}
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Similar Projects</h3>
            <div className="space-y-3">
              <div className="p-3 border border-gray-200 rounded-lg">
                <h4 className="font-medium text-gray-900 text-sm">Website Redesign</h4>
                <p className="text-xs text-gray-600 mt-1">₹8,000 • 2 days ago</p>
              </div>
              <div className="p-3 border border-gray-200 rounded-lg">
                <h4 className="font-medium text-gray-900 text-sm">Mobile App UI</h4>
                <p className="text-xs text-gray-600 mt-1">₹12,000 • 5 days ago</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProjectDetail;
