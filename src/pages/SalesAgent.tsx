import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppStore } from '@/lib/store';
import { LeadCriteria, GeneratedLead, Campaign, CampaignType, Activity } from '@/types';
import { showSuccess, showError, showLoading } from '@/utils/toast';
import { generateLeads } from '@/lib/api';
import { format, isThisWeek, isToday } from 'date-fns';
import { iconMap } from '@/config/iconMap'; // Import iconMap

// New Sales Agent Components
import SalesHeader from '@/components/agents/sales/SalesHeader';
import LeadGenerationCTA from '@/components/agents/sales/LeadGenerationCTA';
import LeadCriteriaForm from '@/components/agents/sales/LeadCriteriaForm';
// import LeadGenerationLoading from '@/components/agents/sales/LeadGenerationLoading'; // Removed
import LeadPreviewTable from '@/components/agents/sales/LeadPreviewTable';
import CampaignOptionCard from '@/components/agents/sales/CampaignOptionCard';
import SalesSidebar from '@/components/agents/sales/SalesSidebar'; // New sidebar component

// Existing components
import LeadsTable from '@/components/agents/sales/LeadsTable'; // For the full leads table at the bottom

const SalesAgent: React.FC = () => {
  const navigate = useNavigate();
  const {
    leads,
    activities,
    salesWizardStep,
    setSalesWizardStep,
    generatedLeads,
    setGeneratedLeads,
    addActivity,
    updateSalesAgentStatus,
    salesAgentStatus,
    addSalesCampaign,
  } = useAppStore();

  // Calculate quick stats for header
  const leadsToday = leads.filter(lead => isToday(lead.created_at)).length;
  const meetingsBookedThisWeek = leads.filter(lead => isThisWeek(lead.created_at, { weekStartsOn: 1 }) && lead.status === 'meeting_booked').length;
  const contactedLeads = leads.filter(lead => lead.status === 'contacted' || lead.status === 'qualified' || lead.status === 'meeting_booked').length;
  const totalLeads = leads.length;
  const responseRate = totalLeads > 0 ? parseFloat(((contactedLeads / totalLeads) * 100).toFixed(0)) : 0;

  const [currentLeadCriteria, setCurrentLeadCriteria] = React.useState<LeadCriteria | null>(null);
  // const [loadingActivities, setLoadingActivities] = React.useState<Activity[]>([]); // Removed as loading component is gone

  const handleStartLeadGeneration = () => {
    setSalesWizardStep(1); // Move to Lead Criteria Form
    updateSalesAgentStatus('active', 'Defining lead criteria');
  };

  const handleGenerateLeadsSubmit = async (criteria: LeadCriteria) => {
    setCurrentLeadCriteria(criteria);
    // setSalesWizardStep(2); // Removed: Skip loading step
    updateSalesAgentStatus('running_campaign', `Generating ${criteria.numberOfLeads} leads for ${criteria.industry}`);
    
    try {
      const result = await generateLeads(criteria); // This now returns GeneratedLead[]
      if (result.success) {
        setGeneratedLeads(result.data);
        // setLoadingActivities([]); // Clear loading activities if any were set
        addActivity({
          id: `sales-gen-${Date.now()}`,
          agent: 'Sales Agent',
          action: `Generated ${result.data.length} qualified leads`,
          details: `${criteria.industry} industry • Avg score: ${result.data.reduce((sum, l) => sum + l.lead_score, 0) / result.data.length || 0}`,
          status: 'success',
          timestamp: new Date(),
          agentIcon: iconMap.Target,
          agentColor: 'bg-fos-blue',
          actionType: 'lead_gen',
        });
        setSalesWizardStep(3); // Directly move to Results Preview
        updateSalesAgentStatus('active', `Generated ${result.data.length} leads`);
      } else {
        showError("Failed to generate leads.");
        setSalesWizardStep(1); // Go back to form on error
        updateSalesAgentStatus('idle', 'Lead generation failed');
      }
    } catch (error) {
      showError("Failed to generate leads. Please try again.");
      console.error("Lead generation error:", error);
      setSalesWizardStep(1); // Go back to form on error
      updateSalesAgentStatus('idle', 'Lead generation failed');
    }
  };

  const handleCancelGeneration = () => {
    showSuccess("Lead generation cancelled.");
    setSalesWizardStep(1); // Go back to form
    updateSalesAgentStatus('idle', 'Lead generation cancelled');
  };

  // Removed handleLeadGenerationComplete as loading step is skipped
  // const handleLeadGenerationComplete = (activities: Activity[]) => {
  //   setLoadingActivities(activities); // Store activities from loading state
  //   setSalesWizardStep(3); // Move to Results Preview
  //   updateSalesAgentStatus('active', `Generated ${generatedLeads.length} leads`);
  // };

  const handleSaveLeadTemplate = (criteria: LeadCriteria) => {
    showSuccess("Lead criteria saved as template!");
    // In a real app, this would save to Supabase or local storage
  };

  const handleViewAllGeneratedLeads = () => {
    // For now, just show a toast. In future, this would navigate to a dedicated full leads table view.
    showSuccess("Viewing all generated leads in the table below!");
    // Optionally, scroll to the full leads table section
    const fullLeadsTable = document.getElementById('full-leads-table');
    if (fullLeadsTable) {
      fullLeadsTable.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleDownloadGeneratedCSV = (leadsToDownload: GeneratedLead[]) => {
    showSuccess(`Downloading CSV for ${leadsToDownload.length} leads...`);
    // Simulate CSV download
    const csvContent = "data:text/csv;charset=utf-8,"
      + ["Company,Contact,Email,Phone,LinkedIn,Score,Industry,Size,Location,Revenue,Funding,TechStack,ScoreReason"]
        .concat(leadsToDownload.map(l =>
          `${l.company_name},${l.contact_name},${l.email},${l.phone || ''},${l.linkedinUrl || ''},${l.lead_score},${l.industry},${l.companyDetails.size},${l.companyDetails.location},${l.companyDetails.revenue || ''},${l.companyDetails.recentNews || ''},${l.companyDetails.techStack?.join(';') || ''},${l.companyDetails.scoreReason || ''}`
        ))
        .join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `generated_leads_${format(new Date(), 'yyyyMMdd')}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleAddGeneratedToCRM = (leadsToAdd: GeneratedLead[], crm: string) => {
    showSuccess(`Adding ${leadsToAdd.length} leads to ${crm} CRM...`);
    // Simulate CRM integration
  };

  const handleSelectCampaignType = (type: CampaignType) => {
    showSuccess(`Setting up ${type} campaign! (Future step)`);
    // In a real app, this would transition to Step 5A or 5B
    // For now, we'll just reset the wizard for simplicity
    setSalesWizardStep(0);
    setGeneratedLeads([]);
  };

  // Mock data for SalesSidebar
  const mockActiveCampaigns: Campaign[] = [
    {
      id: 'camp-1', name: 'Q4 SaaS Outreach', type: 'email', status: 'running',
      progress: 60, totalLeads: 50, leadsProcessed: 30, createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
      metrics: { emailsSent: 30, opens: 15, replies: 5, meetingsBooked: 1 }, activityLog: [],
    },
    {
      id: 'camp-2', name: 'AI Startup Calls', type: 'call', status: 'paused',
      progress: 25, totalLeads: 20, leadsProcessed: 5, createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
      metrics: { callsMade: 5, connected: 3, interested: 1, meetingsBooked: 0 }, activityLog: [],
    },
  ];

  const mockLeadLists = [
    { name: "Healthcare SaaS - Nov 4", leads: leads.slice(0, 10), createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000) },
    { name: "E-commerce CMOs - Nov 1", leads: leads.slice(10, 20), createdAt: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000) },
  ];

  const handleViewCampaign = (campaignId: string) => showSuccess(`Viewing campaign ${campaignId}!`);
  const handlePauseCampaign = (campaignId: string) => showSuccess(`Pausing campaign ${campaignId}!`);
  const handleStopCampaign = (campaignId: string) => showSuccess(`Stopping campaign ${campaignId}!`);
  const handleViewLeadList = (listName: string) => showSuccess(`Viewing lead list "${listName}"!`);
  const handleExportLeadList = (leadsToExport: GeneratedLead[]) => handleDownloadGeneratedCSV(leadsToExport);
  const handleDeleteLeadList = (listName: string) => showSuccess(`Deleting lead list "${listName}"!`);


  return (
    <div className="min-h-full flex flex-col">
      <SalesHeader
        leadsToday={leadsToday}
        meetingsThisWeek={meetingsBookedThisWeek}
        responseRate={responseRate}
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 flex-1">
        {/* Main Content Area (Wizard) */}
        <div className="lg:col-span-2 flex flex-col">
          {salesWizardStep === 0 && (
            <LeadGenerationCTA onGenerateLeadsClick={handleStartLeadGeneration} />
          )}

          {salesWizardStep === 1 && (
            <LeadCriteriaForm
              onSubmit={handleGenerateLeadsSubmit}
              onSaveTemplate={handleSaveLeadTemplate}
            />
          )}

          {/* Removed LeadGenerationLoading component */}
          {/* {salesWizardStep === 2 && (
            <LeadGenerationLoading
              totalLeads={currentLeadCriteria?.numberOfLeads || 0}
              onCancel={handleCancelGeneration}
              onComplete={handleLeadGenerationComplete}
            />
          )} */}

          {salesWizardStep === 3 && (
            <div className="space-y-8">
              <LeadPreviewTable
                leads={generatedLeads}
                onViewAllLeads={handleViewAllGeneratedLeads}
                onDownloadCSV={handleDownloadGeneratedCSV}
                onAddToCRM={handleAddGeneratedToCRM}
              />

              {/* What Next? - Campaign Options (Step 4) */}
              <Card className="bg-white/10 backdrop-blur-lg border border-gray-700 rounded-xl shadow-lg text-white p-6 max-w-5xl mx-auto">
                <h2 className="text-2xl font-bold text-center mb-6">What's Next for These Leads?</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <CampaignOptionCard
                    icon={iconMap.Mail}
                    title="Send Cold Emails 📧"
                    description="I'll write personalized emails and send them automatically."
                    previewContent={`Subject: {{company_name}} + FounderOS Partnership?
Hi {{first_name}},
I noticed {{company_name}} is in the {{industry}} space
and thought you might be interested in...`}
                    buttonText="Set Up Campaign"
                    badgeText="Most Popular"
                    onClick={() => handleSelectCampaignType('email')}
                    colorClass="text-fos-blue"
                    gradientClass="from-blue-500 to-blue-700"
                  />
                  <CampaignOptionCard
                    icon={iconMap.Phone}
                    title="Make AI Phone Calls 📞"
                    description="I'll call them with AI voice, qualify, and book meetings."
                    previewContent={`[INTRO]
"Hi {{first_name}}, this is Sarah calling from FounderOS.
Do you have 2 minutes to chat about [value prop]?"`}
                    buttonText="Start Calling"
                    badgeText="2x Higher Response Rate"
                    onClick={() => handleSelectCampaignType('call')}
                    colorClass="text-fos-green"
                    gradientClass="from-green-500 to-green-700"
                  />
                  <CampaignOptionCard
                    icon={iconMap.Clock}
                    title="Add to Nurture Sequence 💌"
                    description="I'll add them to a drip campaign and follow up over time."
                    previewContent={`Day 1: Welcome Email
Day 3: Value Proposition
Day 7: Case Study
Day 14: Follow-up Call`}
                    buttonText="Add to Sequence"
                    onClick={() => handleSelectCampaignType('nurture')}
                    colorClass="text-purple-500"
                    gradientClass="from-purple-500 to-purple-700"
                  />
                </div>
                <div className="text-center mt-8">
                  <button onClick={() => handleDownloadGeneratedCSV(generatedLeads)} className="text-gray-400 hover:text-white underline">
                    Just give me the list (Download CSV)
                  </button>
                </div>
              </Card>
            </div>
          )}
        </div>

        {/* Right Sidebar */}
        <div className="lg:col-span-1">
          <SalesSidebar
            activeCampaigns={mockActiveCampaigns} // Using mock data for now
            leadLists={mockLeadLists} // Using mock data for now
            onViewCampaign={handleViewCampaign}
            onPauseCampaign={handlePauseCampaign}
            onStopCampaign={handleStopCampaign}
            onViewLeadList={handleViewLeadList}
            onExportLeadList={handleExportLeadList}
            onDeleteLeadList={handleDeleteLeadList}
          />
        </div>
      </div>

      {/* Full Leads Table (Bottom Section) */}
      <div id="full-leads-table" className="mt-12">
        <h2 className="text-2xl font-bold text-white mb-6">All Leads</h2>
        <LeadsTable onViewDetails={() => showSuccess("Viewing lead details!")} /> {/* Reusing existing LeadsTable */}
      </div>
    </div>
  );
};

export default SalesAgent;