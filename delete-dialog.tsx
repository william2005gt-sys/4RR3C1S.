'use client';

import { useState } from 'react';
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
  AlertDialogAction,
} from '@/components/ui/alert-dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import type { Player } from '@/lib/types';

interface DeleteConfirmationDialogProps {
  player: Player;
  correctPassword?: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export default function DeleteConfirmationDialog({
  player,
  correctPassword,
  onConfirm,
  onCancel,
}: DeleteConfirmationDialogProps) {
  const [password, setPassword] = useState('');
  const { toast } = useToast();

  const handleConfirm = () => {
    if (correctPassword && password !== correctPassword) {
      toast({
        title: 'Contraseña Incorrecta',
        description: 'No tienes permiso para eliminar a este jugador.',
        variant: 'destructive',
      });
    } else {
      onConfirm();
      toast({
        title: 'Jugador Eliminado',
        description: `${player.name} ha sido eliminado de la lista.`,
      });
    }
  };

  return (
    <AlertDialog open onOpenChange={(isOpen) => !isOpen && onCancel()}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>¿Estás seguro?</AlertDialogTitle>
          <AlertDialogDescription>
            eliminar a{' '}
            <span className="font-bold text-foreground">{player.name}</span> de
            la lista.
          </AlertDialogDescription>
        </AlertDialogHeader>
        {correctPassword && (
          <div className="space-y-2">
            <Label htmlFor="password">Contraseña de Administrador</Label>
            <Input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Ingresa la contraseña para confirmar"
            />
          </div>
        )}
        <AlertDialogFooter>
          <AlertDialogCancel asChild>
            <Button variant="outline" onClick={onCancel}>Cancelar</Button>
          </AlertDialogCancel>
          <AlertDialogAction asChild>
            <Button variant="destructive" onClick={handleConfirm}>Eliminar</Button>
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
