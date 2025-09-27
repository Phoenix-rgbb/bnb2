import React, { memo } from 'react';
import { Card } from '../ui';

// Memoized card component for project listings
const MemoizedProjectCard = memo(({ 
  project, 
  onView, 
  onBid, 
  currentUser 
}) => {
  return (
    <Card hover className="h-full">
      <Card.Header>
        <Card.Title>{project.title}</Card.Title>
        <Card.Description>
          Budget: ${project.budget} • Deadline: {new Date(project.deadline).toLocaleDateString()}
        </Card.Description>
      </Card.Header>
      
      <Card.Content>
        <p className="text-gray-600 mb-4 line-clamp-3">
          {project.description}
        </p>
        
        <div className="flex flex-wrap gap-2 mb-4">
          {project.skills?.slice(0, 3).map((skill, index) => (
            <span 
              key={index}
              className="px-2 py-1 bg-primary-100 text-primary-800 text-xs rounded-full"
            >
              {skill}
            </span>
          ))}
          {project.skills?.length > 3 && (
            <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full">
              +{project.skills.length - 3} more
            </span>
          )}
        </div>
      </Card.Content>
      
      <Card.Footer>
        <div className="flex justify-between items-center">
          <span className="text-sm text-gray-500">
            {project.bids?.length || 0} bids
          </span>
          <div className="space-x-2">
            <button
              onClick={() => onView(project.id)}
              className="text-primary-600 hover:text-primary-700 text-sm font-medium"
            >
              View Details
            </button>
            {currentUser?.role === 'freelancer' && project.status === 'open' && (
              <button
                onClick={() => onBid(project.id)}
                className="bg-primary-600 hover:bg-primary-700 text-white px-3 py-1 rounded text-sm font-medium"
              >
                Bid Now
              </button>
            )}
          </div>
        </div>
      </Card.Footer>
    </Card>
  );
}, (prevProps, nextProps) => {
  // Custom comparison function for better performance
  return (
    prevProps.project.id === nextProps.project.id &&
    prevProps.project.title === nextProps.project.title &&
    prevProps.project.budget === nextProps.project.budget &&
    prevProps.project.status === nextProps.project.status &&
    prevProps.project.bids?.length === nextProps.project.bids?.length &&
    prevProps.currentUser?.id === nextProps.currentUser?.id
  );
});

MemoizedProjectCard.displayName = 'MemoizedProjectCard';

export default MemoizedProjectCard;
