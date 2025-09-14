import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, Clock, MapPin } from 'lucide-react';
import { useData } from '@/contexts/DataContext';

const CalendarPage = () => {
  const { events: apiEvents } = useData();
  const [events, setEvents] = useState([]);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());

  useEffect(() => {
    if (apiEvents) {
      setEvents(apiEvents);
    } else {
      // Mock data for demonstration
      setEvents([
        { id: 1, title: 'Reunião Trimestral', date: '2025-01-15 10:00:00', auditorium_name: 'Auditório Principal', organizer_name: 'Admin User' },
        { id: 2, title: 'Workshop de React', date: '2025-01-20 14:00:00', auditorium_name: 'Sala Alpha', organizer_name: 'João Silva' },
        { id: 3, title: 'Apresentação de Projetos', date: '2025-01-25 09:00:00', auditorium_name: 'Auditório Principal', organizer_name: 'Maria Santos' }
      ]);
    }
  }, [apiEvents]);

  const getDaysInMonth = (date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();

    const days = [];

    // Add empty cells for days before the first day of the month
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(null);
    }

    // Add days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      days.push(new Date(year, month, day));
    }

    return days;
  };

  const getEventsForDate = (date) => {
    if (!date) return [];
    const dateStr = date.toISOString().split('T')[0];
    return events.filter(event => {
      const eventDate = new Date(event.date).toISOString().split('T')[0];
      return eventDate === dateStr;
    });
  };

  const navigateMonth = (direction) => {
    setCurrentDate(prevDate => {
      const newDate = new Date(prevDate);
      newDate.setMonth(newDate.getMonth() + direction);
      return newDate;
    });
  };

  const goToToday = () => {
    setCurrentDate(new Date());
    setSelectedDate(new Date());
  };

  const monthNames = [
    'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
    'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
  ];

  const dayNames = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

  const days = getDaysInMonth(currentDate);
  const selectedDateEvents = getEventsForDate(selectedDate);

  return (
    <>
      <Helmet>
        <title>Calendário - Agenda Interna</title>
        <meta name="description" content="Visualize os eventos em formato de calendário." />
      </Helmet>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-3xl font-bold">Calendário de Eventos</h1>
          <Button onClick={goToToday} variant="outline">
            <CalendarIcon className="mr-2 h-4 w-4" />
            Hoje
          </Button>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {/* Calendar */}
          <div className="md:col-span-2">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>
                    {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
                  </CardTitle>
                  <div className="flex gap-2">
                    <Button variant="outline" size="icon" onClick={() => navigateMonth(-1)}>
                      <ChevronLeft className="h-4 w-4" />
                    </Button>
                    <Button variant="outline" size="icon" onClick={() => navigateMonth(1)}>
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-7 gap-1">
                  {/* Day headers */}
                  {dayNames.map(day => (
                    <div key={day} className="p-2 text-center font-semibold text-sm text-muted-foreground">
                      {day}
                    </div>
                  ))}

                  {/* Calendar days */}
                  {days.map((date, index) => {
                    const dayEvents = getEventsForDate(date);
                    const isSelected = date && selectedDate && date.toDateString() === selectedDate.toDateString();
                    const isToday = date && date.toDateString() === new Date().toDateString();

                    return (
                      <div
                        key={index}
                        className={`min-h-[80px] p-2 border cursor-pointer hover:bg-accent transition-colors ${
                          isSelected ? 'bg-primary/10 border-primary' : 'border-border'
                        } ${isToday ? 'bg-accent/50' : ''}`}
                        onClick={() => date && setSelectedDate(date)}
                      >
                        {date && (
                          <>
                            <div className={`text-sm font-medium ${isToday ? 'text-primary font-bold' : ''}`}>
                              {date.getDate()}
                            </div>
                            <div className="mt-1 space-y-1">
                              {dayEvents.slice(0, 2).map(event => (
                                <div
                                  key={event.id}
                                  className="text-xs bg-primary/20 text-primary rounded px-1 py-0.5 truncate"
                                  title={event.title}
                                >
                                  {event.title}
                                </div>
                              ))}
                              {dayEvents.length > 2 && (
                                <div className="text-xs text-muted-foreground">
                                  +{dayEvents.length - 2} mais
                                </div>
                              )}
                            </div>
                          </>
                        )}
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Selected Date Events */}
          <div>
            <Card>
              <CardHeader>
                <CardTitle>
                  {selectedDate ? selectedDate.toLocaleDateString('pt-BR', {
                    weekday: 'long',
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  }) : 'Selecione uma data'}
                </CardTitle>
              </CardHeader>
              <CardContent>
                {selectedDateEvents.length === 0 ? (
                  <p className="text-muted-foreground text-center py-8">
                    Nenhum evento nesta data
                  </p>
                ) : (
                  <div className="space-y-3">
                    {selectedDateEvents.map(event => (
                      <div key={event.id} className="border rounded-lg p-3">
                        <h4 className="font-semibold text-sm">{event.title}</h4>
                        <div className="mt-2 space-y-1 text-xs text-muted-foreground">
                          <div className="flex items-center">
                            <Clock className="mr-1 h-3 w-3" />
                            {new Date(event.date).toLocaleTimeString('pt-BR', {
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </div>
                          <div className="flex items-center">
                            <MapPin className="mr-1 h-3 w-3" />
                            {event.auditorium_name}
                          </div>
                          <div className="flex items-center">
                            <span className="px-2 py-1 text-xs border rounded-md bg-background">
                              {event.organizer_name}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Quick Stats */}
            <Card className="mt-4">
              <CardHeader>
                <CardTitle className="text-lg">Resumo do Mês</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Total de eventos:</span>
                    <span className="px-2 py-1 text-xs bg-secondary rounded-md">{events.length}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Eventos neste mês:</span>
                    <span className="px-2 py-1 text-xs bg-secondary rounded-md">
                      {events.filter(event => {
                        const eventDate = new Date(event.date);
                        return eventDate.getMonth() === currentDate.getMonth() &&
                               eventDate.getFullYear() === currentDate.getFullYear();
                      }).length}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </motion.div>
    </>
  );
};

export default CalendarPage;