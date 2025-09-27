import { useCallback, useMemo } from 'react';

// Custom hook for optimized event handlers
export const useOptimizedHandlers = (dependencies = {}) => {
  const {
    onView,
    onEdit,
    onDelete,
    onBid,
    onAccept,
    onReject,
    navigate,
    ...otherDeps
  } = dependencies;

  const handleView = useCallback((id) => {
    if (onView) {
      onView(id);
    } else if (navigate) {
      navigate(`/projects/${id}`);
    }
  }, [onView, navigate]);

  const handleEdit = useCallback((id) => {
    if (onEdit) {
      onEdit(id);
    } else if (navigate) {
      navigate(`/projects/${id}/edit`);
    }
  }, [onEdit, navigate]);

  const handleDelete = useCallback((id) => {
    if (onDelete && window.confirm('Are you sure you want to delete this item?')) {
      onDelete(id);
    }
  }, [onDelete]);

  const handleBid = useCallback((projectId) => {
    if (onBid) {
      onBid(projectId);
    }
  }, [onBid]);

  const handleAccept = useCallback((bidId) => {
    if (onAccept && window.confirm('Are you sure you want to accept this bid?')) {
      onAccept(bidId);
    }
  }, [onAccept]);

  const handleReject = useCallback((bidId) => {
    if (onReject && window.confirm('Are you sure you want to reject this bid?')) {
      onReject(bidId);
    }
  }, [onReject]);

  return useMemo(() => ({
    handleView,
    handleEdit,
    handleDelete,
    handleBid,
    handleAccept,
    handleReject,
  }), [handleView, handleEdit, handleDelete, handleBid, handleAccept, handleReject]);
};

// Hook for optimized search and filter functions
export const useOptimizedSearch = (data, searchTerm, filters = {}) => {
  const filteredData = useMemo(() => {
    if (!data) return [];

    let result = [...data];

    // Apply search term
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      result = result.filter(item => 
        item.title?.toLowerCase().includes(term) ||
        item.description?.toLowerCase().includes(term) ||
        item.skills?.some(skill => skill.toLowerCase().includes(term))
      );
    }

    // Apply filters
    Object.entries(filters).forEach(([key, value]) => {
      if (value && value !== 'all') {
        result = result.filter(item => {
          if (key === 'budget') {
            const [min, max] = value.split('-').map(Number);
            return item.budget >= min && (max ? item.budget <= max : true);
          }
          return item[key] === value;
        });
      }
    });

    return result;
  }, [data, searchTerm, filters]);

  return filteredData;
};

// Hook for optimized pagination
export const useOptimizedPagination = (data, pageSize = 10) => {
  const [currentPage, setCurrentPage] = useState(1);

  const paginatedData = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    return data.slice(startIndex, endIndex);
  }, [data, currentPage, pageSize]);

  const totalPages = useMemo(() => {
    return Math.ceil(data.length / pageSize);
  }, [data.length, pageSize]);

  const goToPage = useCallback((page) => {
    setCurrentPage(Math.max(1, Math.min(page, totalPages)));
  }, [totalPages]);

  const goToNextPage = useCallback(() => {
    setCurrentPage(prev => Math.min(prev + 1, totalPages));
  }, [totalPages]);

  const goToPrevPage = useCallback(() => {
    setCurrentPage(prev => Math.max(prev - 1, 1));
  }, []);

  return {
    currentPage,
    totalPages,
    paginatedData,
    goToPage,
    goToNextPage,
    goToPrevPage,
    hasNextPage: currentPage < totalPages,
    hasPrevPage: currentPage > 1,
  };
};
