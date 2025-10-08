
import React, { useState, useEffect, useCallback, useRef, useMemo } from "react";
import { Message } from "@/api/entities";
import { User } from "@/api/entities";
import { PropertyShare } from "@/api/entities";
import { Property } from "@/api/entities"; // Import Property
import { acceptPropertyShare } from "@/api/functions"; // Import the new function
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Mail,
  Send,
  Inbox,
  Plus,
  Search,
  X,
  MessageSquare,
  User as UserIcon,
  Clock,
  CheckCircle,
  AlertCircle,
  Share2,
  Check,
  XCircle,
  Trash2,
  RotateCcw,
  Archive,
  Edit,
  AlertTriangle,
} from "lucide-react";
import { format, isToday, isYesterday, formatDistanceToNow } from "date-fns";
import { AnimatePresence, motion } from "framer-motion";
import { useToast } from "@/components/ui/use-toast";
import { cn } from "@/lib/utils";

// --- Components ---

const NewMessageForm = ({ isOpen, onClose, currentUser, onMessageSent, replyToMessage }) => {
  const [recipientEmail, setRecipientEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [content, setContent] = useState("");
  const [isUrgent, setIsUrgent] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    if (replyToMessage && currentUser) {
      setRecipientEmail(replyToMessage.sender_email === currentUser.email ? replyToMessage.recipient_email : replyToMessage.sender_email);
      setSubject(replyToMessage.subject.toLowerCase().startsWith("re:") ? replyToMessage.subject : `Re: ${replyToMessage.subject}`);
    } else {
      setRecipientEmail("");
      setSubject("");
    }
    setContent("");
    setIsUrgent(false);
  }, [replyToMessage, isOpen, currentUser]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!currentUser || !recipientEmail.trim() || !content.trim()) {
      toast({ title: "Error", description: "Recipient and message content are required.", variant: "destructive" });
      return;
    }
    setIsSending(true);
    try {
      await Message.create({
        sender_email: currentUser.email,
        recipient_email: recipientEmail.trim(),
        subject: subject.trim() || "No Subject",
        content: content.trim(),
        is_urgent: isUrgent,
        sender_type: 'property_manager',
        recipient_type: 'property_manager',
        message_type: 'direct',
        thread_id: replyToMessage?.thread_id || crypto.randomUUID()
      });
      toast({ title: "Success", description: "Message sent successfully!" });
      onMessageSent();
      onClose();
    } catch (error) {
      console.error("Error sending message:", error);
      toast({ title: "Error", description: "Failed to send message.", variant: "destructive" });
    }
    setIsSending(false);
  };

  if (!isOpen) return null;

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
      <motion.div initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }} className="w-full max-w-2xl">
        <Card className="max-h-[90vh] flex flex-col">
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle className="flex items-center gap-2 text-slate-800"><Mail className="w-5 h-5" />{replyToMessage ? 'Reply to Message' : 'New Message'}</CardTitle>
              <Button variant="ghost" size="icon" onClick={onClose}><X className="w-4 h-4" /></Button>
            </div>
          </CardHeader>
          <CardContent className="flex-1 overflow-y-auto">
            <form onSubmit={handleSendMessage} className="space-y-4">
              <div>
                <label className="text-sm font-medium text-slate-700 block mb-2">To</label>
                <Input type="email" placeholder="recipient@example.com" value={recipientEmail} onChange={(e) => setRecipientEmail(e.target.value)} required disabled={isSending || !!replyToMessage} />
              </div>
              <div>
                <label className="text-sm font-medium text-slate-700 block mb-2">Subject</label>
                <Input placeholder="Message subject" value={subject} onChange={(e) => setSubject(e.target.value)} disabled={isSending} />
              </div>
              <div>
                <label className="text-sm font-medium text-slate-700 block mb-2">Message</label>
                <Textarea placeholder="Write your message here..." value={content} onChange={(e) => setContent(e.target.value)} required rows={8} disabled={isSending} />
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <input type="checkbox" id="urgent" checked={isUrgent} onChange={(e) => setIsUrgent(e.target.checked)} disabled={isSending} className="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"/>
                  <label htmlFor="urgent" className="text-sm font-medium text-slate-700">Mark as Urgent</label>
                </div>
                <Button type="submit" disabled={isSending}>
                  {isSending ? "Sending..." : "Send Message"}
                  <Send className="w-4 h-4 ml-2" />
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </motion.div>
    </motion.div>
  );
};

const formatDate = (dateString) => {
  if (!dateString) return '';
  const date = new Date(dateString);
  if (isToday(date)) return format(date, 'p');
  if (isYesterday(date)) return 'Yesterday';
  return format(date, 'dd/MM/yyyy');
};

const MessageListItem = ({ msg, onSelect, isActive, tab }) => (
  <button
    onClick={() => onSelect(msg.thread_id)}
    className={cn(
      "w-full text-left p-3 rounded-lg transition-colors",
      isActive ? "bg-blue-100" : "hover:bg-slate-50",
      !msg.is_read && tab === "inbox" && "font-bold"
    )}
  >
    <div className="flex justify-between items-start">
      <p className="text-sm text-slate-800 truncate">{msg.subject}</p>
      <span className="text-xs text-slate-500 whitespace-nowrap pl-2">{formatDate(msg.created_date)}</span>
    </div>
    <p className="text-xs text-slate-600 truncate">{tab === 'inbox' ? msg.sender_email : `To: ${msg.recipient_email}`}</p>
  </button>
);

const ConversationView = ({ threadId, currentUser, onClose, onReply, onDelete, onRestore, onPermanentDelete, onAcceptShare, onDeclineShare, onAcceptOwnership, onDeclineOwnership }) => {
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const endOfMessagesRef = useRef(null);
  const { toast } = useToast();
  const [relatedShare, setRelatedShare] = useState(null);
  const [relatedProperty, setRelatedProperty] = useState(null);

  const loadConversation = useCallback(async () => {
    if (!threadId) return;
    setIsLoading(true);
    try {
      const threadMessages = await Message.filter({ thread_id: threadId }, "-created_date");
      setMessages(threadMessages.reverse());

      // Reset related entities before fetching
      setRelatedShare(null);
      setRelatedProperty(null);

      const notificationMessage = threadMessages.find(m => m.message_type === 'notification' || m.message_type === 'ownership_request');
      if (notificationMessage && notificationMessage.related_entity_id) {
        if (notificationMessage.related_entity_type === 'property_share') {
          try {
            const share = await PropertyShare.get(notificationMessage.related_entity_id);
            setRelatedShare(share);
          } catch (shareError) {
            console.warn(`Could not fetch PropertyShare with ID ${notificationMessage.related_entity_id}. It might be deleted or inaccessible.`, shareError);
            // Set a specific status to indicate the share is no longer valid
            setRelatedShare({ status: 'invalid' });
          }
        } else if (notificationMessage.related_entity_type === 'property_ownership_request') {
            try {
                const property = await Property.get(notificationMessage.related_entity_id);
                setRelatedProperty(property);
            } catch (propertyError) {
                console.warn(`Could not fetch Property with ID ${notificationMessage.related_entity_id}. It might be deleted or inaccessible.`, propertyError);
                // Set relatedProperty to an invalid state to indicate the property is no longer available
                setRelatedProperty({ status: 'invalid', name: 'Property no longer available' });
            }
        }
      }

    } catch (error) {
      console.error("Error loading conversation:", error);
      toast({ title: "Error", description: "Failed to load conversation.", variant: "destructive" });
    }
    setIsLoading(false);
  }, [threadId, toast]);

  useEffect(() => {
    loadConversation();
  }, [loadConversation]);

  useEffect(() => {
    endOfMessagesRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const firstMessage = messages[0];
  if (isLoading) return <div className="flex items-center justify-center h-full">Loading conversation...</div>;

  return (
    <div className="flex flex-col h-full bg-slate-50">
      <div className="p-4 border-b flex justify-between items-center">
        <div>
          <h3 className="font-bold text-slate-800">{firstMessage?.subject}</h3>
          <p className="text-sm text-slate-500">Conversation with {firstMessage?.sender_email === currentUser.email ? firstMessage?.recipient_email : firstMessage?.sender_email}</p>
        </div>
        <Button variant="ghost" size="icon" onClick={onClose}><X className="w-4 h-4" /></Button>
      </div>
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map(msg => (
          <div key={msg.id} className={cn("flex gap-3", msg.sender_email === currentUser.email ? "justify-end" : "")}>
            <div className={cn("p-3 rounded-lg max-w-lg", msg.sender_email === currentUser.email ? "bg-blue-500 text-white" : "bg-white border")}>
              <p className="text-sm">{msg.content}</p>
              <p className="text-xs opacity-70 mt-2 text-right">{formatDistanceToNow(new Date(msg.created_date), { addSuffix: true })}</p>
            </div>
          </div>
        ))}
        {/* Action buttons for notifications */}
        {relatedShare && relatedShare.status === 'pending' && relatedShare.shared_with_email === currentUser.email && (
            <div className="p-4 bg-amber-50 border-t border-b text-center space-y-2">
                <p className="text-sm font-medium">You have been invited to collaborate on the property "{relatedShare.property_name}".</p>
                <div className="flex justify-center gap-2">
                    <Button size="sm" onClick={() => onAcceptShare(relatedShare)}><Check className="w-4 h-4 mr-2"/>Accept</Button>
                    <Button size="sm" variant="destructive" onClick={() => onDeclineShare(relatedShare)}><XCircle className="w-4 h-4 mr-2"/>Decline</Button>
                </div>
            </div>
        )}
        {relatedShare?.status === 'accepted' && <div className="p-2 text-center text-sm text-green-600">Invitation accepted.</div>}
        {relatedShare?.status === 'declined' && <div className="p-2 text-center text-sm text-red-600">Invitation declined.</div>}
        {relatedShare?.status === 'invalid' && <div className="p-2 text-center text-sm text-slate-500 bg-slate-100 rounded-md">This share invitation is no longer valid.</div>}

        {relatedProperty && relatedProperty.status !== 'invalid' && firstMessage.message_type === 'ownership_request' && firstMessage.recipient_email === currentUser.email && (
             <div className="p-4 bg-red-50 border border-red-200 text-center space-y-2">
                <p className="text-sm font-medium flex items-center justify-center gap-2"><AlertTriangle className="w-4 h-4 text-red-600" /> Ownership Transfer Request</p>
                <p className="text-sm">{firstMessage.sender_email} has requested to take ownership of the property "{relatedProperty.name}".</p>
                <p className="text-xs text-red-700">Warning: Accepting this is permanent and will transfer the property record to them.</p>
                <div className="flex justify-center gap-2">
                    <Button size="sm" variant="secondary" onClick={() => onAcceptOwnership(relatedProperty, firstMessage.sender_email, firstMessage.thread_id)}><Check className="w-4 h-4 mr-2"/>Accept Transfer</Button>
                    <Button size="sm" variant="destructive" onClick={() => onDeclineOwnership(firstMessage.thread_id)}><XCircle className="w-4 h-4 mr-2"/>Decline</Button>
                </div>
            </div>
        )}

        {relatedProperty?.status === 'invalid' && firstMessage.message_type === 'ownership_request' && (
            <div className="p-4 bg-slate-50 border border-slate-200 text-center space-y-2">
                <p className="text-sm text-slate-600">
                    <AlertTriangle className="w-4 h-4 inline mr-2" />
                    This ownership transfer request is no longer valid as the property has been deleted.
                </p>
            </div>
        )}

        <div ref={endOfMessagesRef} />
      </div>
      <div className="p-4 border-t bg-white">
        <Button onClick={() => onReply(firstMessage)} className="w-full">Reply</Button>
      </div>
    </div>
  );
};

// --- Main Page Component ---

export default function MessagesPage() {
  const [messages, setMessages] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('inbox');
  const [selectedThreadId, setSelectedThreadId] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [showNewMessageForm, setShowNewMessageForm] = useState(false);
  const [replyToMessage, setReplyToMessage] = useState(null);
  const { toast } = useToast();

  const loadAllData = useCallback(async () => {
    setIsLoading(true);
    try {
      const user = await User.me();
      setCurrentUser(user);
      const allMessages = await Message.list('-created_date');
      setMessages(allMessages);
    } catch (error) {
      console.error("Error loading messages:", error);
      toast({ title: "Error", description: "Could not load messages.", variant: "destructive" });
    }
    setIsLoading(false);
  }, [toast]);

  useEffect(() => {
    loadAllData();
  }, [loadAllData]);
  
  const getFilteredMessages = useCallback((tab) => {
    if (!currentUser) return [];

    let threads = {};

    const filtered = messages.filter(msg => {
        const isSender = msg.sender_email === currentUser.email;
        const isRecipient = msg.recipient_email === currentUser.email;

        switch(tab) {
            case 'inbox':
                return isRecipient && !msg.is_deleted_by_recipient && !msg.is_permanently_deleted_by_recipient;
            case 'sent':
                return isSender && !msg.is_deleted_by_sender && !msg.is_permanently_deleted_by_sender;
            case 'deleted':
                return (isRecipient && msg.is_deleted_by_recipient && !msg.is_permanently_deleted_by_recipient) || 
                       (isSender && msg.is_deleted_by_sender && !msg.is_permanently_deleted_by_sender);
            default:
                return false;
        }
    });

    filtered.forEach(msg => {
        if (!threads[msg.thread_id] || new Date(msg.created_date) > new Date(threads[msg.thread_id].created_date)) {
            threads[msg.thread_id] = msg;
        }
    });
    
    const uniqueMessages = Object.values(threads);
    
    if (searchQuery) {
        return uniqueMessages.filter(msg => 
            msg.subject?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            msg.content?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            msg.sender_email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            msg.recipient_email?.toLowerCase().includes(searchQuery.toLowerCase())
        );
    }
    
    return uniqueMessages;
  }, [messages, currentUser, searchQuery]);

  const inboxMessages = useMemo(() => getFilteredMessages('inbox'), [getFilteredMessages]);
  const sentMessages = useMemo(() => getFilteredMessages('sent'), [getFilteredMessages]);
  const deletedMessages = useMemo(() => getFilteredMessages('deleted'), [getFilteredMessages]);

  const openNewMessageForm = () => {
    setReplyToMessage(null);
    setShowNewMessageForm(true);
  };

  const handleReply = (message) => {
    setReplyToMessage(message);
    setShowNewMessageForm(true);
  };

  const handleSelectThread = (threadId) => {
    setSelectedThreadId(threadId);
    // Mark as read logic
    const threadMessages = messages.filter(m => m.thread_id === threadId && m.recipient_email === currentUser.email && !m.is_read);
    threadMessages.forEach(async msg => {
        try {
            await Message.update(msg.id, { is_read: true });
        } catch (error) {
            console.error(`Failed to mark message ${msg.id} as read`, error);
        }
    });
    // Optimistically update UI
    setMessages(prev => prev.map(m => threadMessages.some(tm => tm.id === m.id) ? { ...m, is_read: true } : m));
  };
  
  const handleAcceptShare = async (share) => {
    if (!share || !share.id) return;

    try {
      await acceptPropertyShare({ share_id: share.id });

      toast({
        title: "Property Share Accepted",
        description: `The property "${share.property_name}" has been added to your 'Shared to Me' list.`,
      });

      // Reload data to reflect changes
      loadAllData();
      // Close the conversation view after accepting the share
      setSelectedThreadId(null);
    } catch (error) {
      console.error("Error accepting property share:", error);
      const errorMessage = error.response?.data?.error || "Could not accept the property share invitation.";
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      });
    }
  };

  const handleDeclineShare = async (share) => {
      try {
          await PropertyShare.update(share.id, { status: 'declined' });
          toast({ title: "Share Declined", description: "You have declined the share invitation." });
          loadAllData();
      } catch (error) {
          console.error("Error declining share:", error);
          toast({ title: "Error", description: "Could not decline share.", variant: "destructive" });
      }
  };

  const handleAcceptOwnership = async (property, newOwnerEmail, threadId) => {
    try {
        await Property.update(property.id, { created_by_user: newOwnerEmail, owner_id: null, ownership_type: 'owned' });
        await Message.create({
            sender_email: currentUser.email,
            recipient_email: newOwnerEmail,
            subject: `Re: Ownership Transfer for ${property.name}`,
            content: `The ownership transfer for "${property.name}" has been approved. The property is now in your portfolio.`,
            thread_id: threadId,
            sender_type: 'property_manager',
            recipient_type: 'property_manager',
        });
        toast({ title: "Ownership Transferred", description: `"${property.name}" has been transferred.` });
        loadAllData();
    } catch (error) {
        console.error("Error transferring ownership:", error);
        toast({ title: "Error", description: "Could not transfer ownership.", variant: "destructive" });
    }
  };
  
  const handleDeclineOwnership = async (threadId) => {
      try {
          const threadMessages = await Message.filter({ thread_id: threadId });
          const originalRequester = threadMessages.find(m => m.message_type === 'ownership_request');
          if (originalRequester) {
              await Message.create({
                  sender_email: currentUser.email,
                  recipient_email: originalRequester.sender_email,
                  subject: `Re: ${originalRequester.subject}`,
                  content: "Your request for ownership transfer has been declined.",
                  thread_id: threadId,
                  sender_type: 'property_manager',
                  recipient_type: 'property_manager',
              });
          }
          toast({ title: "Request Declined", description: "You have declined the ownership transfer request." });
          loadAllData();
      } catch(e) {
          console.error("Error declining ownership:", e);
          toast({ title: "Error", description: "Could not decline ownership request.", variant: "destructive" });
      }
  };

  const handleDelete = async (isPermanent = false) => {
      if (!selectedThreadId || !currentUser) return;
      const isSender = messages.find(m => m.thread_id === selectedThreadId)?.sender_email === currentUser.email;
      
      const updates = messages
          .filter(m => m.thread_id === selectedThreadId)
          .map(msg => {
              const updateData = {};
              if (msg.sender_email === currentUser.email) {
                  updateData[isPermanent ? 'is_permanently_deleted_by_sender' : 'is_deleted_by_sender'] = true;
              }
              if (msg.recipient_email === currentUser.email) {
                  updateData[isPermanent ? 'is_permanently_deleted_by_recipient' : 'is_deleted_by_recipient'] = true;
              }
              return Message.update(msg.id, updateData);
          });
      
      try {
          await Promise.all(updates);
          toast({ title: "Success", description: `Conversation moved to ${isPermanent ? 'deleted permanently' : 'trash'}.` });
          setSelectedThreadId(null);
          loadAllData();
      } catch (error) {
          console.error("Error deleting conversation:", error);
          toast({ title: "Error", description: "Failed to delete conversation.", variant: "destructive" });
      }
  };

  const handleRestore = async () => {
      if (!selectedThreadId || !currentUser) return;
      const updates = messages
          .filter(m => m.thread_id === selectedThreadId)
          .map(msg => {
              const updateData = {};
              if (msg.sender_email === currentUser.email) updateData.is_deleted_by_sender = false;
              if (msg.recipient_email === currentUser.email) updateData.is_deleted_by_recipient = false;
              return Message.update(msg.id, updateData);
          });

      try {
          await Promise.all(updates);
          toast({ title: "Success", description: "Conversation restored." });
          loadAllData();
      } catch (error) {
          console.error("Error restoring conversation:", error);
          toast({ title: "Error", description: "Failed to restore conversation.", variant: "destructive" });
      }
  };

  const currentList = activeTab === 'inbox' ? inboxMessages : activeTab === 'sent' ? sentMessages : deletedMessages;
  
  return (
    <>
      <div className="p-6 md:p-8 min-h-screen">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-3xl font-bold text-slate-800 mb-8">Messages</h1>

          <div className="grid grid-cols-12 gap-6 h-[calc(100vh-12rem)]">
            {/* Sidebar Navigation */}
            <div className="col-span-3">
              <Card className="h-full flex flex-col">
                <CardHeader className="pb-4">
                  <div className="space-y-2">
                    <Button 
                      onClick={openNewMessageForm}
                      className="w-full justify-start"
                    >
                      <Edit className="w-4 h-4 mr-2" />
                      Compose
                    </Button>
                    <Input
                      placeholder="Search messages..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                  </div>
                </CardHeader>
                <CardContent className="flex-grow p-2 overflow-y-auto">
                  <nav className="space-y-1">
                    <Button variant={activeTab === 'inbox' ? 'secondary' : 'ghost'} className="w-full justify-start gap-2" onClick={() => setActiveTab('inbox')}>
                        <Inbox className="w-4 h-4" /> Inbox <Badge className="ml-auto">{inboxMessages.length}</Badge>
                    </Button>
                    <Button variant={activeTab === 'sent' ? 'secondary' : 'ghost'} className="w-full justify-start gap-2" onClick={() => setActiveTab('sent')}>
                        <Send className="w-4 h-4" /> Sent <Badge className="ml-auto">{sentMessages.length}</Badge>
                    </Button>
                    <Button variant={activeTab === 'deleted' ? 'secondary' : 'ghost'} className="w-full justify-start gap-2" onClick={() => setActiveTab('deleted')}>
                        <Trash2 className="w-4 h-4" /> Deleted <Badge className="ml-auto">{deletedMessages.length}</Badge>
                    </Button>
                  </nav>
                </CardContent>
              </Card>
            </div>
            
            {/* Message List */}
            <div className="col-span-3">
              <Card className="h-full flex flex-col">
                <CardHeader>
                    <CardTitle className="capitalize">{activeTab}</CardTitle>
                </CardHeader>
                <CardContent className="flex-grow p-2 overflow-y-auto">
                    {isLoading && <div className="text-center p-4">Loading...</div>}
                    {!isLoading && currentList.length === 0 && (
                      <div className="text-center p-4 text-slate-500 h-full flex items-center justify-center">No messages in {activeTab}.</div>
                    )}
                    <div className="space-y-1">
                        {currentList.map(msg => (
                            <MessageListItem key={msg.id} msg={msg} onSelect={handleSelectThread} isActive={selectedThreadId === msg.thread_id} tab={activeTab}/>
                        ))}
                    </div>
                </CardContent>
              </Card>
            </div>

            {/* Conversation View */}
            <div className="col-span-6">
              <Card className="h-full flex flex-col">
                {selectedThreadId ? (
                    <div className="flex-grow flex flex-col">
                        <div className="p-2 border-b flex gap-2">
                           {activeTab === 'deleted' ? (
                                <>
                                    <Button variant="outline" size="sm" onClick={handleRestore}><RotateCcw className="w-4 h-4 mr-2"/> Restore</Button>
                                    <Button variant="destructive" size="sm" onClick={() => handleDelete(true)}><Trash2 className="w-4 h-4 mr-2"/> Delete Permanently</Button>
                                </>
                           ) : (
                                <Button variant="destructive" size="sm" onClick={() => handleDelete(false)}><Trash2 className="w-4 h-4 mr-2"/> Delete</Button>
                           )}
                        </div>
                        <ConversationView
                            threadId={selectedThreadId}
                            currentUser={currentUser}
                            onClose={() => setSelectedThreadId(null)}
                            onReply={handleReply}
                            onAcceptShare={handleAcceptShare}
                            onDeclineShare={handleDeclineShare}
                            onAcceptOwnership={handleAcceptOwnership}
                            onDeclineOwnership={handleDeclineOwnership}
                        />
                    </div>
                ) : (
                  <div className="flex items-center justify-center h-full text-slate-500">
                    <div className="text-center">
                      <MessageSquare className="w-12 h-12 mx-auto mb-2" />
                      <p>Select a message to view the conversation</p>
                    </div>
                  </div>
                )}
              </Card>
            </div>
          </div>
        </div>
      </div>

      <NewMessageForm
        isOpen={showNewMessageForm}
        onClose={() => setShowNewMessageForm(false)}
        currentUser={currentUser}
        onMessageSent={loadAllData}
        replyToMessage={replyToMessage}
      />
    </>
  );
}
