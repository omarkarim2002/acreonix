import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { User } from "@/api/entities";
import { googleCalendarAuth } from "@/api/functions";
import { outlookCalendarAuth } from "@/api/functions";
import { Calendar, Check, X, RefreshCw, ExternalLink } from 'lucide-react';

export default function CalendarSyncModal({ isOpen, onClose, events, onSyncComplete }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [isConnecting, setIsConnecting] = useState({});
  const [isSyncing, setIsSyncing] = useState({});
  const [syncSettings, setSyncSettings] = useState({
    googleEnabled: true,
    outlookEnabled: true,
    autoSync: false
  });

  useEffect(() => {
    if (isOpen) {
      loadUserData();
    }
  }, [isOpen]);

  const loadUserData = async () => {
    try {
      const user = await User.me();
      setCurrentUser(user);
      
      // Set sync settings based on user preferences
      setSyncSettings(prev => ({
        ...prev,
        googleEnabled: user.sync_google_calendar !== false,
        outlookEnabled: user.sync_outlook_calendar !== false,
        autoSync: user.auto_sync_calendars || false
      }));
    } catch (error) {
      console.error('Error loading user data:', error);
    }
  };

  const handleGoogleConnect = async () => {
    setIsConnecting(prev => ({ ...prev, google: true }));
    try {
      const { data } = await googleCalendarAuth({ action: 'auth-url' });
      if (data?.authUrl) {
        window.open(data.authUrl, 'googleAuth', 'width=500,height=600');
        
        // Listen for auth completion
        const checkAuth = setInterval(async () => {
          const updatedUser = await User.me();
          if (updatedUser.google_calendar_tokens) {
            setCurrentUser(updatedUser);
            clearInterval(checkAuth);
            setIsConnecting(prev => ({ ...prev, google: false }));
          }
        }, 2000);
        
        // Stop checking after 5 minutes
        setTimeout(() => {
          clearInterval(checkAuth);
          setIsConnecting(prev => ({ ...prev, google: false }));
        }, 300000);
      }
    } catch (error) {
      console.error('Error connecting Google Calendar:', error);
      setIsConnecting(prev => ({ ...prev, google: false }));
    }
  };

  const handleOutlookConnect = async () => {
    setIsConnecting(prev => ({ ...prev, outlook: true }));
    try {
      const { data } = await outlookCalendarAuth({ action: 'auth-url' });
      if (data?.authUrl) {
        window.open(data.authUrl, 'outlookAuth', 'width=500,height=600');
        
        // Listen for auth completion
        const checkAuth = setInterval(async () => {
          const updatedUser = await User.me();
          if (updatedUser.outlook_calendar_tokens) {
            setCurrentUser(updatedUser);
            clearInterval(checkAuth);
            setIsConnecting(prev => ({ ...prev, outlook: false }));
          }
        }, 2000);
        
        // Stop checking after 5 minutes
        setTimeout(() => {
          clearInterval(checkAuth);
          setIsConnecting(prev => ({ ...prev, outlook: false }));
        }, 300000);
      }
    } catch (error) {
      console.error('Error connecting Outlook Calendar:', error);
      setIsConnecting(prev => ({ ...prev, outlook: false }));
    }
  };

  const handleDisconnect = async (provider) => {
    try {
      if (provider === 'google') {
        await googleCalendarAuth({ action: 'disconnect' });
      } else if (provider === 'outlook') {
        await outlookCalendarAuth({ action: 'disconnect' });
      }
      
      const updatedUser = await User.me();
      setCurrentUser(updatedUser);
    } catch (error) {
      console.error(`Error disconnecting ${provider}:`, error);
    }
  };

  const handleSyncEvents = async (provider) => {
    if (!events || events.length === 0) {
      alert('No events to sync');
      return;
    }

    setIsSyncing(prev => ({ ...prev, [provider]: true }));
    try {
      let response;
      if (provider === 'google') {
        response = await googleCalendarAuth({ action: 'sync-events', events });
      } else if (provider === 'outlook') {
        response = await outlookCalendarAuth({ action: 'sync-events', events });
      }

      if (response?.data?.results) {
        const successCount = response.data.results.filter(r => r.status === 'success').length;
        alert(`Successfully synced ${successCount} of ${events.length} events to ${provider === 'google' ? 'Google' : 'Outlook'} Calendar`);
        onSyncComplete?.();
      }
    } catch (error) {
      console.error(`Error syncing to ${provider}:`, error);
      alert(`Failed to sync events to ${provider === 'google' ? 'Google' : 'Outlook'} Calendar`);
    } finally {
      setIsSyncing(prev => ({ ...prev, [provider]: false }));
    }
  };

  const updateSyncSettings = async (newSettings) => {
    setSyncSettings(newSettings);
    try {
      await User.updateMyUserData({
        sync_google_calendar: newSettings.googleEnabled,
        sync_outlook_calendar: newSettings.outlookEnabled,
        auto_sync_calendars: newSettings.autoSync
      });
    } catch (error) {
      console.error('Error updating sync settings:', error);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-2xl max-h-[80vh] overflow-y-auto">
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle className="flex items-center gap-2">
              <Calendar className="w-5 h-5" />
              Calendar Synchronization
            </CardTitle>
            <Button variant="ghost" size="sm" onClick={onClose}>
              <X className="w-4 h-4" />
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Google Calendar */}
          <div className="border rounded-lg p-4">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-blue-500 rounded flex items-center justify-center text-white font-bold">
                  G
                </div>
                <div>
                  <h3 className="font-semibold">Google Calendar</h3>
                  <p className="text-sm text-slate-600">
                    {currentUser?.google_calendar_tokens ? 'Connected' : 'Not connected'}
                  </p>
                </div>
              </div>
              {currentUser?.google_calendar_tokens ? (
                <Badge className="bg-green-100 text-green-800">
                  <Check className="w-3 h-3 mr-1" />
                  Connected
                </Badge>
              ) : (
                <Badge variant="outline">Not Connected</Badge>
              )}
            </div>

            <div className="flex items-center justify-between mb-3">
              <span className="text-sm">Enable Google Calendar sync</span>
              <Switch
                checked={syncSettings.googleEnabled}
                onCheckedChange={(checked) => updateSyncSettings({ ...syncSettings, googleEnabled: checked })}
              />
            </div>

            <div className="flex gap-2">
              {!currentUser?.google_calendar_tokens ? (
                <Button
                  onClick={handleGoogleConnect}
                  disabled={isConnecting.google}
                  className="bg-blue-500 hover:bg-blue-600"
                >
                  {isConnecting.google ? (
                    <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                  ) : (
                    <ExternalLink className="w-4 h-4 mr-2" />
                  )}
                  Connect Google Calendar
                </Button>
              ) : (
                <>
                  <Button
                    onClick={() => handleSyncEvents('google')}
                    disabled={!syncSettings.googleEnabled || isSyncing.google}
                  >
                    {isSyncing.google ? (
                      <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                    ) : (
                      <RefreshCw className="w-4 h-4 mr-2" />
                    )}
                    Sync Events ({events?.length || 0})
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => handleDisconnect('google')}
                  >
                    Disconnect
                  </Button>
                </>
              )}
            </div>
          </div>

          {/* Outlook Calendar */}
          <div className="border rounded-lg p-4">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-blue-600 rounded flex items-center justify-center text-white font-bold">
                  O
                </div>
                <div>
                  <h3 className="font-semibold">Outlook Calendar</h3>
                  <p className="text-sm text-slate-600">
                    {currentUser?.outlook_calendar_tokens ? 'Connected' : 'Not connected'}
                  </p>
                </div>
              </div>
              {currentUser?.outlook_calendar_tokens ? (
                <Badge className="bg-green-100 text-green-800">
                  <Check className="w-3 h-3 mr-1" />
                  Connected
                </Badge>
              ) : (
                <Badge variant="outline">Not Connected</Badge>
              )}
            </div>

            <div className="flex items-center justify-between mb-3">
              <span className="text-sm">Enable Outlook Calendar sync</span>
              <Switch
                checked={syncSettings.outlookEnabled}
                onCheckedChange={(checked) => updateSyncSettings({ ...syncSettings, outlookEnabled: checked })}
              />
            </div>

            <div className="flex gap-2">
              {!currentUser?.outlook_calendar_tokens ? (
                <Button
                  onClick={handleOutlookConnect}
                  disabled={isConnecting.outlook}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  {isConnecting.outlook ? (
                    <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                  ) : (
                    <ExternalLink className="w-4 h-4 mr-2" />
                  )}
                  Connect Outlook Calendar
                </Button>
              ) : (
                <>
                  <Button
                    onClick={() => handleSyncEvents('outlook')}
                    disabled={!syncSettings.outlookEnabled || isSyncing.outlook}
                  >
                    {isSyncing.outlook ? (
                      <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                    ) : (
                      <RefreshCw className="w-4 h-4 mr-2" />
                    )}
                    Sync Events ({events?.length || 0})
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => handleDisconnect('outlook')}
                  >
                    Disconnect
                  </Button>
                </>
              )}
            </div>
          </div>

          {/* Auto Sync Setting */}
          <div className="border-t pt-4">
            <div className="flex items-center justify-between">
              <div>
                <span className="font-medium">Automatic Synchronization</span>
                <p className="text-sm text-slate-600">
                  Automatically sync new events to connected calendars
                </p>
              </div>
              <Switch
                checked={syncSettings.autoSync}
                onCheckedChange={(checked) => updateSyncSettings({ ...syncSettings, autoSync: checked })}
              />
            </div>
          </div>

          {/* Instructions */}
          <div className="bg-slate-50 p-4 rounded-lg">
            <h4 className="font-medium mb-2">Setup Instructions:</h4>
            <ol className="text-sm text-slate-600 space-y-1 list-decimal list-inside">
              <li>Connect your preferred calendar service using the buttons above</li>
              <li>Enable sync for the calendars you want to use</li>
              <li>Click "Sync Events" to push current events to your external calendar</li>
              <li>Enable automatic sync to keep future events synchronized</li>
            </ol>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}