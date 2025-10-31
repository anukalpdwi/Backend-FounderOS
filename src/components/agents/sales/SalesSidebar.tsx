import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Mail, Phone, Clock, List, Eye, Pause, StopCircle, Download, Trash2 } from 'lucide-react';
import { Campaign, GeneratedLead } from '@/types';
import { cn } from '@/lib/utils';
import { formatDistanceToNow } from 'date-fns';
import { ScrollArea } from '@/components/ui/scroll-area';
import { showSuccess } from '@/utils/toast';

interface SalesSidebarProps {
  activeCampaigns: Campaign[];
  leadLists: { name: string; leads: GeneratedLead[]; createdAt: Date }[];
  onViewCampaign: (campaignId: string) => void;
  onPauseCampaign: (campaignId: string) => void;
  onStopCampaign: (campaignId: string) => void;
  onViewLeadList: (listName: string) => void;
  onExportLeadList: (leads: GeneratedLead[]) => void;
  onDeleteLeadList: (listName: string) => void;
}

const SalesSidebar: React.FC<SalesSidebarProps> = ({
  activeCampaigns,
  leadLists,
  onViewCampaign,
  onPauseCampaign,
  onStopCampaign,
  onViewLeadList,
  onExportLeadList,
  onDeleteLeadList,
}) => {
  const getCampaignIcon = (type: Campaign['type']) => {
    switch (type) {
      case 'email': return Mail;
      case 'call': return Phone;
      case 'nurture': return Clock;
      default: return List;
    }
  };

  const getCampaignStatusBadge = (status: Campaign['status']) => {
    switch (status) {
      case 'running': return <Badge className="bg-fos-green/20 text-fos-green">Running</Badge>;
      case 'paused': return <Badge className="bg-fos-yellow/20 text-fos-yellow">Paused</Badge>;
      case 'completed': return <Badge className="bg-gray-500/20 text-gray-300">Completed</Badge>;
      case 'draft': return <Badge className="bg-blue-500/20 text-blue-300">Draft</Badge>;
      default: return <Badge variant="secondary">Unknown</Badge>;
    }
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Active Campaigns */}
      <Card className="bg-white/10 backdrop-blur-lg border border-gray-700 rounded-xl shadow-lg text-white">
        <CardHeader>
          <CardTitle className="text-xl font-semibold">Active Campaigns</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {activeCampaigns.length === 0 ? (
            <p className="text-gray-400 text-center py-4">No active campaigns.</p>
          ) : (
            <ScrollArea className="h-[250px] custom-scrollbar pr-2">
              <div className="space-y-3">
                {activeCampaigns.map(campaign => {
                  const CampaignIcon = getCampaignIcon(campaign.type);
                  const progressPercentage = campaign.totalLeads > 0 ? (campaign.leadsProcessed / campaign.totalLeads) * 100 : 0;
                  return (
                    <div key={campaign.id} className="p-3 bg-white/5 border border-gray-600 rounded-lg space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <CampaignIcon className="h-5 w-5 text-fos-blue" />
                          <h4 className="font-medium text-white">{campaign.name}</h4>
                        </div>
                        {getCampaignStatusBadge(campaign.status)}
                      </div>
                      <p className="text-sm text-gray-300">
                        Progress: {campaign.leadsProcessed}/{campaign.totalLeads} ({progressPercentage.toFixed(0)}%)
                      </p>
                      <p className="text-xs text-gray-400">Created {formatDistanceToNow(campaign.createdAt, { addSuffix: true })}</p>
                      <div className="flex gap-2 mt-2">
                        <Button variant="ghost" size="sm" className="text-fos-blue hover:bg-white/10" onClick={() => onViewCampaign(campaign.id)}>
                          <Eye className="h-4 w-4 mr-1" /> View
                        </Button>
                        {campaign.status === 'running' && (
                          <Button variant="ghost" size="sm" className="text-fos-yellow hover:bg-white/10" onClick={() => onPauseCampaign(campaign.id)}>
                            <Pause className="h-4 w-4 mr-1" /> Pause
                          </Button>
                        )}
                        {(campaign.status === 'paused' || campaign.status === 'running') && (
                          <Button variant="ghost" size="sm" className="text-fos-red hover:bg-white/10" onClick={() => onStopCampaign(campaign.id)}>
                            <StopCircle className="h-4 w-4 mr-1" /> Stop
                          </Button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </ScrollArea>
          )}
          <Button variant="link" className="w-full mt-4 text-fos-blue hover:text-blue-400">
            View All Campaigns
          </Button>
        </CardContent>
      </Card>

      {/* Lead Lists */}
      <Card className="bg-white/10 backdrop-blur-lg border border-gray-700 rounded-xl shadow-lg text-white">
        <CardHeader>
          <CardTitle className="text-xl font-semibold">Saved Lead Lists</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {leadLists.length === 0 ? (
            <p className="text-gray-400 text-center py-4">No saved lead lists.</p>
          ) : (
            <ScrollArea className="h-[250px] custom-scrollbar pr-2">
              <div className="space-y-3">
                {leadLists.map((list, index) => (
                  <div key={index} className="p-3 bg-white/5 border border-gray-600 rounded-lg space-y-1">
                    <h4 className="font-medium text-white">{list.name}</h4>
                    <p className="text-sm text-gray-300">{list.leads.length} leads • {list.leads[0]?.industry || 'Mixed Industry'}</p>
                    <p className="text-xs text-gray-400">Created {formatDistanceToNow(list.createdAt, { addSuffix: true })}</p>
                    <div className="flex gap-2 mt-2">
                      <Button variant="ghost" size="sm" className="text-fos-blue hover:bg-white/10" onClick={() => onViewLeadList(list.name)}>
                        <Eye className="h-4 w-4 mr-1" /> View
                      </Button>
                      <Button variant="ghost" size="sm" className="text-gray-400 hover:bg-white/10" onClick={() => onExportLeadList(list.leads)}>
                        <Download className="h-4 w-4 mr-1" /> Export
                      </Button>
                      <Button variant="ghost" size="sm" className="text-fos-red hover:bg-white/10" onClick={() => onDeleteLeadList(list.name)}>
                        <Trash2 className="h-4 w-4 mr-1" /> Delete
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
          )}
          <Button variant="link" className="w-full mt-4 text-fos-blue hover:text-blue-400">
            View All Lead Lists
          </Button>
        </CardContent>
      </Card>
    </div>
  );
};

export default SalesSidebar;