"use client";

import React, { useEffect, useState } from 'react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Volume2, Settings } from 'lucide-react';
import { useAppStore } from '@/lib/store';
import { cn } from '@/lib/utils';

const ChatSettingsDropdown: React.FC = () => {
  const {
    isVoiceOutputEnabled,
    setVoiceOutputEnabled,
    voiceSpeed,
    setVoiceSpeed,
    selectedVoice,
    setSelectedVoice,
  } = useAppStore();

  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);

  useEffect(() => {
    const populateVoiceList = () => {
      const availableVoices = window.speechSynthesis.getVoices();
      setVoices(availableVoices.filter(voice => voice.lang.startsWith('en'))); // Filter for English voices
    };

    populateVoiceList();
    if (speechSynthesis.onvoiceschanged !== undefined) {
      speechSynthesis.onvoiceschanged = populateVoiceList;
    }
  }, []);

  const handleVoiceChange = (voiceURI: string) => {
    setSelectedVoice(voiceURI);
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="text-gray-400 hover:text-white hover:bg-white/10" aria-label="Chat settings">
          <Settings className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="bg-gray-800 border-gray-700 text-white p-3 w-64">
        <DropdownMenuLabel className="text-white">Voice Settings</DropdownMenuLabel>
        <DropdownMenuSeparator className="bg-gray-700" />

        <div className="flex items-center justify-between space-x-2 py-2">
          <Label htmlFor="voice-output" className="text-gray-300 cursor-pointer">Enable Voice Output</Label>
          <Switch
            id="voice-output"
            checked={isVoiceOutputEnabled}
            onCheckedChange={setVoiceOutputEnabled}
            className="data-[state=checked]:bg-purple-500 data-[state=unchecked]:bg-gray-600"
          />
        </div>

        <div className="grid gap-2 py-2">
          <Label htmlFor="voice-speed" className="text-gray-300">Voice Speed ({voiceSpeed.toFixed(1)})</Label>
          <Slider
            id="voice-speed"
            min={0.5}
            max={2}
            step={0.1}
            value={[voiceSpeed]}
            onValueChange={(val) => setVoiceSpeed(val[0])}
            className={cn("w-full [&>span:first-child]:h-2 [&>span:first-child]:bg-gray-600 [&>span:first-child>span]:bg-purple-500")}
            thumbClassName="h-4 w-4 bg-purple-500 border-2 border-white"
            disabled={!isVoiceOutputEnabled}
          />
        </div>

        <div className="grid gap-2 py-2">
          <Label htmlFor="voice-select" className="text-gray-300">Select Voice</Label>
          <div className="max-h-32 overflow-y-auto custom-scrollbar rounded-md border border-gray-700">
            {voices.length > 0 ? (
              voices.map((voice) => (
                <DropdownMenuItem
                  key={voice.voiceURI}
                  onClick={() => handleVoiceChange(voice.voiceURI)}
                  className={cn(
                    "cursor-pointer text-sm py-2 px-3",
                    selectedVoice === voice.voiceURI ? "bg-purple-600 text-white" : "hover:bg-gray-700 text-gray-200"
                  )}
                  disabled={!isVoiceOutputEnabled}
                >
                  {voice.name} ({voice.lang})
                </DropdownMenuItem>
              ))
            ) : (
              <p className="text-gray-400 text-xs p-3">No English voices found.</p>
            )}
          </div>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default ChatSettingsDropdown;