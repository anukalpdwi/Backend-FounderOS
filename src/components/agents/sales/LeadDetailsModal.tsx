import React from 'react';
import { Lead } from '@/types';
import Modal from '@/components/common/Modal';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { format } from 'date-fns';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

interface LeadDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  lead: Lead | null;
}

const LeadDetailsModal: React.FC<LeadDetailsModalProps> = ({ isOpen, onClose, lead }) => {
  if (!lead) return null;

  const getStatusBadgeClass = (status: Lead['status']) => {
    switch (status) {
      case 'new': return 'bg-blue-500/20 text-blue-300';
      case 'contacted': return 'bg-yellow-500/20 text-yellow-300';
      case 'qualified': return 'bg-green-500/20 text-green-300';
      case 'meeting_booked': return 'bg-purple-500/20 text-purple-300';
      default: return 'bg-muted text-muted-foreground'; // Fallback to muted
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`Lead Details: ${lead.company_name}`}>
      <div className="space-y-4 text-muted-foreground"> {/* Updated text color */}
        <p><strong className="text-foreground">Contact Name:</strong> {lead.contact_name}</p> {/* Updated strong text color */}
        <p><strong className="text-foreground">Email:</strong> {lead.email}</p> {/* Updated strong text color */}
        <p><strong className="text-foreground">Industry:</strong> {lead.industry}</p> {/* Updated strong text color */}
        <p>
          <strong className="text-foreground">Status:</strong>{' '} {/* Updated strong text color */}
          <Badge className={cn("text-xs font-normal", getStatusBadgeClass(lead.status))}>
            {lead.status.replace(/_/g, ' ').replace(/\b\w/g, char => char.toUpperCase())}
          </Badge>
        </p>
        <p><strong className="text-foreground">Lead Score:</strong> {lead.lead_score}</p> {/* Updated strong text color */}
        <p><strong className="text-foreground">Created At:</strong> {format(lead.created_at, 'MMM dd, yyyy HH:mm')}</p> {/* Updated strong text color */}
      </div>
    </Modal>
  );
};

export default LeadDetailsModal;