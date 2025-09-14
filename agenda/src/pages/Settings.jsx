import React from 'react';
import { Helmet } from 'react-helmet';
import { motion } from 'framer-motion';
import { ThemeToggle } from '@/components/ThemeToggle';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';

const Settings = () => {
  return (
    <>
      <Helmet>
        <title>Configurações - Agenda Interna</title>
        <meta name="description" content="Configurações da aplicação." />
      </Helmet>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <h1 className="text-3xl font-bold mb-6">Configurações</h1>
        <Card>
            <CardHeader>
                <CardTitle>Aparência</CardTitle>
                <CardDescription>Personalize a aparência do aplicativo.</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="flex items-center justify-between">
                    <div>
                        <Label>Tema</Label>
                        <p className="text-sm text-muted-foreground">Selecione o tema para a dashboard.</p>
                    </div>
                    <ThemeToggle />
                </div>
            </CardContent>
        </Card>

      </motion.div>
    </>
  );
};

export default Settings;