import React from 'react';
import SalesMetrics from '@/components/agents/sales/SalesMetrics';
import LeadsTable from '@/components/agents/sales/LeadsTable';
import PipelineVisualizer from '@/components/agents/sales/PipelineVisualizer';
import { Button } from '@/components/ui/button';
import { Plus, Send, BarChart3 } from 'lucide-react';
import Modal from '@/components/common/Modal';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { showSuccess, showError, showLoading } from '@/utils/toast';
import { generateLeads } from '@/lib/api';
import { useAppStore } from '@/lib/store';
import { Lead } from '@/types'; // Import Lead type
import LeadDetailsModal from '@/components/agents/sales/LeadDetailsModal'; // Import new component
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'; // Import Card components

const SalesAgent: React.FC = () => {
  const fetchInitialData = useAppStore((state) => state.fetchInitialData);
  const [isGenerateLeadsModalOpen, setIsGenerateLeadsModalOpen] = React.useState(false);
  const [leadIndustry, setLeadIndustry] = React.useState('SaaS');
  const [leadCount, setLeadCount] = React.useState(20);

  const [isLeadDetailsModalOpen, setIsLeadDetailsModalOpen] = React.useState(false);
  const [selectedLead, setSelectedLead] = React.useState<Lead | null>(null);

  const handleGenerateLeads = async () => {
    const toastId = showLoading("Generating leads...");
    try {
      const result = await generateLeads(leadIndustry, leadCount);
      if (result.success) {
        showSuccess(`${leadCount} leads generated for ${leadIndustry} industry!`, toastId);
        fetchInitialData(); // Re-fetch leads to update the table
      } else {
        showError("Failed to generate leads.", toastId);
      }
      setIsGenerateLeadsModalOpen(false);
    } catch (error) {
      showError("Failed to generate leads. Please try again.", toastId);
      console.error("Lead generation error:", error);
    }
  };

  const handleViewLeadDetails = (lead: Lead) => {
    setSelectedLead(lead);
    setIsLeadDetailsModalOpen(true);
  };

  return (
    <div className="min-h-full">
      <h1 className="text-2xl sm:text-3xl font-bold text-white mb-6">Sales Agent</h1>
      <p className="text-gray-300 mb-8">Manage your leads and sales pipeline here.</p>

      <SalesMetrics />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <div className="lg:col-span-2">
          <LeadsTable onViewDetails={handleViewLeadDetails} />
        </div>
        <div className="flex flex-col space-y-6">
          <PipelineVisualizer />
          <Card className="bg-white/10 backdrop-blur-lg border border-gray-700 rounded-xl shadow-lg text-white p-6">
            <h3 className="text-lg sm:text-xl font-semibold mb-4">Sales Actions</h3>
            <div className="space-y-4">
              <Button
                className="w-full bg-fos-blue hover:bg-blue-700 text-white rounded-lg shadow-glow-blue flex items-center justify-center gap-2"
                onClick={() => setIsGenerateLeadsModalOpen(true)}
              >
                <Plus className="h-5 w-5" /> Generate Leads
              </Button>
              <Button
                variant="outline"
                className="w-full bg-white/5 border-gray-600 text-gray-300 hover:bg-white/15 hover:text-white rounded-lg flex items-center justify-center gap-2"
                onClick={() => showSuccess("Simulating email campaign send...")}
              >
                <Send className="h-5 w-5" /> Send Campaign
              </Button>
              <Button
                variant="outline"
                className="w-full bg-white/5 border-gray-600 text-gray-300 hover:bg-white/15 hover:text-white rounded-lg flex items-center justify-center gap-2"
                onClick={() => showSuccess("Simulating sales analytics view...")}
              >
                <BarChart3 className="h-5 w-5" /> View Analytics
              </Button>
            </div>
          </Card>
        </div>
      </div>

      <Modal
        isOpen={isGenerateLeadsModalOpen}
        onClose={() => setIsGenerateLeadsModalOpen(false)}
        title="Generate New Leads"
        description="Configure your lead generation parameters."
      >
        <div>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-1 sm:grid-cols-4 items-center gap-4">
              <Label htmlFor="industry" className="sm:text-right">
                Industry
              </Label>
              <Select value={leadIndustry} onValueChange={(value) => setLeadIndustry(value)}>
                <SelectTrigger className="col-span-3 bg-white/5 border-gray-600 text-white">
                  <SelectValue placeholder="Select an industry" />
                </SelectTrigger>
                <SelectContent className="bg-gray-800 border-gray-700 text-white">
                  <SelectItem value="SaaS">SaaS</SelectItem>
                  <SelectItem value="Healthcare">Healthcare</SelectItem>
                  <SelectItem value="E-commerce">E-commerce</SelectItem>
                  <SelectItem value="Fintech">Fintech</SelectItem>
                  <SelectItem value="AI">AI</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-4 items-center gap-4">
              <Label htmlFor="count" className="sm:text-right">
                Count
              </Label>
              <Input
                id="count"
                type="number"
                value={leadCount}
                onChange={(e) => setLeadCount(Number(e.target.value))}
                className="col-span-3 bg-white/5 border-gray-600 text-white"
              />
            </div>
          </div>
          <Button onClick={handleGenerateLeads} className="w-full bg-fos-blue hover:bg-blue-700 text-white rounded-lg shadow-glow-blue">
            Generate Leads
          </Button>
        </div>
      </Modal>

      <LeadDetailsModal
        isOpen={isLeadDetailsModalOpen}
        onClose={() => setIsLeadDetailsModalOpen(false)}
        lead={selectedLead}
      />
    </div>
  );
};

export default SalesAgent;