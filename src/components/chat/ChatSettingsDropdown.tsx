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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'; // Added Select
import { Volume2, Settings, Bell, MessageSquareText, UserCog, Shield } from 'lucide-react'; // Added more icons
import { useAppStore } from '@/lib/store';
import { cn } from '@/lib/utils';
import { showSuccess } from '@/utils/toast'; // Added showSuccess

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

  // New states for additional settings (simulated)
  const [desktopNotifications, setDesktopNotifications] = useState(true);
  const [soundAlerts, setSoundAlerts] = useState(true);
  const [proactiveSuggestions, setProactiveSuggestions] = useState('moderate');
  const [autoConfirmTasks, setAutoConfirmTasks] = useState(false);
  const [showTypingIndicators, setShowTypingIndicators] = useState(true);
  const [saveConversationHistory, setSaveConversationHistory] = useState(true);
  const [personalityTone, setPersonalityTone] = useState('professional');
  const [emojiUsage, setEmojiUsage] = useState('moderate');
  const [responseLength, setResponseLength] = useState('concise');
  const [dontSaveSensitiveData, setDontSaveSensitiveData] = useState(false);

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
    showSuccess("Voice changed!");
  };

  const handleTestVoice = () => {
    if (isVoiceOutputEnabled && selectedVoice) {
      const utterance = new SpeechSynthesisUtterance("Hello, I am Jarvis. How can I assist you?");
      utterance.rate = voiceSpeed;
      const voices = window.speechSynthesis.getVoices();
      const voiceToUse = voices.find(v => v.voiceURI === selectedVoice);
      if (voiceToUse) {
        utterance.voice = voiceToUse;
      }
      window.speechSynthesis.speak(utterance);
      showSuccess("Testing voice output!");
    } else {
      showSuccess("Voice output is disabled or no voice selected.");
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="text-gray-400 hover:text-white hover:bg-white/10" aria-label="Chat settings">
          <Settings className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="bg-gray-800 border-gray-700 text-white p-3 w-72 max-h-[80vh] overflow-y-auto custom-scrollbar">
        <DropdownMenuLabel className="text-white">Chat Settings</DropdownMenuLabel>
        <DropdownMenuSeparator className="bg-gray-700" />

        {/* Voice Settings */}
        <div className="flex items-center gap-2 py-2">
          <Volume2 className="h-4 w-4 text-gray-400" />
          <DropdownMenuLabel className="text-gray-300">Voice Output</DropdownMenuLabel>
        </div>
        <div className="flex items-center justify-between space-x-2 py-2 pl-6">
          <Label htmlFor="voice-output" className="text-gray-300 cursor-pointer">Enable Voice</Label>
          <Switch
            id="voice-output"
            checked={isVoiceOutputEnabled}
            onCheckedChange={(checked) => { setVoiceOutputEnabled(checked); showSuccess(`Voice output ${checked ? 'enabled' : 'disabled'}.`); }}
            className="data-[state=checked]:bg-purple-500 data-[state=unchecked]:bg-gray-600"
          />
        </div>
        <div className="grid gap-2 py-2 pl-6">
          <Label htmlFor="voice-speed" className="text-gray-300">Speed ({voiceSpeed.toFixed(1)}x)</Label>
          <Slider
            id="voice-speed"
            min={0.5}
            max={2}
            step={0.1}
            value={[voiceSpeed]}
            onValueChange={(val) => { setVoiceSpeed(val[0]); showSuccess(`Voice speed set to ${val[0]}x.`); }}
            className={cn("w-full [&>span:first-child]:h-2 [&>span:first-child]:bg-gray-600 [&>span:first-child>span]:bg-purple-500")}
            thumbClassName="h-4 w-4 bg-purple-500 border-2 border-white"
            disabled={!isVoiceOutputEnabled}
          />
        </div>
        <div className="grid gap-2 py-2 pl-6">
          <Label htmlFor="voice-select" className="text-gray-300">Select Voice</Label>
          <Select value={selectedVoice || ''} onValueChange={handleVoiceChange} disabled={!isVoiceOutputEnabled}>
            <SelectTrigger className="bg-white/5 border-gray-600 text-white">
              <SelectValue placeholder="Default Voice" />
            </SelectTrigger>
            <SelectContent className="bg-gray-800 border-gray-700 text-white">
              {voices.length > 0 ? (
                voices.map((voice) => (
                  <SelectItem key={voice.voiceURI} value={voice.voiceURI}>
                    {voice.name} ({voice.lang})
                  </SelectItem>
                ))
              ) : (
                <p className="text-gray-400 text-xs p-3">No English voices found.</p>
              )}
            </SelectContent>
          </Select>
          <Button variant="outline" size="sm" className="mt-2 bg-white/5 border-gray-600 text-gray-300 hover:bg-white/15" onClick={handleTestVoice} disabled={!isVoiceOutputEnabled}>
            Test Voice
          </Button>
        </div>

        <DropdownMenuSeparator className="bg-gray-700 my-2" />

        {/* Notification Settings */}
        <div className="flex items-center gap-2 py-2">
          <Bell className="h-4 w-4 text-gray-400" />
          <DropdownMenuLabel className="text-gray-300">Notifications</DropdownMenuLabel>
        </div>
        <div className="flex items-center justify-between space-x-2 py-2 pl-6">
          <Label htmlFor="desktop-notifications" className="text-gray-300 cursor-pointer">Desktop Notifications</Label>
          <Switch
            id="desktop-notifications"
            checked={desktopNotifications}
            onCheckedChange={(checked) => { setDesktopNotifications(checked); showSuccess(`Desktop notifications ${checked ? 'enabled' : 'disabled'}.`); }}
            className="data-[state=checked]:bg-purple-500 data-[state=unchecked]:bg-gray-600"
          />
        </div>
        <div className="flex items-center justify-between space-x-2 py-2 pl-6">
          <Label htmlFor="sound-alerts" className="text-gray-300 cursor-pointer">Sound Alerts</Label>
          <Switch
            id="sound-alerts"
            checked={soundAlerts}
            onCheckedChange={(checked) => { setSoundAlerts(checked); showSuccess(`Sound alerts ${checked ? 'enabled' : 'disabled'}.`); }}
            className="data-[state=checked]:bg-purple-500 data-[state=unchecked]:bg-gray-600"
          />
        </div>
        <div className="grid gap-2 py-2 pl-6">
          <Label htmlFor="proactive-suggestions" className="text-gray-300">Proactive Suggestions</Label>
          <Select value={proactiveSuggestions} onValueChange={(value) => { setProactiveSuggestions(value); showSuccess(`Proactive suggestions set to ${value}.`); }}>
            <SelectTrigger className="bg-white/5 border-gray-600 text-white">
              <SelectValue placeholder="Frequency" />
            </SelectTrigger>
            <SelectContent className="bg-gray-800 border-gray-700 text-white">
              <SelectItem value="none">None</SelectItem>
              <SelectItem value="low">Low</SelectItem>
              <SelectItem value="moderate">Moderate</SelectItem>
              <SelectItem value="high">High</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <DropdownMenuSeparator className="bg-gray-700 my-2" />

        {/* Conversation Settings */}
        <div className="flex items-center gap-2 py-2">
          <MessageSquareText className="h-4 w-4 text-gray-400" />
          <DropdownMenuLabel className="text-gray-300">Conversation</DropdownMenuLabel>
        </div>
        <div className="flex items-center justify-between space-x-2 py-2 pl-6">
          <Label htmlFor="auto-confirm" className="text-gray-300 cursor-pointer">Auto-confirm simple tasks</Label>
          <Switch
            id="auto-confirm"
            checked={autoConfirmTasks}
            onCheckedChange={(checked) => { setAutoConfirmTasks(checked); showSuccess(`Auto-confirm tasks ${checked ? 'enabled' : 'disabled'}.`); }}
            className="data-[state=checked]:bg-purple-500 data-[state=unchecked]:bg-gray-600"
          />
        </div>
        <div className="flex items-center justify-between space-x-2 py-2 pl-6">
          <Label htmlFor="typing-indicators" className="text-gray-300 cursor-pointer">Show typing indicators</Label>
          <Switch
            id="typing-indicators"
            checked={showTypingIndicators}
            onCheckedChange={(checked) => { setShowTypingIndicators(checked); showSuccess(`Typing indicators ${checked ? 'enabled' : 'disabled'}.`); }}
            className="data-[state=checked]:bg-purple-500 data-[state=unchecked]:bg-gray-600"
          />
        </div>
        <div className="flex items-center justify-between space-x-2 py-2 pl-6">
          <Label htmlFor="save-history" className="text-gray-300 cursor-pointer">Save conversation history</Label>
          <Switch
            id="save-history"
            checked={saveConversationHistory}
            onCheckedChange={(checked) => { setSaveConversationHistory(checked); showSuccess(`Conversation history saving ${checked ? 'enabled' : 'disabled'}.`); }}
            className="data-[state=checked]:bg-purple-500 data-[state=unchecked]:bg-gray-600"
          />
        </div>
        <Button variant="outline" size="sm" className="w-full mt-2 bg-white/5 border-gray-600 text-gray-300 hover:bg-white/15" onClick={() => showSuccess("Exporting conversations! (Simulated)")}>
          Export Conversations
        </Button>

        <DropdownMenuSeparator className="bg-gray-700 my-2" />

        {/* Personality Settings */}
        <div className="flex items-center gap-2 py-2">
          <UserCog className="h-4 w-4 text-gray-400" />
          <DropdownMenuLabel className="text-gray-300">Personality</DropdownMenuLabel>
        </div>
        <div className="grid gap-2 py-2 pl-6">
          <Label htmlFor="personality-tone" className="text-gray-300">Tone</Label>
          <Select value={personalityTone} onValueChange={(value) => { setPersonalityTone(value); showSuccess(`Personality tone set to ${value}.`); }}>
            <SelectTrigger className="bg-white/5 border-gray-600 text-white">
              <SelectValue placeholder="Tone" />
            </SelectTrigger>
            <SelectContent className="bg-gray-800 border-gray-700 text-white">
              <SelectItem value="professional">Professional</SelectItem>
              <SelectItem value="friendly">Friendly</SelectItem>
              <SelectItem value="casual">Casual</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="grid gap-2 py-2 pl-6">
          <Label htmlFor="emoji-usage" className="text-gray-300">Emoji Usage</Label>
          <Select value={emojiUsage} onValueChange={(value) => { setEmojiUsage(value); showSuccess(`Emoji usage set to ${value}.`); }}>
            <SelectTrigger className="bg-white/5 border-gray-600 text-white">
              <SelectValue placeholder="Usage" />
            </SelectTrigger>
            <SelectContent className="bg-gray-800 border-gray-700 text-white">
              <SelectItem value="none">None</SelectItem>
              <SelectItem value="moderate">Moderate</SelectItem>
              <SelectItem value="liberal">Liberal</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="grid gap-2 py-2 pl-6">
          <Label htmlFor="response-length" className="text-gray-300">Response Length</Label>
          <Select value={responseLength} onValueChange={(value) => { setResponseLength(value); showSuccess(`Response length set to ${value}.`); }}>
            <SelectTrigger className="bg-white/5 border-gray-600 text-white">
              <SelectValue placeholder="Length" />
            </SelectTrigger>
            <SelectContent className="bg-gray-800 border-gray-700 text-white">
              <SelectItem value="concise">Concise</SelectItem>
              <SelectItem value="detailed">Detailed</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <DropdownMenuSeparator className="bg-gray-700 my-2" />

        {/* Privacy Settings */}
        <div className="flex items-center gap-2 py-2">
          <Shield className="h-4 w-4 text-gray-400" />
          <DropdownMenuLabel className="text-gray-300">Privacy</DropdownMenuLabel>
        </div>
        <div className="flex items-center justify-between space-x-2 py-2 pl-6">
          <Label htmlFor="dont-save-sensitive" className="text-gray-300 cursor-pointer">Don't save sensitive data</Label>
          <Switch
            id="dont-save-sensitive"
            checked={dontSaveSensitiveData}
            onCheckedChange={(checked) => { setDontSaveSensitiveData(checked); showSuccess(`Sensitive data saving ${checked ? 'disabled' : 'enabled'}.`); }}
            className="data-[state=checked]:bg-purple-500 data-[state=unchecked]:bg-gray-600"
          />
        </div>
        <Button variant="destructive" size="sm" className="w-full mt-2 bg-red-600 hover:bg-red-700 text-white" onClick={() => showSuccess("Clearing conversation history! (Simulated)")}>
          Clear Conversation History
        </Button>
        <Button variant="outline" size="sm" className="w-full mt-2 bg-white/5 border-gray-600 text-gray-300 hover:bg-white/15" onClick={() => showSuccess("Opting out of improvements! (Simulated)")}>
          Opt out of improvements
        </Button>

      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default ChatSettingsDropdown;