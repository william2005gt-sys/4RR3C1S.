'use client';

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { Shield, Swords } from 'lucide-react';

interface RoleSelectionDialogProps {
  isOpen: boolean;
  onClose: () => void;
  isMainFull: boolean;
  isSubstituteFull: boolean;
  onSelectRole: (role: 'main' | 'substitute') => void;
}

export default function RoleSelectionDialog({
  isOpen,
  onClose,
  isMainFull,
  isSubstituteFull,
  onSelectRole,
}: RoleSelectionDialogProps) {

  const handleRoleSelection = (role: 'main' | 'substitute') => {
    onSelectRole(role);
    // The parent component is now responsible for closing this dialog
  };

  const handleClose = () => {
    onClose();
  };

  if (!isOpen) {
    return null;
  }

  // Both have space
  if (!isMainFull && !isSubstituteFull) {
    return (
      <AlertDialog open={isOpen} onOpenChange={handleClose}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>SELECCIONA TU ROL</AlertDialogTitle>
            <AlertDialogDescription>
              Elige en qué lista quieres registrarte.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex-col sm:flex-col sm:space-x-0 gap-2">
            <Button onClick={() => handleRoleSelection('main')} className="w-full bg-primary text-primary-foreground hover:bg-primary/90">
              <Swords className="mr-2 h-4 w-4" />
              PRINCIPAL
            </Button>
            <Button onClick={() => handleRoleSelection('substitute')} className="w-full bg-primary text-primary-foreground hover:bg-primary/90">
              <Shield className="mr-2 h-4 w-4" />
              SUPLENTE
            </Button>
            <AlertDialogCancel asChild>
                <Button variant="outline" className="w-full mt-2" onClick={handleClose}>Cancelar</Button>
            </AlertDialogCancel>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    );
  }

  // Only substitute has space
  if (isMainFull && !isSubstituteFull) {
    return (
      <AlertDialog open={isOpen} onOpenChange={handleClose}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>LISTA DE PRINCIPALES LLENA</AlertDialogTitle>
            <AlertDialogDescription>
              La lista de jugadores principales está completa. ¿Te gustaría registrarte como jugador suplente?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={handleClose}>No, cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={() => handleRoleSelection('substitute')}>
              SÍ, REGISTRARME COMO SUPLENTE
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    );
  }

  // Only main has space
  if (!isMainFull && isSubstituteFull) {
    return (
      <AlertDialog open={isOpen} onOpenChange={handleClose}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>LISTA DE SUPLENTES LLENA</AlertDialogTitle>
            <AlertDialogDescription>
              La lista de jugadores suplentes está completa. ¿Te gustaría registrarte como jugador principal?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={handleClose}>No, cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={() => handleRoleSelection('main')}>
              SÍ, REGISTRARME COMO PRINCIPAL
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    );
  }

  // Fallback, should not happen if form is hidden when both are full
  return (
     <AlertDialog open={isOpen} onOpenChange={handleClose}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>REGISTROS CERRADOS</AlertDialogTitle>
            <AlertDialogDescription>
              Todas las listas están llenas. No hay cupos disponibles.
            </AlertDialogDescription>
          </AlertDialogHeader>
           <AlertDialogFooter>
            <AlertDialogCancel onClick={handleClose}>Cerrar</AlertDialogCancel>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
  );
}
