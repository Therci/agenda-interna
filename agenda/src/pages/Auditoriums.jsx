import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { PlusCircle, MoreHorizontal, Edit, Trash2 } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { useData } from '@/contexts/DataContext';

const Auditoriums = () => {
  const { auditoriums: apiAuditoriums, loading, createAuditorium, updateAuditorium, deleteAuditorium } = useData();
  const [auditoriums, setAuditoriums] = useState([]);
  const [open, setOpen] = useState(false);
  const [editingAuditorium, setEditingAuditorium] = useState(null);
  const [formData, setFormData] = useState({ name: '', capacity: '', location: '' });
  const { toast } = useToast();

  useEffect(() => {
    if (apiAuditoriums) {
      setAuditoriums(apiAuditoriums);
    }
  }, [apiAuditoriums]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.name || !formData.capacity) {
      toast({
        title: 'Erro!',
        description: 'Preencha todos os campos obrigatórios.',
        variant: 'destructive',
      });
      return;
    }

    try {
      if (editingAuditorium) {
        // Update existing auditorium
        await updateAuditorium(editingAuditorium.id, {
          name: formData.name,
          capacity: parseInt(formData.capacity),
          location: formData.location
        });
        toast({
          title: 'Sucesso!',
          description: 'Auditório atualizado.',
        });
      } else {
        // Create new auditorium
        await createAuditorium({
          name: formData.name,
          capacity: parseInt(formData.capacity),
          location: formData.location
        });
        toast({
          title: 'Sucesso!',
          description: 'Novo auditório adicionado.',
        });
      }

      setOpen(false);
      setEditingAuditorium(null);
      setFormData({ name: '', capacity: '', location: '' });
    } catch (error) {
      toast({
        title: 'Erro!',
        description: 'Erro ao salvar auditório: ' + error.message,
        variant: 'destructive',
      });
    }
  };

  const handleEdit = (auditorium) => {
    setEditingAuditorium(auditorium);
    setFormData({
      name: auditorium.name,
      capacity: auditorium.capacity,
      location: auditorium.location || ''
    });
    setOpen(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Tem certeza que deseja excluir este auditório?')) {
      try {
        await deleteAuditorium(id);
        toast({
          title: 'Sucesso!',
          description: 'Auditório excluído.',
        });
      } catch (error) {
        toast({
          title: 'Erro!',
          description: 'Erro ao excluir auditório: ' + error.message,
          variant: 'destructive',
        });
      }
    }
  };

  const openCreateDialog = () => {
    setEditingAuditorium(null);
    setFormData({ name: '', capacity: '', location: '' });
    setOpen(true);
  };

  return (
    <>
      <Helmet>
        <title>Gerenciar Auditórios - Agenda Interna</title>
        <meta name="description" content="Adicionar e gerenciar auditórios." />
      </Helmet>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-3xl font-bold">Gerenciar Auditórios</h1>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button onClick={openCreateDialog}>
                <PlusCircle className="mr-2 h-4 w-4" /> Adicionar Auditório
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px]">
              <DialogHeader>
                <DialogTitle>{editingAuditorium ? 'Editar Auditório' : 'Adicionar Novo Auditório'}</DialogTitle>
                <DialogDescription>
                  {editingAuditorium ? 'Atualize os detalhes do auditório.' : 'Preencha os detalhes para cadastrar um novo auditório.'}
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit}>
                <div className="grid gap-4 py-4">
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="name" className="text-right">Nome</Label>
                    <Input
                      id="name"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      className="col-span-3"
                      required
                    />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="capacity" className="text-right">Capacidade</Label>
                    <Input
                      id="capacity"
                      name="capacity"
                      type="number"
                      value={formData.capacity}
                      onChange={handleInputChange}
                      className="col-span-3"
                      required
                    />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="location" className="text-right">Localização</Label>
                    <Input
                      id="location"
                      name="location"
                      value={formData.location}
                      onChange={handleInputChange}
                      placeholder="Ex: Prédio A, 2º andar"
                      className="col-span-3"
                    />
                  </div>
                </div>
                <DialogFooter>
                  <Button type="submit" disabled={loading}>
                    {loading ? 'Salvando...' : (editingAuditorium ? 'Atualizar' : 'Salvar')}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Lista de Auditórios</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-xs text-muted-foreground uppercase bg-accent">
                  <tr>
                    <th scope="col" className="px-6 py-3">Nome</th>
                    <th scope="col" className="px-6 py-3">Capacidade</th>
                    <th scope="col" className="px-6 py-3">Localização</th>
                    <th scope="col" className="px-6 py-3"><span className="sr-only">Ações</span></th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan="4" className="px-6 py-4 text-center text-muted-foreground">
                        Carregando auditórios...
                      </td>
                    </tr>
                  ) : auditoriums.length === 0 ? (
                    <tr>
                      <td colSpan="4" className="px-6 py-4 text-center text-muted-foreground">
                        Nenhum auditório encontrado.
                      </td>
                    </tr>
                  ) : (
                    auditoriums.map((auditorium) => (
                      <tr key={auditorium.id} className="border-b">
                        <td className="px-6 py-4 font-medium whitespace-nowrap">{auditorium.name}</td>
                        <td className="px-6 py-4 text-muted-foreground">{auditorium.capacity}</td>
                        <td className="px-6 py-4 text-muted-foreground">{auditorium.location || '-'}</td>
                        <td className="px-6 py-4 text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon">
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={() => handleEdit(auditorium)}>
                                <Edit className="mr-2 h-4 w-4" />
                                Editar
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={() => handleDelete(auditorium.id)}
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

export default Auditoriums;