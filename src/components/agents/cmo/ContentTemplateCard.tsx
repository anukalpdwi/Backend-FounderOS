import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ContentTemplate } from '@/types';
import { format } from 'date-fns';
import { FileText, Repeat, Trash2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { showSuccess, showError } from '@/utils/toast';

interface ContentTemplateCardProps {
  template: ContentTemplate;
  onUseTemplate: (template: ContentTemplate) => void;
  onDeleteTemplate: (templateId: string) => void;
}

const ContentTemplateCard: React.FC<ContentTemplateCardProps> = ({
  template,
  onUseTemplate,
  onDeleteTemplate,
}) => {
  const handleUse = () => {
    onUseTemplate(template);
  };

  const handleDelete = () => {
    onDeleteTemplate(template.id);
    showSuccess(`Template "${template.name}" deleted.`);
  };

  return (
    <Card className="bg-white/10 border border-gray-700 rounded-xl shadow-lg text-white flex flex-col h-full">
      <CardContent className="p-4 flex-1 flex flex-col">
        <div className="flex items-center justify-between mb-2">
          <h3 className="font-semibold text-white text-lg line-clamp-1">{template.name}</h3>
          <FileText className="h-5 w-5 text-gray-400" />
        </div>
        <p className="text-sm text-gray-400 mt-1">
          {template.criteria.contentType.replace(/_/g, ' ').replace(/\b\w/g, char => char.toUpperCase())} • Used {template.usedCount} times
        </p>
        <p className="text-xs text-gray-500 mt-2 line-clamp-2">
          Topic: {template.criteria.topic} | Tone: {template.criteria.tone} | Platform: {template.criteria.platform}
        </p>

        <div className="flex flex-wrap gap-2 mt-4 pt-4 border-t border-gray-800">
          <Button variant="outline" size="sm" className="bg-white/5 border-gray-600 text-gray-300 hover:bg-white/15" onClick={handleUse}>
            <Repeat className="h-4 w-4 mr-1" /> Use Template
          </Button>
          <Button variant="destructive" size="sm" className="bg-red-600/20 text-red-400 hover:bg-red-600/30" onClick={handleDelete}>
            <Trash2 className="h-4 w-4 mr-1" /> Delete
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default ContentTemplateCard;