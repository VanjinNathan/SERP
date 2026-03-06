import { Incident } from './types';

export const getSeverityColor = (severity: string) => {
  switch (severity?.toLowerCase()) {
    case 'critical': return 'bg-red-500';
    case 'high': return 'bg-orange-500';
    case 'medium': return 'bg-yellow-500';
    case 'low': return 'bg-green-500';
    default: return 'bg-blue-500';
  }
};

export const getStatusColor = (status: string) => {
  switch (status?.toLowerCase()) {
    case 'pending': return 'text-yellow-400 border-yellow-400/30 bg-yellow-400/10';
    case 'assigned': return 'text-blue-400 border-blue-400/30 bg-blue-400/10';
    case 'in progress': return 'text-purple-400 border-purple-400/30 bg-purple-400/10';
    case 'resolved': return 'text-green-400 border-green-400/30 bg-green-400/10';
    default: return 'text-gray-400 border-gray-400/30 bg-gray-400/10';
  }
};
