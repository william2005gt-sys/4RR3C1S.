'use client';

import { useState, useRef, useEffect } from 'react';
import type { ClanWarSettings } from '@/lib/types';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { useToast } from '@/hooks/use-toast';
import { Settings, Upload, Trash2, Image as ImageIcon, Loader2 } from 'lucide-react';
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
import Image from 'next/image';
import { Separator } from '../ui/separator';

interface SettingsDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (settings: ClanWarSettings) => void;
  currentSettings: ClanWarSettings;
  isLoading: boolean;
  correctPassword?: string;
  onDeleteAll?: () => void;
}

// Helper function to resize images
const resizeImage = (file: File, maxSize: number): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = document.createElement('img');
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let { width, height } = img;

        if (width > height) {
          if (width > maxSize) {
            height = Math.round((height *= maxSize / width));
            width = maxSize;
          }
        } else {
          if (height > maxSize) {
            width = Math.round((width *= maxSize / height));
            height = maxSize;
          }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) return reject(new Error('Could not get canvas context'));
        
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL(file.type));
      };
      img.onerror = reject;
      img.src = event.target?.result as string;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};


export default function SettingsDialog({
  isOpen,
  onClose,
  onSave,
  currentSettings,
  isLoading,
  correctPassword,
  onDeleteAll,
}: SettingsDialogProps) {
  const [password, setPassword] = useState('');
  const [mainLimit, setMainLimit] = useState(currentSettings.mainPlayerLimit);
  const [substituteLimit, setSubstituteLimit] = useState(currentSettings.substitutePlayerLimit);
  const [logo, setLogo] = useState<string | null>(currentSettings.clanLogo);
  const [logoBrightness, setLogoBrightness] = useState(currentSettings.logoBrightness);
  const [bgImage, setBgImage] = useState<string | null>(currentSettings.backgroundImage);
  const [bgOpacity, setBgOpacity] = useState(currentSettings.backgroundOpacity);
  const [bgBrightness, setBgBrightness] = useState(currentSettings.backgroundBrightness);
  const [isConfirmingSave, setIsConfirmingSave] = useState(false);
  const [isConfirmingDeleteAll, setIsConfirmingDeleteAll] = useState(false);
  
  const { toast } = useToast();
  const logoFileInputRef = useRef<HTMLInputElement>(null);
  const bgFileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen && !isLoading) {
      setMainLimit(currentSettings.mainPlayerLimit);
      setSubstituteLimit(currentSettings.substitutePlayerLimit);
      setLogo(currentSettings.clanLogo);
      setLogoBrightness(currentSettings.logoBrightness);
      setBgImage(currentSettings.backgroundImage);
      setBgOpacity(currentSettings.backgroundOpacity);
      setBgBrightness(currentSettings.backgroundBrightness);
    }
  }, [isOpen, isLoading, currentSettings]);

  const handleImageUpload = async (
    event: React.ChangeEvent<HTMLInputElement>,
    setImage: (value: string | null) => void
  ) => {
    const file = event.target.files?.[0];
    if (file) {
      try {
        const resizedDataUrl = await resizeImage(file, 512); // Resize to max 512px
        setImage(resizedDataUrl);
      } catch (error) {
        console.error("Image processing failed:", error);
        toast({
          title: "Error al procesar la imagen",
          description: "No se pudo cargar la imagen. Inténtalo con otra.",
          variant: "destructive",
        });
      }
    }
     // Reset file input to allow re-uploading the same file
    if (event.target) {
      event.target.value = '';
    }
  };


  const handleSaveAttempt = () => {
    setIsConfirmingSave(true);
  };
  
  const handleDeleteAllAttempt = () => {
    setIsConfirmingDeleteAll(true);
  };

  const handleConfirmSave = () => {
    if (correctPassword && password !== correctPassword) {
      toast({
        title: 'Contraseña Incorrecta',
        description: 'No tienes permiso para cambiar la configuración.',
        variant: 'destructive',
      });
      setPassword('');
      return;
    }

    onSave({ 
      mainPlayerLimit: mainLimit, 
      substitutePlayerLimit: substituteLimit, 
      clanLogo: logo, 
      logoBrightness: logoBrightness, 
      backgroundImage: bgImage, 
      backgroundOpacity: bgOpacity, 
      backgroundBrightness: bgBrightness 
    });
    toast({
      title: 'Configuración Guardada',
      description: 'La configuración ha sido actualizada para todos.',
    });
    handleClose();
  };

  const handleConfirmDeleteAll = () => {
    if (correctPassword && password !== correctPassword) {
      toast({
        title: 'Contraseña Incorrecta',
        description: 'No tienes permiso para eliminar a los jugadores.',
        variant: 'destructive',
      });
    } else {
      onDeleteAll?.();
    }
    setPassword('');
    setIsConfirmingDeleteAll(false);
  };


  const handleClose = () => {
    setIsConfirmingSave(false);
    setIsConfirmingDeleteAll(false);
    setPassword('');
    onClose();
  };

  return (
    <>
      <Dialog open={isOpen} onOpenChange={(open) => !open && handleClose()}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Settings className="h-6 w-6" />
              Ajustes de Anfitrión
            </DialogTitle>
            <DialogDescription>
              Personaliza la apariencia y las reglas de la página. Los cambios se verán para todos.
            </DialogDescription>
          </DialogHeader>

          {isLoading ? (
            <div className="flex items-center justify-center h-64">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : (
            <div className="space-y-6 py-4 max-h-[70vh] overflow-y-auto pr-4">
              <div className="space-y-4">
                <Label htmlFor="main-slider">
                  Jugadores Principales: {mainLimit}
                </Label>
                <Slider
                  id="main-slider"
                  min={0}
                  max={50}
                  step={1}
                  value={[mainLimit]}
                  onValueChange={(value) => setMainLimit(value[0])}
                />
              </div>
              <div className="space-y-4">
                <Label htmlFor="substitute-slider">
                  Jugadores Suplentes: {substituteLimit}
                </Label>
                <Slider
                  id="substitute-slider"
                  min={0}
                  max={50}
                  step={1}
                  value={[substituteLimit]}
                  onValueChange={(value) => setSubstituteLimit(value[0])}
                />
              </div>
              
              <Separator />

              <div className="space-y-4">
                 <Label>Logo del Clan</Label>
                  <div className="flex items-center gap-4">
                    <div className="relative w-20 h-20 bg-muted rounded-md flex items-center justify-center overflow-hidden">
                      {logo ? (
                        <Image src={logo} alt="Vista previa del logo" fill className="object-cover" style={{ filter: `brightness(${logoBrightness})`}} />
                      ) : (
                        <ImageIcon className="h-8 w-8 text-muted-foreground" />
                      )}
                    </div>
                    <div className="flex flex-col gap-2">
                      <Button variant="outline" onClick={() => logoFileInputRef.current?.click()}>
                        <Upload className="mr-2 h-4 w-4" />
                        Subir Logo
                      </Button>
                      <Input 
                        type="file" 
                        ref={logoFileInputRef} 
                        className="hidden" 
                        accept="image/*" 
                        onChange={(e) => handleImageUpload(e, setLogo)}
                      />
                      {logo && (
                         <Button variant="destructive" size="sm" onClick={() => setLogo(null)}>
                          <Trash2 className="mr-2 h-4 w-4" />
                          Quitar
                        </Button>
                      )}
                    </div>
                  </div>
              </div>

              <div className="space-y-4">
                <Label htmlFor="logo-brightness-slider">
                  Brillo del Logo: {Math.round(logoBrightness * 100)}%
                </Label>
                <Slider
                  id="logo-brightness-slider"
                  min={0.2}
                  max={2}
                  step={0.1}
                  value={[logoBrightness]}
                  onValueChange={(value) => setLogoBrightness(value[0])}
                  disabled={!logo}
                />
              </div>

              <Separator />

              <div className="space-y-4">
                <Label>Fondo de Página</Label>
                <div className="flex items-center gap-4">
                    <div className="relative w-20 h-20 bg-muted rounded-md flex items-center justify-center overflow-hidden">
                      {bgImage ? (
                        <Image src={bgImage} alt="Vista previa del fondo" fill className="object-cover" style={{ filter: `brightness(${bgBrightness})`}} />
                      ) : (
                        <ImageIcon className="h-8 w-8 text-muted-foreground" />
                      )}
                    </div>
                    <div className="flex flex-col gap-2">
                      <Button variant="outline" onClick={() => bgFileInputRef.current?.click()}>
                        <Upload className="mr-2 h-4 w-4" />
                        Subir Fondo
                      </Button>
                      <Input 
                        type="file" 
                        ref={bgFileInputRef} 
                        className="hidden" 
                        accept="image/*" 
                        onChange={(e) => handleImageUpload(e, setBgImage)}
                      />
                      {bgImage && (
                         <Button variant="destructive" size="sm" onClick={() => setBgImage(null)}>
                          <Trash2 className="mr-2 h-4 w-4" />
                          Quitar
                        </Button>
                      )}
                    </div>
                </div>
              </div>

              <div className="space-y-4">
                <Label htmlFor="opacity-slider">
                  Opacidad de las Tarjetas: {Math.round(bgOpacity * 100)}%
                </Label>
                <Slider
                  id="opacity-slider"
                  min={0}
                  max={1}
                  step={0.05}
                  value={[bgOpacity]}
                  onValueChange={(value) => setBgOpacity(value[0])}
                />
              </div>
              
              <div className="space-y-4">
                <Label htmlFor="brightness-slider">
                  Brillo del Fondo: {Math.round(bgBrightness * 100)}%
                </Label>
                <Slider
                  id="brightness-slider"
                  min={0.2}
                  max={2}
                  step={0.1}
                  value={[bgBrightness]}
                  onValueChange={(value) => setBgBrightness(value[0])}
                  disabled={!bgImage}
                />
              </div>
              <Separator />

              <div className="space-y-2">
                <Label>Acciones Peligrosas</Label>
                <Button variant="destructive" className="w-full" onClick={handleDeleteAllAttempt}>
                  <Trash2 className="mr-2 h-4 w-4" />
                  Vaciar Listas (Eliminar Todos)
                </Button>
              </div>
            </div>
          )}

          <DialogFooter className="gap-2 sm:justify-between pt-4">
            <Button variant="outline" onClick={handleClose}>
              Cancelar
            </Button>
            <Button onClick={handleSaveAttempt} disabled={isLoading}>
              {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              Guardar Cambios
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      
      {isConfirmingSave && (
        <AlertDialog open onOpenChange={(open) => !open && setIsConfirmingSave(false)}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Confirmar Cambios</AlertDialogTitle>
              <AlertDialogDescription>
                Ingresa la contraseña de anfitrión para guardar los cambios.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <div className="space-y-2">
              <Label htmlFor="password-save">Contraseña de Anfitrión</Label>
              <Input
                id="password-save"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleConfirmSave()}
                placeholder="Ingresa la contraseña para confirmar"
              />
            </div>
            <AlertDialogFooter>
              <AlertDialogCancel onClick={() => { setIsConfirmingSave(false); setPassword(''); }}>Cancelar</AlertDialogCancel>
              <AlertDialogAction onClick={handleConfirmSave}>Guardar</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      )}

      {isConfirmingDeleteAll && (
        <AlertDialog open onOpenChange={(open) => !open && setIsConfirmingDeleteAll(false)}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>¿Estás seguro?</AlertDialogTitle>
              <AlertDialogDescription>
                Esta acción eliminará a <span className="font-bold text-destructive">TODOS</span> los jugadores de ambas listas de forma permanente. Esta acción no se puede deshacer.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <div className="space-y-2">
              <Label htmlFor="password-delete-all">Contraseña de Anfitrión</Label>
              <Input
                id="password-delete-all"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleConfirmDeleteAll()}
                placeholder="Ingresa la contraseña para confirmar"
              />
            </div>
            <AlertDialogFooter>
              <AlertDialogCancel onClick={() => { setIsConfirmingDeleteAll(false); setPassword(''); }}>Cancelar</AlertDialogCancel>
              <AlertDialogAction variant="destructive" onClick={handleConfirmDeleteAll}>Sí, Eliminar Todo</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      )}
    </>
  );
}
