import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ContentLibraryItem } from '@/types';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { Eye, Edit, Share2, Trash2, Repeat, Send, CalendarCheck } from 'lucide-react';
import { showSuccess, showError } from '@/utils/toast';
import { useAppStore } from '@/lib/store';

interface PostCardProps {
  contentItem: ContentLibraryItem;
  onView?: (contentId: string) => void;
  onEdit?: (contentId: string) => void;
  onRepost?: (contentId: string) => void;
  onDelete?: (contentId: string) => void;
  onPublishNow?: (contentId: string, platform: string) => void;
  onSchedule?: (contentId: string, scheduledDate: Date, platform: string) => void;
}

const PostCard: React.FC<PostCardProps> = ({
  contentItem,
  onView,
  onEdit,
  onRepost,
  onDelete,
  onPublishNow,
  onSchedule,
}) => {
  const { deleteContentFromLibrary } = useAppStore();

  const getStatusBadgeClass = (status: ContentLibraryItem['status']) => {
    switch (status) {
      case 'draft': return 'bg-gray-500/20 text-gray-300';
      case 'scheduled': return 'bg-blue-500/20 text-blue-300';
      case 'published': return 'bg-green-500/20 text-green-300';
      default: return 'bg-gray-500/20 text-gray-300';
    }
  };

  const handleView = () => {
    if (onView) onView(contentItem.id);
    else showSuccess(`Viewing details for "${contentItem.title}"!`);
  };

  const handleEdit = () => {
    if (onEdit) onEdit(contentItem.id);
    else showSuccess(`Editing "${contentItem.title}"!`);
  };

  const handleRepost = () => {
    if (onRepost) onRepost(contentItem.id);
    else showSuccess(`Reposting "${contentItem.title}"!`);
  };

  const handleDelete = () => {
    if (onDelete) onDelete(contentItem.id);
    else {
      deleteContentFromLibrary(contentItem.id);
      showSuccess(`Deleted "${contentItem.title}" from library.`);
    }
  };

  const handlePublishNow = () => {
    if (onPublishNow) {
      (contentItem.platforms || [contentItem.platform]).forEach(p => onPublishNow(contentItem.id, p));
    } else {
      showSuccess(`Publishing "${contentItem.title}" now!`);
    }
  };

  const handleSchedule = () => {
    if (onSchedule) {
      // For simplicity, assume scheduling for a default date/platform if not provided
      const defaultDate = new Date(Date.now() + 24 * 60 * 60 * 1000); // Tomorrow
      const defaultPlatform = contentItem.platforms?.[0] || contentItem.platform || 'Website';
      onSchedule(contentItem.id, defaultDate, defaultPlatform);
    } else {
      showSuccess(`Scheduling "${contentItem.title}"!`);
    }
  };

  const platformsDisplay = (contentItem.platforms && contentItem.platforms.length > 0)
    ? contentItem.platforms.join(' • ')
    : contentItem.platform;

  return (
    <Card className="bg-white/10 border border-gray-700 rounded-xl shadow-lg text-white flex flex-col h-full">
      {contentItem.generatedImageUrl && (
        <img
          src={contentItem.generatedImageUrl}
          alt={contentItem.title}
          className="w-full h-40 object-cover rounded-t-xl"
        />
      )}
      <CardContent className="p-4 flex-1 flex flex-col">
        <div className="flex items-center justify-between mb-2">
          <h3 className="font-semibold text-white text-lg line-clamp-1">{contentItem.title}</h3>
          <Badge className={cn("text-xs font-normal", getStatusBadgeClass(contentItem.status))}>
            {contentItem.status.charAt(0).toUpperCase() + contentItem.status.slice(1)}
          </Badge>
        </div>
        <p className="text-sm text-gray-400 mt-1">
          {platformsDisplay} • {contentItem.scheduled_date ? format(contentItem.scheduled_date, 'MMM dd, yyyy') : 'No Date'}
        </p>

        {contentItem.status === 'published' && (
          <div className="flex items-center justify-between text-sm text-gray-300 mt-3">
            <span>👁 {contentItem.performance_metrics.views || 0}</span>
            <span>❤️ {contentItem.performance_metrics.engagement ? (contentItem.performance_metrics.engagement * 100).toFixed(0) : 0} likes</span>
            <span>💬 {contentItem.performance_metrics.clicks || 0} comments</span>
          </div>
        )}

        <div className="flex flex-wrap gap-2 mt-4 pt-4 border-t border-gray-800">
          <Button variant="outline" size="sm" className="bg-white/5 border-gray-600 text-gray-300 hover:bg-white/15" onClick={handleView}>
            <Eye className="h-4 w-4 mr-1" /> View
          </Button>
          {contentItem.status === 'draft' || contentItem.status === 'scheduled' ? (
            <Button variant="outline" size="sm" className="bg-white/5 border-gray-600 text-gray-300 hover:bg-white/15" onClick={handleEdit}>
              <Edit className="h-4 w-4 mr-1" /> Edit
            </Button>
          ) : (
            <Button variant="outline" size="sm" className="bg-white/5 border-gray-600 text-gray-300 hover:bg-white/15" onClick={handleRepost}>
              <Repeat className="h-4 w-4 mr-1" /> Repost
            </Button>
          )}
          {contentItem.status === 'draft' && (
            <Button variant="outline" size="sm" className="bg-fos-green/20 text-fos-green hover:bg-fos-green/30" onClick={handlePublishNow}>
              <Send className="h-4 w-4 mr-1" /> Publish
            </Button>
          )}
          {contentItem.status === 'draft' && (
            <Button variant="outline" size="sm" className="bg-fos-blue/20 text-fos-blue hover:bg-fos-blue/30" onClick={handleSchedule}>
              <CalendarCheck className="h-4 w-4 mr-1" /> Schedule
            </Button>
          )}
          <Button variant="destructive" size="sm" className="bg-red-600/20 text-red-400 hover:bg-red-600/30" onClick={handleDelete}>
            <Trash2 className="h-4 w-4 mr-1" /> Delete
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default PostCard;