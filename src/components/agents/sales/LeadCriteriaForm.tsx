import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Checkbox } from '@/components/ui/checkbox';
import { Slider } from '@/components/ui/slider';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { ChevronDown, ChevronUp, Building, Globe, SlidersHorizontal, UserCog, CircleDot } from 'lucide-react';
import { LeadCriteria, CompanySize, DecisionMakerTitle } from '@/types';
import { cn } from '@/lib/utils';
import { showSuccess } from '@/utils/toast';

interface LeadCriteriaFormProps {
  onSubmit: (criteria: LeadCriteria) => void;
  onSaveTemplate: (criteria: LeadCriteria) => void;
  initialData?: Partial<LeadCriteria>;
}

const industries = [
  "SaaS & Software", "Healthcare & Medical", "E-commerce & Retail",
  "Financial Services", "Marketing & Advertising", "Real Estate",
  "Education & E-learning", "Manufacturing", "Professional Services", "Other"
];

const companySizes: { label: string; value: CompanySize; icon: LucideIcon }[] = [
  { label: "Startup (1-10)", value: "startup", icon: CircleDot },
  { label: "Small Business (11-50)", value: "small", icon: CircleDot },
  { label: "Medium Business (51-200)", value: "medium", icon: CircleDot },
  { label: "Enterprise (200+)", value: "enterprise", icon: CircleDot },
];

const decisionMakerTitles: { label: string; value: DecisionMakerTitle }[] = [
  { label: "CEO/Founder", value: "CEO/Founder" },
  { label: "CTO/VP Engineering", value: "CTO/VP Engineering" },
  { label: "CMO/VP Marketing", value: "CMO/VP Marketing" },
  { label: "CFO/Finance Director", value: "CFO/Finance Director" },
  { label: "Head of Sales", value: "Head of Sales" },
  { label: "Custom", value: "Custom" },
];

const countries = ["United States", "Canada", "United Kingdom", "Australia", "Germany", "France", "India", "Brazil", "Japan", "Worldwide"];

const LeadCriteriaForm: React.FC<LeadCriteriaFormProps> = ({ onSubmit, onSaveTemplate, initialData }) => {
  const [industry, setIndustry] = React.useState(initialData?.industry || industries[0]);
  const [companySize, setCompanySize] = React.useState<CompanySize | null>(initialData?.companySize || null);
  const [location, setLocation] = React.useState(initialData?.location || countries[0]);
  const [isWorldwide, setIsWorldwide] = React.useState(initialData?.location === 'Worldwide');
  const [selectedTitles, setSelectedTitles] = React.useState<DecisionMakerTitle[]>(initialData?.decisionMakerTitles || []);
  const [customTitle, setCustomTitle] = React.useState(initialData?.customDecisionMakerTitle || '');
  const [numberOfLeads, setNumberOfLeads] = React.useState(initialData?.numberOfLeads || 20);
  const [isAdvancedOpen, setIsAdvancedOpen] = React.useState(false);
  const [revenueRange, setRevenueRange] = React.useState(initialData?.revenueRange || '');
  const [fundingStage, setFundingStage] = React.useState(initialData?.fundingStage || '');
  const [techStack, setTechStack] = React.useState(initialData?.techStack || '');

  const handleTitleChange = (title: DecisionMakerTitle, checked: boolean) => {
    setSelectedTitles(prev =>
      checked ? [...prev, title] : prev.filter(t => t !== title)
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const criteria: LeadCriteria = {
      industry,
      companySize,
      location: isWorldwide ? 'Worldwide' : location,
      decisionMakerTitles: selectedTitles.filter(t => t !== 'Custom'),
      customDecisionMakerTitle: selectedTitles.includes('Custom') ? customTitle : undefined,
      numberOfLeads,
      revenueRange: revenueRange || undefined,
      fundingStage: fundingStage || undefined,
      techStack: techStack || undefined,
    };
    onSubmit(criteria);
  };

  const handleSave = () => {
    const criteria: LeadCriteria = {
      industry,
      companySize,
      location: isWorldwide ? 'Worldwide' : location,
      decisionMakerTitles: selectedTitles.filter(t => t !== 'Custom'),
      customDecisionMakerTitle: selectedTitles.includes('Custom') ? customTitle : undefined,
      numberOfLeads,
      revenueRange: revenueRange || undefined,
      fundingStage: fundingStage || undefined,
      techStack: techStack || undefined,
    };
    onSaveTemplate(criteria);
  };

  return (
    <Card className="bg-white/10 backdrop-blur-lg border border-gray-700 rounded-xl shadow-lg text-white p-6 max-w-3xl mx-auto">
      <CardHeader>
        <CardTitle className="text-2xl font-bold text-center">Define Your Ideal Customer</CardTitle>
        <p className="text-gray-300 text-center mt-2">Tell me who you want to reach, and I'll find them.</p>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Industry Selection */}
          <div className="grid gap-2">
            <Label htmlFor="industry" className="text-gray-300 flex items-center gap-2">
              <Building className="h-4 w-4" /> Target Industry
            </Label>
            <Select value={industry} onValueChange={setIndustry}>
              <SelectTrigger className="bg-white/5 border-gray-600 text-white">
                <SelectValue placeholder="Select an industry" />
              </SelectTrigger>
              <SelectContent className="bg-gray-800 border-gray-700 text-white">
                {industries.map(ind => (
                  <SelectItem key={ind} value={ind}>{ind}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Company Size */}
          <div className="grid gap-2">
            <Label className="text-gray-300 flex items-center gap-2">
              <Building className="h-4 w-4" /> Company Size
            </Label>
            <RadioGroup value={companySize || ''} onValueChange={(value: CompanySize) => setCompanySize(value)} className="grid grid-cols-2 gap-4">
              {companySizes.map(size => (
                <div key={size.value} className="flex items-center space-x-2 p-3 bg-white/5 border border-gray-600 rounded-lg">
                  <RadioGroupItem value={size.value} id={`size-${size.value}`} />
                  <Label htmlFor={`size-${size.value}`} className="flex items-center gap-2 text-gray-200 cursor-pointer">
                    {size.label}
                  </Label>
                </div>
              ))}
            </RadioGroup>
          </div>

          {/* Location */}
          <div className="grid gap-2">
            <Label htmlFor="location" className="text-gray-300 flex items-center gap-2">
              <Globe className="h-4 w-4" /> Location
            </Label>
            <div className="flex items-center space-x-4">
              <Select value={location} onValueChange={setLocation} disabled={isWorldwide}>
                <SelectTrigger className="flex-1 bg-white/5 border-gray-600 text-white">
                  <SelectValue placeholder="Select country" />
                </SelectTrigger>
                <SelectContent className="bg-gray-800 border-gray-700 text-white">
                  {countries.filter(c => c !== 'Worldwide').map(country => (
                    <SelectItem key={country} value={country}>{country}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <div className="flex items-center space-x-2">
                <Checkbox id="worldwide" checked={isWorldwide} onCheckedChange={(checked: boolean) => setIsWorldwide(checked)} />
                <Label htmlFor="worldwide" className="text-gray-300">Worldwide</Label>
              </div>
            </div>
          </div>

          {/* Decision Maker Title */}
          <div className="grid gap-2">
            <Label className="text-gray-300 flex items-center gap-2">
              <UserCog className="h-4 w-4" /> Decision Maker Title
            </Label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {decisionMakerTitles.map(title => (
                <div key={title.value} className="flex items-center space-x-2">
                  <Checkbox
                    id={`title-${title.value}`}
                    checked={selectedTitles.includes(title.value)}
                    onCheckedChange={(checked: boolean) => handleTitleChange(title.value, checked)}
                  />
                  <Label htmlFor={`title-${title.value}`} className="text-gray-200 cursor-pointer">
                    {title.label}
                  </Label>
                </div>
              ))}
            </div>
            {selectedTitles.includes('Custom') && (
              <Input
                placeholder="Enter custom title (e.g., 'Head of Growth')"
                value={customTitle}
                onChange={(e) => setCustomTitle(e.target.value)}
                className="mt-2 bg-white/5 border-gray-600 text-white"
              />
            )}
          </div>

          {/* Number of Leads */}
          <div className="grid gap-2">
            <Label htmlFor="num-leads" className="text-gray-300 flex items-center justify-between">
              <span>Number of Leads</span>
              <span className="font-bold text-lg text-fos-blue">{numberOfLeads}</span>
            </Label>
            <Slider
              id="num-leads"
              min={10}
              max={100}
              step={5}
              value={[numberOfLeads]}
              onValueChange={(val) => setNumberOfLeads(val[0])}
              className="[&>span:first-child]:h-2 [&>span:first-child]:bg-gray-600 [&>span:first-child>span]:bg-fos-blue"
              thumbClassName="h-5 w-5 bg-fos-blue border-2 border-white"
            />
          </div>

          {/* Advanced Options */}
          <Collapsible open={isAdvancedOpen} onOpenChange={setIsAdvancedOpen} className="space-y-2">
            <CollapsibleTrigger asChild>
              <Button variant="ghost" className="w-full justify-between text-gray-300 hover:text-white hover:bg-white/10">
                <span className="flex items-center gap-2">
                  <SlidersHorizontal className="h-4 w-4" /> Advanced Options
                </span>
                {isAdvancedOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
              </Button>
            </CollapsibleTrigger>
            <CollapsibleContent className="space-y-4 p-4 bg-white/5 border border-gray-600 rounded-lg">
              <div className="grid gap-2">
                <Label htmlFor="revenue-range" className="text-gray-300">Revenue Range</Label>
                <Select value={revenueRange} onValueChange={setRevenueRange}>
                  <SelectTrigger className="bg-white/5 border-gray-600 text-white">
                    <SelectValue placeholder="Select revenue range" />
                  </SelectTrigger>
                  <SelectContent className="bg-gray-800 border-gray-700 text-white">
                    <SelectItem value="">Any</SelectItem>
                    <SelectItem value="<1M">Less than $1M</SelectItem>
                    <SelectItem value="1M-5M">$1M - $5M</SelectItem>
                    <SelectItem value="5M-20M">$5M - $20M</SelectItem>
                    <SelectItem value="20M+">$20M+</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="funding-stage" className="text-gray-300">Funding Stage</Label>
                <Select value={fundingStage} onValueChange={setFundingStage}>
                  <SelectTrigger className="bg-white/5 border-gray-600 text-white">
                    <SelectValue placeholder="Select funding stage" />
                  </SelectTrigger>
                  <SelectContent className="bg-gray-800 border-gray-700 text-white">
                    <SelectItem value="">Any</SelectItem>
                    <SelectItem value="Seed">Seed</SelectItem>
                    <SelectItem value="Series A">Series A</SelectItem>
                    <SelectItem value="Series B">Series B</SelectItem>
                    <SelectItem value="Series C+">Series C+</SelectItem>
                    <SelectItem value="Bootstrapped">Bootstrapped</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="tech-stack" className="text-gray-300">Technology Stack (e.g., "Stripe")</Label>
                <Input
                  id="tech-stack"
                  value={techStack}
                  onChange={(e) => setTechStack(e.target.value)}
                  placeholder="e.g., 'Stripe', 'AWS', 'React'"
                  className="bg-white/5 border-gray-600 text-white"
                />
              </div>
            </CollapsibleContent>
          </Collapsible>

          <div className="flex justify-between items-center text-sm text-gray-400 mt-6">
            <span>Estimated time: ~2-3 minutes</span>
            <Button variant="ghost" className="text-fos-blue hover:bg-white/10" onClick={handleSave}>
              Save as Template
            </Button>
          </div>

          <Button type="submit" className="w-full mt-4 bg-fos-blue hover:bg-blue-700 text-white rounded-lg shadow-glow-blue text-lg py-3">
            Generate {numberOfLeads} Leads
          </Button>
        </form>
      </CardContent>
    </Card>
  );
};

export default LeadCriteriaForm;