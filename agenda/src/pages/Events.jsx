import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { PlusCircle, MoreHorizontal, Edit, Trash2 } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { useToast } from '@/components/ui/use-toast';
import { useData } from '@/contexts/DataContext';

const Events = () => {
  const { auditoriums, events: apiEvents, createEvent, deleteEvent, loading } = useData();
  const [events, setEvents] = useState([]);
  const [open, setOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);
  const [time, setTime] = useState('');
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    date: '',
    auditorium_id: ''
  });
  const { toast } = useToast();

  useEffect(() => {
    if (apiEvents) {
      setEvents(apiEvents);
    }
  }, [apiEvents]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleAddEvent = async (e) => {
    e.preventDefault();

    if (!formData.title || !formData.auditorium_id || !formData.date || !time) {
      toast({
        title: 'Erro!',
        description: 'Preencha todos os campos obrigatórios.',
        variant: 'destructive',
      });
      return;
    }

    // Combine date and time
    const dateTime = new Date(`${formData.date}T${time}`);
    const formattedDate = dateTime.toISOString().slice(0, 19).replace('T', ' ');

    try {
      await createEvent({
        title: formData.title,
        description: formData.description,
        date: formattedDate,
        auditorium_id: parseInt(formData.auditorium_id),
      });

      setOpen(false);
      setTime('');
      setFormData({ title: '', description: '', date: '', auditorium_id: '' });
      toast({
        title: 'Sucesso!',
        description: 'Novo evento criado.',
      });
    } catch (error) {
      toast({
        title: 'Erro!',
        description: 'Erro ao criar evento: ' + error.message,
        variant: 'destructive',
      });
    }
  };

  const handleEdit = (event) => {
    const eventDate = new Date(event.date);
    setEditingEvent(event);
    setFormData({
      title: event.title,
      description: event.description || '',
      date: eventDate.toISOString().split('T')[0],
      auditorium_id: event.auditorium_id.toString()
    });
    setTime(eventDate.toTimeString().slice(0, 5));
    setOpen(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Tem certeza que deseja excluir este evento?')) {
      try {
        await deleteEvent(id);
        toast({
          title: 'Sucesso!',
          description: 'Evento excluído.',
        });
        // Refresh local list
        setEvents(prev => prev.filter(ev => ev.id !== id));
      } catch (error) {
        toast({
          title: 'Erro!',
          description: 'Erro ao excluir evento: ' + error.message,
          variant: 'destructive',
        });
      }
    }
  };

  const openCreateDialog = () => {
    setEditingEvent(null);
    setFormData({ title: '', description: '', date: '', auditorium_id: '' });
    setTime('');
    setOpen(true);
  };

  return (
    <>
      <Helmet>
        <title>Gerenciar Eventos - Agenda Interna</title>
        <meta name="description" content="Adicionar e gerenciar eventos." />
      </Helmet>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-3xl font-bold">Eventos</h1>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button onClick={openCreateDialog}>
                <PlusCircle className="mr-2 h-4 w-4" /> Adicionar Evento
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px]">
              <DialogHeader>
                <DialogTitle>{editingEvent ? 'Editar Evento' : 'Adicionar Novo Evento'}</DialogTitle>
                <DialogDescription>
                  {editingEvent ? 'Atualize os detalhes do evento.' : 'Preencha os detalhes para cadastrar um novo evento.'}
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleAddEvent}>
                <div className="grid gap-4 py-4">
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="title" className="text-right">Título</Label>
                    <Input
                      id="title"
                      name="title"
                      value={formData.title}
                      onChange={handleInputChange}
                      placeholder="Título do evento"
                      className="col-span-3"
                      required
                    />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="description" className="text-right">Descrição</Label>
                    <Input
                      id="description"
                      name="description"
                      value={formData.description}
                      onChange={handleInputChange}
                      placeholder="Descrição do evento"
                      className="col-span-3"
                    />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="date" className="text-right">Data</Label>
                    <Input
                      id="date"
                      name="date"
                      type="date"
                      value={formData.date}
                      onChange={handleInputChange}
                      className="col-span-3"
                      required
                    />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="time" className="text-right">Horário</Label>
                    <Input
                      id="time"
                      name="time"
                      type="time"
                      value={time}
                      onChange={(e) => setTime(e.target.value)}
                      className="col-span-3"
                      required
                    />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="auditorium_id" className="text-right">Auditório</Label>
                    <select
                      id="auditorium_id"
                      name="auditorium_id"
                      value={formData.auditorium_id}
                      onChange={handleInputChange}
                      className="col-span-3 flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                      required
                    >
                      <option value="">Selecione um auditório</option>
                      {auditoriums.map(aud => (
                        <option key={aud.id} value={aud.id}>
                          {aud.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <DialogFooter>
                  <Button type="submit" disabled={loading}>
                    {loading ? 'Salvando...' : (editingEvent ? 'Atualizar' : 'Salvar')}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Próximos Eventos</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-xs text-muted-foreground uppercase bg-accent">
                  <tr>
                    <th scope="col" className="px-6 py-3">Título</th>
                    <th scope="col" className="px-6 py-3">Descrição</th>
                    <th scope="col" className="px-6 py-3">Data</th>
                    <th scope="col" className="px-6 py-3">Auditório</th>
                    <th scope="col" className="px-6 py-3">Organizador</th>
                    <th scope="col" className="px-6 py-3"><span className="sr-only">Ações</span></th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan="6" className="px-6 py-4 text-center text-muted-foreground">
                        Carregando eventos...
                      </td>
                    </tr>
                  ) : events.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="px-6 py-4 text-center text-muted-foreground">
                        Nenhum evento encontrado.
                      </td>
                    </tr>
                  ) : (
                    events.map((event) => (
                      <tr key={event.id} className="border-b">
                        <td className="px-6 py-4 font-medium whitespace-nowrap">{event.title}</td>
                        <td className="px-6 py-4 text-muted-foreground">{event.description || '-'}</td>
                        <td className="px-6 py-4 text-muted-foreground">
                          {new Date(event.date).toLocaleString('pt-BR')}
                        </td>
                        <td className="px-6 py-4 text-muted-foreground">{event.auditorium_name}</td>
                        <td className="px-6 py-4 text-muted-foreground">{event.organizer_name}</td>
                        <td className="px-6 py-4 text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon">
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={() => handleEdit(event)}>
                                <Edit className="mr-2 h-4 w-4" />
                                Editar
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={() => handleDelete(event.id)}
                                className="text-red-600"
                              >
                                <Trash2 className="mr-2 h-4 w-4" />
                                Excluir
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </>
  );
};

export default Events;