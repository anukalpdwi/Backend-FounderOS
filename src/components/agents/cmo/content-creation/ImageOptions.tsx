import React from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Image as ImageIcon, Palette, Sparkles, Upload, RefreshCw } from 'lucide-react';
import { ImageStyle, ColorScheme } from '@/types';
import { cn } from '@/lib/utils';
import { showSuccess, showError } from '@/utils/toast';

interface ImageOptionsProps {
  includeImage: 'ai' | 'upload' | 'none';
  setIncludeImage: (value: 'ai' | 'upload' | 'none') => void;
  imageStyle: ImageStyle;
  setImageStyle: (value: ImageStyle) => void;
  colorScheme: ColorScheme;
  setColorScheme: (value: ColorScheme) => void;
  onRegenerateImage?: () => void;
  generatedImageUrl?: string;
}

const imageStyles: { label: string; value: ImageStyle }[] = [
  { label: "Modern", value: "Modern" },
  { label: "Minimalist", value: "Minimalist" },
  { label: "Bold", value: "Bold" },
  { label: "Abstract", value: "Abstract" },
  { label: "Professional", value: "Professional" },
];

const colorSchemes: { label: string; value: ColorScheme }[] = [
  { label: "Auto", value: "Auto" },
  { label: "Vibrant", value: "Vibrant" },
  { label: "Muted", value: "Muted" },
  { label: "Brand Colors", value: "Brand Colors" },
];

const ImageOptions: React.FC<ImageOptionsProps> = ({
  includeImage,
  setIncludeImage,
  imageStyle,
  setImageStyle,
  colorScheme,
  setColorScheme,
  onRegenerateImage,
  generatedImageUrl,
}) => {
  const handleUploadFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      showSuccess(`File "${e.target.files[0].name}" selected for upload.`);
      // In a real app, you'd handle the file upload here
    }
  };

  return (
    <div className="grid gap-2">
      <Label className="text-gray-300 flex items-center gap-2">
        <ImageIcon className="h-4 w-4" /> Include Image
      </Label>
      <RadioGroup value={includeImage} onValueChange={(value: 'ai' | 'upload' | 'none') => setIncludeImage(value)} className="grid grid-cols-3 gap-4">
        <div className="flex items-center space-x-2 p-3 bg-white/5 border border-gray-600 rounded-lg">
          <RadioGroupItem value="ai" id="image-ai" />
          <Label htmlFor="image-ai" className="text-gray-200 cursor-pointer">Generate AI image</Label>
        </div>
        <div className="flex items-center space-x-2 p-3 bg-white/5 border border-gray-600 rounded-lg">
          <RadioGroupItem value="upload" id="image-upload" />
          <Label htmlFor="image-upload" className="text-gray-200 cursor-pointer">Use my own image</Label>
        </div>
        <div className="flex items-center space-x-2 p-3 bg-white/5 border border-gray-600 rounded-lg">
          <RadioGroupItem value="none" id="image-none" />
          <Label htmlFor="image-none" className="text-gray-200 cursor-pointer">No image</Label>
        </div>
      </RadioGroup>

      {includeImage === 'upload' && (
        <div className="mt-2 flex items-center space-x-2">
          <Input type="file" className="flex-1 bg-white/5 border-gray-600 text-white" onChange={handleUploadFile} />
          <Button variant="outline" size="icon" className="bg-white/5 border-gray-600 text-gray-300 hover:bg-white/15" onClick={() => showSuccess("Uploading image...")}>
            <Upload className="h-4 w-4" />
          </Button>
        </div>
      )}

      {includeImage === 'ai' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-2">
          <div className="grid gap-2">
            <Label htmlFor="image-style" className="text-gray-300">Image Style</Label>
            <Select value={imageStyle} onValueChange={(value: ImageStyle) => setImageStyle(value)}>
              <SelectTrigger className="bg-white/5 border-gray-600 text-white">
                <SelectValue placeholder="Select style" />
              </SelectTrigger>
              <SelectContent className="bg-gray-800 border-gray-700 text-white">
                {imageStyles.map(style => (
                  <SelectItem key={style.value} value={style.value}>{style.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="color-scheme" className="text-gray-300">Color Scheme</Label>
            <Select value={colorScheme} onValueChange={(value: ColorScheme) => setColorScheme(value)}>
              <SelectTrigger className="bg-white/5 border-gray-600 text-white">
                <SelectValue placeholder="Select scheme" />
              </SelectTrigger>
              <SelectContent className="bg-gray-800 border-gray-700 text-white">
                {colorSchemes.map(scheme => (
                  <SelectItem key={scheme.value} value={scheme.value}>{scheme.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          {generatedImageUrl && (
            <div className="sm:col-span-2 mt-2">
              <Label className="text-gray-300 mb-2 block">Generated Image Preview:</Label>
              <div className="relative w-full h-48 rounded-md overflow-hidden border border-gray-700">
                <img src={generatedImageUrl} alt="Generated Preview" className="w-full h-full object-cover" />
                {onRegenerateImage && (
                  <Button
                    variant="secondary"
                    size="sm"
                    className="absolute bottom-2 right-2 bg-white/20 backdrop-blur-sm text-white hover:bg-white/30"
                    onClick={onRegenerateImage}
                  >
                    <RefreshCw className="h-4 w-4 mr-2" /> Regenerate
                  </Button>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ImageOptions;