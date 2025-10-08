
import React, { useState, useEffect, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ImportantDate } from "@/api/entities";
import { Property } from "@/api/entities";
import { PropertyShare } from "@/api/entities";
import { Tenant } from "@/api/entities";
import { Transaction } from "@/api/entities";
import { User } from "@/api/entities";
import { Lease } from '@/api/entities';
import { format, isToday, parseISO, isPast, startOfToday, isSameDay, startOfMonth, endOfMonth, isWithinInterval } from 'date-fns';
import { Plus, CheckCircle, Calendar as CalendarIcon, ClipboardList, Search, ChevronDown, ChevronUp } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Calendar } from "@/components/ui/calendar";
import { Label } from '@/components/ui/label';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import CalendarSyncModal from "../components/calendar/CalendarSyncModal";

// Utility function for badge colors
function getEventTypeBadgeColor(type) {
  switch (type) {
    case 'cheque_due':
      return 'bg-amber-100 text-amber-800';
    case 'lease_end':
      return 'bg-red-100 text-red-800';
    case 'rent_due':
      return 'bg-purple-100 text-purple-800';
    case 'service_charge':
      return 'bg-cyan-100 text-cyan-800';
    case 'ground_rent':
      return 'bg-lime-100 text-lime-800';
    default:
      return 'bg-slate-100 text-slate-800';
  }
}

// Placeholder for new event form
function NewImportantDateForm({ show, onClose, onSave, eventToEdit }) {
    if (!show) return null;
    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <Card className="w-full max-w-lg p-6">
                <CardHeader>
                    <CardTitle>{eventToEdit ? 'Edit Event' : 'Add New Event'}</CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-gray-600 mb-4">This is a placeholder for the event creation/edit form. Implement your form fields here.</p>
                    <div className="mt-4 flex justify-end gap-2">
                        <Button variant="outline" onClick={onClose}>Cancel</Button>
                        <Button onClick={() => onSave({})} disabled={true}>Save Event</Button>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}

// Detail modal
function ImportantDateDetail({ show, onClose, event, onToggleComplete, onDelete }) {
    if (!show || !event) return null;
    const eventDate = event.date instanceof Date ? event.date : parseISO(event.date);
    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <Card className="w-full max-w-lg p-6">
                <CardHeader>
                    <CardTitle className="flex justify-between items-center">
                        Event Details
                        <Button variant="ghost" size="sm" onClick={onClose}>X</Button>
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <h3 className="text-2xl font-bold text-slate-800 mb-2">{event.title}</h3>
                    <p className="text-md text-slate-600 mb-1">
                        <span className="font-semibold">Date:</span> {format(eventDate, 'MMM d, yyyy')}
                        {event.start_time && ` at ${event.start_time}`}
                    </p>
                    <Badge className={`text-xs ${getEventTypeBadgeColor(event.type)} mb-2`}>
                        {event.type?.replace(/_/g, ' ') || 'Custom'}
                    </Badge>
                    {event.description && <p className="text-slate-700 mb-2">{event.description}</p>}
                    <p className="text-slate-600">
                        <span className="font-semibold">Status:</span> {event.is_completed ? 'Completed' : 'Pending'}
                    </p>
                    <div className="mt-6 flex justify-end gap-2">
                        <Button variant="outline" onClick={() => onToggleComplete(event)}>
                            {event.is_completed ? 'Mark as Pending' : 'Mark as Complete'}
                        </Button>
                        <Button variant="destructive" onClick={() => onDelete(event.id)}>Delete</Button>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}

const EventItem = ({ event, onClick }) => (
    <div
        className={`p-3 rounded-lg border cursor-pointer hover:shadow-md transition-all ${
            event.is_completed ? 'bg-green-50 border-green-200' : 'bg-white border-slate-200'
        }`}
        onClick={onClick}
    >
        <div className="flex justify-between items-start">
            <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                    <Badge className={`text-xs ${getEventTypeBadgeColor(event.type)}`}>
                        {event.type?.replace(/_/g, ' ') || 'Custom'}
                    </Badge>
                    {event.is_completed && <CheckCircle className="w-4 h-4 text-green-600" />}
                </div>
                <h4 className={`font-semibold text-slate-800 text-sm ${event.is_completed ? 'line-through' : ''}`}>
                    {event.title}
                </h4>
                <p className="text-xs text-slate-500 mt-1">
                    {format(parseISO(event.date), 'MMM d, yyyy')}
                    {event.start_time && ` at ${event.start_time}`}
                </p>
            </div>
        </div>
    </div>
);

export default function CalendarPage() {
    const [importantDates, setImportantDates] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [currentUser, setCurrentUser] = useState(null);
    const [properties, setProperties] = useState([]);
    const [tenants, setTenants] = useState([]);
    const [transactions, setTransactions] = useState([]);
    const [leases, setLeases] = useState([]);

    const [showForm, setShowForm] = useState(false);
    const [eventToEdit, setEventToEdit] = useState(null);
    const [viewingEvent, setViewingEvent] = useState(null);
    const [showSyncModal, setShowSyncModal] = useState(false);

    const [filters, setFilters] = useState({
        type: 'all',
        entityType: 'all',
        isCompleted: 'all',
        search: ''
    });
    
    const [selectedDate, setSelectedDate] = useState(startOfToday());
    const [currentMonth, setCurrentMonth] = useState(startOfToday());
    const [searchOpen, setSearchOpen] = useState(false);

    useEffect(() => {
        loadData();
        
        // Check if user was redirected from successful Google connection
        const urlParams = new URLSearchParams(window.location.search);
        if (urlParams.get('googleConnected') === '1') {
            // Remove the parameter from URL
            window.history.replaceState({}, document.title, window.location.pathname);
            // Show success message
            setTimeout(() => {
                alert('Google Calendar connected successfully! You can now sync your events.');
                // Reload user data to show the updated connection status
                loadData();
            }, 500);
        }
    }, []);

    const loadData = async () => {
        setIsLoading(true);
        try {
            const user = await User.me();
            setCurrentUser(user);
            const userEmail = user.email;

            const [eventsData, propertiesData, tenantsData, leasesData, sharesData] = await Promise.all([
                ImportantDate.filter({ created_by: userEmail }, '-date'),
                Property.list('-created_date'),
                Tenant.list('-created_date'),
                Lease.filter({ created_by: userEmail }),
                PropertyShare.list('-created_date')
            ]);
            
            const ownProperties = (propertiesData || []).filter(p => p && p.created_by === userEmail);
            const acceptedShares = (sharesData || []).filter(s => s && s.shared_with_email === userEmail && s.status === 'accepted');
            const sharedPropertyIds = acceptedShares.map(s => s.property_id);
            const sharedProperties = (propertiesData || []).filter(p => p && sharedPropertyIds.includes(p.id));
            
            const allUserAccessibleProperties = [...ownProperties, ...sharedProperties].filter((p, index, arr) => 
                p && arr.findIndex(prop => prop && prop.id === p.id) === index
            );
            
            setProperties(allUserAccessibleProperties);
            setTenants(tenantsData || []);
            setLeases(leasesData || []);
            setImportantDates(eventsData || []);

            await generateLeaseEndEvents(leasesData || [], userEmail, eventsData || []);
        } catch (error) {
            console.error("Error loading calendar data:", error);
            setImportantDates([]);
        }
        setIsLoading(false);
    };

    const generateLeaseEndEvents = async (leases, userEmail, existingEvents) => {
        const eventsToCreate = [];
        for (const lease of leases) {
            if (lease.lease_end_date) {
                 const existingLeaseEvent = existingEvents.find(e =>
                    e.related_entity_id === `lease_${lease.id}` && e.type === 'lease_end'
                );
                if (!existingLeaseEvent) {
                    const leaseEndDate = parseISO(lease.lease_end_date);
                    eventsToCreate.push({
                        title: `Lease End: Property ID ${lease.property_id}`,
                        date: format(leaseEndDate, 'yyyy-MM-dd'),
                        type: 'lease_end',
                        related_entity_id: `lease_${lease.id}`,
                        is_completed: false,
                        created_by: userEmail
                    });
                }
            }
        }
        if (eventsToCreate.length > 0) {
            await ImportantDate.bulkCreate(eventsToCreate);
            loadData();
        }
    };

    const handleSaveEvent = async (eventData) => {
        setIsLoading(true);
        try {
            if (eventData.id) {
                await ImportantDate.update(eventData.id, eventData);
            } else {
                await ImportantDate.create({ ...eventData, created_by: currentUser.email });
            }
            loadData();
            setShowForm(false);
            setEventToEdit(null);
        } catch (error) {
            console.error("Error saving event:", error);
        }
        setIsLoading(false);
    };

    const handleDeleteEvent = async (eventId) => {
        setIsLoading(true);
        try {
            await ImportantDate.delete(eventId);
            setImportantDates(prev => prev.filter(event => event.id !== eventId));
            setViewingEvent(null);
        } catch (error) {
            console.error("Error deleting event:", error);
        }
        setIsLoading(false);
    };

    const toggleComplete = async (eventToToggle) => {
        try {
            const updatedEvent = await ImportantDate.update(eventToToggle.id, { is_completed: !eventToToggle.is_completed });
            setImportantDates(prev => prev.map(e => (e.id === updatedEvent.id ? updatedEvent : e)));
            if (viewingEvent && viewingEvent.id === updatedEvent.id) {
                setViewingEvent(prev => ({ ...prev, is_completed: updatedEvent.is_completed }));
            }
        } catch (error) {
            console.error("Error updating event status:", error);
        }
    };
    
    const filteredEvents = useMemo(() => {
        return (importantDates || []).filter(event => {
            if (!event || !event.date) return false;
            const matchesType = filters.type === 'all' || event.type === filters.type;
            const matchesEntityType = filters.entityType === 'all' || event.related_entity_type === filters.entityType;
            const matchesCompletion = filters.isCompleted === 'all' || (filters.isCompleted === 'completed' ? event.is_completed : !event.is_completed);
            const matchesSearch = !filters.search || event.title?.toLowerCase().includes(filters.search.toLowerCase()) || event.description?.toLowerCase().includes(filters.search.toLowerCase());
            return matchesType && matchesEntityType && matchesCompletion && matchesSearch;
        });
    }, [importantDates, filters]);
    
    const monthlyEvents = useMemo(() => {
        const monthStart = startOfMonth(currentMonth);
        const monthEnd = endOfMonth(currentMonth);
        return filteredEvents
            .filter(event => {
                if (!event || !event.date) return false;
                const eventDate = parseISO(event.date);
                return isWithinInterval(eventDate, { start: monthStart, end: monthEnd });
            })
            .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    }, [filteredEvents, currentMonth]);

    const dailyEvents = useMemo(() => {
        if (!selectedDate) return [];
        return filteredEvents
            .filter(event => {
                if (!event || !event.date) return false;
                return isSameDay(parseISO(event.date), selectedDate);
            })
            .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    }, [filteredEvents, selectedDate]);

    const eventDays = useMemo(() => {
      return filteredEvents.map(event => parseISO(event.date));
    }, [filteredEvents]);

    const eventTitles = useMemo(() => {
        return [...new Set(importantDates.map(event => event.title).filter(Boolean))];
    }, [importantDates]);

    return (
        <div className="p-6 md:p-8 min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
            <div className="max-w-7xl mx-auto space-y-8">
                {/* Header */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                    <div>
                        <h1 className="text-3xl md:text-4xl font-bold text-slate-800 mb-2">
                            Calendar
                        </h1>
                        <p className="text-slate-600 font-medium">
                            Manage important dates and events ({filteredEvents.length} events)
                        </p>
                    </div>
                    <div className="flex gap-3">
                        <Button
                            variant="outline"
                            onClick={() => setShowSyncModal(true)}
                            className="bg-white border-slate-200 hover:bg-slate-50"
                        >
                            <CalendarIcon className="w-4 h-4 mr-2" />
                            Sync Calendars
                        </Button>
                        <Button 
                            onClick={() => { setEventToEdit(null); setShowForm(true); }}
                            className="bg-gradient-to-r from-slate-800 to-slate-700 hover:from-slate-700 hover:to-slate-600 shadow-lg"
                        >
                            <Plus className="w-5 h-5 mr-2" />
                            Add Event
                        </Button>
                    </div>
                </div>

                {/* Filters Card */}
                <Card className="bg-white/80 backdrop-blur-sm border-slate-200">
                    <CardContent className="p-6">
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                            {/* Search with Autocomplete */}
                            <div className="space-y-2">
                                <Label htmlFor="search">Search Events</Label>
                                <Popover open={searchOpen} onOpenChange={setSearchOpen}>
                                    <PopoverTrigger asChild>
                                        <div className="relative">
                                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
                                            <Input
                                                placeholder="Search by title or description..."
                                                value={filters.search}
                                                onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
                                                onFocus={() => setSearchOpen(true)}
                                                className="pl-9"
                                            />
                                        </div>
                                    </PopoverTrigger>
                                    <PopoverContent className="w-80 p-0" align="start">
                                        <Command>
                                            <CommandInput placeholder="Search events..." value={filters.search} onValueChange={(value) => setFilters(prev => ({ ...prev, search: value }))} />
                                            <CommandList>
                                                <CommandEmpty>No events found.</CommandEmpty>
                                                <CommandGroup>
                                                    {eventTitles
                                                        .filter(title => title.toLowerCase().includes(filters.search.toLowerCase()))
                                                        .slice(0, 5)
                                                        .map((title, index) => (
                                                            <CommandItem
                                                                key={index}
                                                                onSelect={() => {
                                                                    setFilters(prev => ({ ...prev, search: title }));
                                                                    setSearchOpen(false);
                                                                }}
                                                            >
                                                                {title}
                                                            </CommandItem>
                                                        ))
                                                    }
                                                </CommandGroup>
                                            </CommandList>
                                        </Command>
                                    </PopoverContent>
                                </Popover>
                            </div>

                            {/* Event Type Filter */}
                            <div className="space-y-2">
                                <Label>Event Type</Label>
                                <Select value={filters.type} onValueChange={(value) => setFilters(prev => ({ ...prev, type: value }))}>
                                    <SelectTrigger><SelectValue placeholder="All Types" /></SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All Types</SelectItem>
                                        <SelectItem value="cheque_due">Cheque Due</SelectItem>
                                        <SelectItem value="lease_end">Lease End</SelectItem>
                                        <SelectItem value="rent_due">Rent Due</SelectItem>
                                        <SelectItem value="service_charge">Service Charge</SelectItem>
                                        <SelectItem value="ground_rent">Ground Rent</SelectItem>
                                        <SelectItem value="custom">Custom Events</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            {/* Related Entity Filter */}
                            <div className="space-y-2">
                                <Label>Related To</Label>
                                <Select value={filters.entityType} onValueChange={(value) => setFilters(prev => ({ ...prev, entityType: value }))}>
                                    <SelectTrigger><SelectValue placeholder="All Entities" /></SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All Entities</SelectItem>
                                        <SelectItem value="tenant">Tenants</SelectItem>
                                        <SelectItem value="property">Properties</SelectItem>
                                        <SelectItem value="transaction">Transactions</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            {/* Completion Status Filter */}
                            <div className="space-y-2">
                                <Label>Status</Label>
                                <Select value={filters.isCompleted} onValueChange={(value) => setFilters(prev => ({ ...prev, isCompleted: value }))}>
                                    <SelectTrigger><SelectValue placeholder="All Status" /></SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All Status</SelectItem>
                                        <SelectItem value="pending">Pending</SelectItem>
                                        <SelectItem value="completed">Completed</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Calendar and Events */}
                <div className="grid lg:grid-cols-3 gap-8">
                    {/* Left Column: Calendar + Daily Events */}
                    <div className="lg:col-span-2 space-y-8">
                        <Card className="bg-white/80 backdrop-blur-sm border-slate-200 shadow-lg p-0">
                            <Calendar
                                mode="single"
                                selected={selectedDate}
                                onSelect={(date) => setSelectedDate(date || startOfToday())}
                                month={currentMonth}
                                onMonthChange={setCurrentMonth}
                                className="p-4"
                                modifiers={{ event: eventDays }}
                                modifiersClassNames={{
                                  event: 'bg-blue-500/20 text-blue-800 rounded-full',
                                  today: 'bg-blue-600 text-white',
                                }}
                            />
                        </Card>

                        {/* Daily Events */}
                        <Card className="bg-white/80 backdrop-blur-sm border-slate-200 shadow-lg">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <ClipboardList className="w-5 h-5" />
                                    Events for {format(selectedDate, 'MMMM d, yyyy')}
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-3 max-h-96 overflow-y-auto">
                                    {isLoading ? <p className="text-center py-8 text-slate-500">Loading events...</p> : dailyEvents.length === 0 ? (
                                        <div className="text-center py-8 text-slate-500">
                                            No events scheduled for this day.
                                        </div>
                                    ) : (
                                        dailyEvents.map((event) => (
                                            <EventItem key={`daily-${event.id}`} event={event} onClick={() => setViewingEvent(event)} />
                                        ))
                                    )}
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Right Column: Monthly Events */}
                    <div className="lg:col-span-1">
                        <Card className="bg-white/80 backdrop-blur-sm border-slate-200 shadow-lg">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <ClipboardList className="w-5 h-5" />
                                    Events in {format(currentMonth, 'MMMM yyyy')}
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-3 max-h-[calc(100vh-20rem)] overflow-y-auto">
                                    {isLoading ? <p className="text-center py-8 text-slate-500">Loading events...</p> : monthlyEvents.length === 0 ? (
                                        <div className="text-center py-8 text-slate-500">
                                            No events found for this month.
                                        </div>
                                    ) : (
                                        monthlyEvents.map((event) => (
                                            <EventItem key={`monthly-${event.id}`} event={event} onClick={() => setViewingEvent(event)} />
                                        ))
                                    )}
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>

            </div>

            {/* Modals */}
            <NewImportantDateForm show={showForm} onClose={() => { setShowForm(false); setEventToEdit(null); }} onSave={handleSaveEvent} eventToEdit={eventToEdit} />
            <ImportantDateDetail show={!!viewingEvent} onClose={() => setViewingEvent(null)} event={viewingEvent} onToggleComplete={toggleComplete} onDelete={handleDeleteEvent} />

            {/* Calendar Sync Modal */}
            <CalendarSyncModal
                isOpen={showSyncModal}
                onClose={() => setShowSyncModal(false)}
                events={filteredEvents}
                onSyncComplete={() => {
                    setShowSyncModal(false);
                    loadData();
                }}
            />
        </div>
    );
}
