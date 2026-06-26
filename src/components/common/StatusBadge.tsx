import React from 'react';
import { cn } from '@/lib/utils';
import type { AppointmentStatus, DoctorStatus } from '@/types';
import { APPOINTMENT_STATUS_MAP, DOCTOR_STATUS_MAP } from '@/types';

interface StatusBadgeProps {
  status: AppointmentStatus | DoctorStatus;
  type: 'appointment' | 'doctor';
  className?: string;
}

const StatusBadge: React.FC<StatusBadgeProps> = ({ status, type, className }) => {
  const map = type === 'appointment' ? APPOINTMENT_STATUS_MAP : DOCTOR_STATUS_MAP;
  const config = (map as Record<string, { label: string; color: string }>)[status];
  if (!config) return null;

  return (
    <span className={cn(
      'inline-flex items-center px-2 py-0.5 text-xs border rounded-sm font-medium',
      config.color,
      className
    )}>
      {config.label}
    </span>
  );
};

export default StatusBadge;
