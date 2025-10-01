
import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { Settings as SettingsIcon, Moon, Sun, Type, Rows3 } from "lucide-react";

export default function Settings() {
  const [settings, setSettings] = useState({
    theme: 'light',
    fontSize: 16,
    lineHeight: 1.6,
    autoBookmark: true,
    aiFeatures: true
  });

  const updateSetting = (key, value) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
  };

  return (
    <div className="bg-[#0f0f1a] p-6 min-h-screen">
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="flex items-center gap-3 mb-8">
          <SettingsIcon className="w-6 h-6 text-accent" />
          <h1 className="text-2xl font-bold text-foreground">Settings</h1>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sun className="w-5 h-5 text-accent" />
              Reading Experience
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <Label>Theme</Label>
                <p className="text-sm text-secondary">Choose your preferred reading theme</p>
              </div>
              <div className="flex items-center gap-2">
                <Sun className="w-4 h-4" />
                <Switch
                  checked={settings.theme === 'dark'}
                  onCheckedChange={(checked) => updateSetting('theme', checked ? 'dark' : 'light')} />

                <Moon className="w-4 h-4" />
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Type className="w-4 h-4 text-accent" />
                <Label>Font Size: {settings.fontSize}px</Label>
              </div>
              <Slider
                value={[settings.fontSize]}
                onValueChange={([value]) => updateSetting('fontSize', value)}
                min={12}
                max={24}
                step={1}
                className="w-full" />

            </div>

            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Rows3 className="w-4 h-4 text-accent" />
                <Label>Line Height: {settings.lineHeight}</Label>
              </div>
              <Slider
                value={[settings.lineHeight]}
                onValueChange={([value]) => updateSetting('lineHeight', value)}
                min={1.2}
                max={2.0}
                step={0.1}
                className="w-full" />

            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Features</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <Label>Auto Bookmark</Label>
                <p className="text-sm text-secondary">Automatically bookmark your progress</p>
              </div>
              <Switch
                checked={settings.autoBookmark}
                onCheckedChange={(checked) => updateSetting('autoBookmark', checked)} />

            </div>

            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <Label>AI Features</Label>
                <p className="text-sm text-secondary">Enable AI-powered page explanations and visualizations</p>
              </div>
              <Switch
                checked={settings.aiFeatures}
                onCheckedChange={(checked) => updateSetting('aiFeatures', checked)} />

            </div>
          </CardContent>
        </Card>

        <div className="pt-4">
          <Button className="w-full bg-accent hover:bg-accent/90 text-white">
            Save Settings
          </Button>
        </div>
      </div>
    </div>);

}