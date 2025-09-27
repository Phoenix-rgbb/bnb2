import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';
import { Briefcase, DollarSign, Star, MessageCircle, Plus, Clock, CheckCircle, AlertCircle } from 'lucide-react';

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalProjects: 0,
    activeProjects: 0,
    completedProjects: 0,
    totalEarnings: 0,
    averageRating: 0
  });
  const [recentProjects, setRecentProjects] = useState([]);
  const [recentBids, setRecentBids] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, [user]);

  const fetchDashboardData = async () => {
    try {
      if (user.role === 'client') {
        // Fetch client's projects
        const projectsResponse = await axios.get(`/api/projects/client/${user.id}`);
        const projects = projectsResponse.data;
        
        setRecentProjects(projects.slice(0, 5));
        setStats({
          totalProjects: projects.length,
          activeProjects: projects.filter(p => p.status === 'in_progress').length,
          completedProjects: projects.filter(p => p.status === 'completed').length,
          totalEarnings: 0, // Clients don't have earnings
          averageRating: user.rating || 0
        });
      } else {
        // Fetch freelancer's bids
        const bidsResponse = await axios.get(`/api/bids/freelancer/${user.id}`);
        const bids = bidsResponse.data;
        
        setRecentBids(bids.slice(0, 5));
        
        const acceptedBids = bids.filter(b => b.status === 'accepted');
        const completedBids = bids.filter(b => b.project?.status === 'completed');
        const totalEarnings = completedBids.reduce((sum, bid) => sum + bid.price, 0);
        
        setStats({
          totalProjects: acceptedBids.length,
          activeProjects: acceptedBids.filter(b => b.project?.status === 'in_progress').length,
          completedProjects: completedBids.length,
          totalEarnings,
          averageRating: user.rating || 0
        });
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    const badges = {
      open: 'badge badge-info',
      in_progress: 'badge badge-warning',
      completed: 'badge badge-success',
      cancelled: 'badge badge-error'
    };
    return badges[status] || 'badge';
  };

  const getBidStatusBadge = (status) => {
    const badges = {
      pending: 'badge badge-warning',
      accepted: 'badge badge-success',
      rejected: 'badge badge-error'
    };
    return badges[status] || 'badge';
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Welcome Header */}
      <div className="bg-gradient-to-r from-primary-600 to-primary-700 text-white rounded-lg p-6">
        <h1 className="text-3xl font-bold mb-2">
          Welcome back, {user.name}!
        </h1>
        <p className="text-primary-100">
          {user.role === 'client' 
            ? 'Manage your projects and find talented freelancers' 
            : 'Track your bids and grow your freelance career'
          }
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">
                {user.role === 'client' ? 'Total Projects' : 'Active Projects'}
              </p>
              <p className="text-2xl font-bold text-gray-900">{stats.totalProjects}</p>
            </div>
            <div className="bg-primary-100 p-3 rounded-full">
              <Briefcase className="w-6 h-6 text-primary-600" />
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">In Progress</p>
              <p className="text-2xl font-bold text-gray-900">{stats.activeProjects}</p>
            </div>
            <div className="bg-yellow-100 p-3 rounded-full">
              <Clock className="w-6 h-6 text-yellow-600" />
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Completed</p>
              <p className="text-2xl font-bold text-gray-900">{stats.completedProjects}</p>
            </div>
            <div className="bg-green-100 p-3 rounded-full">
              <CheckCircle className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">
                {user.role === 'client' ? 'Rating' : 'Total Earnings'}
              </p>
              <p className="text-2xl font-bold text-gray-900">
                {user.role === 'client' 
                  ? `${stats.averageRating}/5` 
                  : `₹${stats.totalEarnings.toLocaleString()}`
                }
              </p>
            </div>
            <div className="bg-purple-100 p-3 rounded-full">
              {user.role === 'client' ? (
                <Star className="w-6 h-6 text-purple-600" />
              ) : (
                <DollarSign className="w-6 h-6 text-purple-600" />
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="card">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {user.role === 'client' ? (
            <>
              <Link to="/create-project" className="btn-primary flex items-center justify-center space-x-2">
                <Plus size={20} />
                <span>Post New Project</span>
              </Link>
              <Link to="/projects" className="btn-outline flex items-center justify-center space-x-2">
                <Briefcase size={20} />
                <span>Browse Projects</span>
              </Link>
              <Link to="/chat" className="btn-secondary flex items-center justify-center space-x-2">
                <MessageCircle size={20} />
                <span>Messages</span>
              </Link>
            </>
          ) : (
            <>
              <Link to="/projects" className="btn-primary flex items-center justify-center space-x-2">
                <Briefcase size={20} />
                <span>Find Projects</span>
              </Link>
              <Link to="/my-bids" className="btn-outline flex items-center justify-center space-x-2">
                <AlertCircle size={20} />
                <span>My Bids</span>
              </Link>
              <Link to="/chat" className="btn-secondary flex items-center justify-center space-x-2">
                <MessageCircle size={20} />
                <span>Messages</span>
              </Link>
            </>
          )}
        </div>
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {user.role === 'client' ? (
          <div className="card">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Recent Projects</h2>
            {recentProjects.length > 0 ? (
              <div className="space-y-4">
                {recentProjects.map((project) => (
                  <div key={project.id} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="font-medium text-gray-900">{project.title}</h3>
                      <span className={getStatusBadge(project.status)}>
                        {project.status.replace('_', ' ')}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 mb-2">₹{project.budget.toLocaleString()}</p>
                    <Link
                      to={`/projects/${project.id}`}
                      className="text-primary-600 hover:text-primary-700 text-sm font-medium"
                    >
                      View Details →
                    </Link>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500">No projects yet. Create your first project!</p>
            )}
          </div>
        ) : (
          <div className="card">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Recent Bids</h2>
            {recentBids.length > 0 ? (
              <div className="space-y-4">
                {recentBids.map((bid) => (
                  <div key={bid.id} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="font-medium text-gray-900">{bid.project?.title}</h3>
                      <span className={getBidStatusBadge(bid.status)}>
                        {bid.status}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 mb-2">Your bid: ₹{bid.price.toLocaleString()}</p>
                    <Link
                      to={`/projects/${bid.projectId}`}
                      className="text-primary-600 hover:text-primary-700 text-sm font-medium"
                    >
                      View Project →
                    </Link>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500">No bids yet. Start bidding on projects!</p>
            )}
          </div>
        )}

        {/* Profile Summary */}
        <div className="card">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Profile Summary</h2>
          <div className="space-y-4">
            <div className="flex items-center space-x-3">
              <div className="bg-primary-100 p-2 rounded-full">
                <Star className="w-5 h-5 text-primary-600" />
              </div>
              <div>
                <p className="font-medium text-gray-900">Rating</p>
                <p className="text-sm text-gray-600">{user.rating}/5 stars</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-3">
              <div className="bg-green-100 p-2 rounded-full">
                <CheckCircle className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <p className="font-medium text-gray-900">Completed Projects</p>
                <p className="text-sm text-gray-600">{user.completedProjects || 0} projects</p>
              </div>
            </div>

            {user.role === 'freelancer' && user.skills && (
              <div>
                <p className="font-medium text-gray-900 mb-2">Skills</p>
                <div className="flex flex-wrap gap-2">
                  {user.skills.map((skill, index) => (
                    <span key={index} className="badge badge-info">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <Link
              to={`/profile/${user.id}`}
              className="btn-outline w-full text-center"
            >
              View Full Profile
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
