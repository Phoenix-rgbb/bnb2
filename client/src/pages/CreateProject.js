import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';
import { toast } from 'react-toastify';
import { Plus, X, Calendar, DollarSign, FileText, Tag } from 'lucide-react';

const CreateProject = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    budget: '',
    deadline: '',
    skills: []
  });
  const [skillInput, setSkillInput] = useState('');

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const addSkill = () => {
    if (skillInput.trim() && !formData.skills.includes(skillInput.trim())) {
      setFormData({
        ...formData,
        skills: [...formData.skills, skillInput.trim()]
      });
      setSkillInput('');
    }
  };

  const removeSkill = (skillToRemove) => {
    setFormData({
      ...formData,
      skills: formData.skills.filter(skill => skill !== skillToRemove)
    });
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addSkill();
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (user.role !== 'client') {
      toast.error('Only clients can create projects');
      return;
    }

    setLoading(true);

    try {
      const projectData = {
        ...formData,
        budget: parseFloat(formData.budget)
      };

      const response = await axios.post('/api/projects', projectData);
      
      toast.success('Project created successfully!');
      navigate(`/projects/${response.data.id}`);
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to create project';
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const suggestedSkills = [
    'Web Development', 'Mobile App Development', 'Graphic Design', 'Content Writing',
    'Digital Marketing', 'Data Analysis', 'UI/UX Design', 'Video Editing',
    'Photography', 'Social Media Management', 'SEO', 'Copywriting'
  ];

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Create New Project</h1>
        <p className="text-gray-600 mt-2">
          Post your project and connect with talented student freelancers
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        <div className="card">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">Project Details</h2>
          
          <div className="space-y-6">
            {/* Title */}
            <div>
              <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-2">
                Project Title *
              </label>
              <div className="relative">
                <FileText className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  id="title"
                  name="title"
                  required
                  value={formData.title}
                  onChange={handleChange}
                  className="input-field pl-10"
                  placeholder="e.g., Design a mobile app for campus events"
                />
              </div>
            </div>

            {/* Description */}
            <div>
              <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-2">
                Project Description *
              </label>
              <textarea
                id="description"
                name="description"
                required
                rows={6}
                value={formData.description}
                onChange={handleChange}
                className="input-field resize-none"
                placeholder="Describe your project in detail. Include requirements, expectations, and any specific guidelines..."
              />
              <p className="text-sm text-gray-500 mt-1">
                Minimum 50 characters. Be specific about your requirements.
              </p>
            </div>

            {/* Budget and Deadline */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label htmlFor="budget" className="block text-sm font-medium text-gray-700 mb-2">
                  Budget (₹) *
                </label>
                <div className="relative">
                  <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    type="number"
                    id="budget"
                    name="budget"
                    required
                    min="100"
                    value={formData.budget}
                    onChange={handleChange}
                    className="input-field pl-10"
                    placeholder="5000"
                  />
                </div>
                <p className="text-sm text-gray-500 mt-1">
                  Set a competitive budget to attract quality freelancers
                </p>
              </div>

              <div>
                <label htmlFor="deadline" className="block text-sm font-medium text-gray-700 mb-2">
                  Deadline
                </label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    type="date"
                    id="deadline"
                    name="deadline"
                    value={formData.deadline}
                    onChange={handleChange}
                    className="input-field pl-10"
                    min={new Date().toISOString().split('T')[0]}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Skills Section */}
        <div className="card">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">Required Skills</h2>
          
          <div className="space-y-4">
            <div>
              <label htmlFor="skillInput" className="block text-sm font-medium text-gray-700 mb-2">
                Add Skills
              </label>
              <div className="flex space-x-2">
                <div className="relative flex-1">
                  <Tag className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    type="text"
                    id="skillInput"
                    value={skillInput}
                    onChange={(e) => setSkillInput(e.target.value)}
                    onKeyPress={handleKeyPress}
                    className="input-field pl-10"
                    placeholder="e.g., React, Node.js, Graphic Design"
                  />
                </div>
                <button
                  type="button"
                  onClick={addSkill}
                  className="btn-primary flex items-center space-x-1"
                >
                  <Plus size={16} />
                  <span>Add</span>
                </button>
              </div>
            </div>

            {/* Selected Skills */}
            {formData.skills.length > 0 && (
              <div>
                <p className="text-sm font-medium text-gray-700 mb-2">Selected Skills:</p>
                <div className="flex flex-wrap gap-2">
                  {formData.skills.map((skill, index) => (
                    <span
                      key={index}
                      className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-primary-100 text-primary-800"
                    >
                      {skill}
                      <button
                        type="button"
                        onClick={() => removeSkill(skill)}
                        className="ml-2 text-primary-600 hover:text-primary-800"
                      >
                        <X size={14} />
                      </button>
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Suggested Skills */}
            <div>
              <p className="text-sm font-medium text-gray-700 mb-2">Suggested Skills:</p>
              <div className="flex flex-wrap gap-2">
                {suggestedSkills
                  .filter(skill => !formData.skills.includes(skill))
                  .slice(0, 8)
                  .map((skill, index) => (
                    <button
                      key={index}
                      type="button"
                      onClick={() => {
                        setFormData({
                          ...formData,
                          skills: [...formData.skills, skill]
                        });
                      }}
                      className="px-3 py-1 rounded-full text-sm bg-gray-100 text-gray-700 hover:bg-gray-200 transition-colors"
                    >
                      + {skill}
                    </button>
                  ))}
              </div>
            </div>
          </div>
        </div>

        {/* Project Guidelines */}
        <div className="card bg-blue-50 border-blue-200">
          <h3 className="text-lg font-semibold text-blue-900 mb-3">
            Tips for a Successful Project
          </h3>
          <ul className="space-y-2 text-sm text-blue-800">
            <li>• Be clear and specific about your requirements</li>
            <li>• Set a realistic budget and timeline</li>
            <li>• Include relevant skills to attract the right freelancers</li>
            <li>• Respond promptly to freelancer questions</li>
            <li>• Provide feedback during the project to ensure quality</li>
          </ul>
        </div>

        {/* Submit Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-end">
          <button
            type="button"
            onClick={() => navigate('/dashboard')}
            className="btn-secondary"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Creating Project...' : 'Create Project'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreateProject;
