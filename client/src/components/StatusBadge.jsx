import React from 'react';
import { STATUS_STYLES } from '../utils/constants';

const StatusBadge = ({ status }) => {
  const config = STATUS_STYLES[status] || STATUS_STYLES.Submitted;

  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border ${config.badge}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full mr-1.5 ${config.dot}`} />
      <span>{status}</span>
    </span>
  );
};

export default StatusBadge;
