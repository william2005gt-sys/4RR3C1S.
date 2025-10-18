'use client';

import React, { useState, useEffect, useMemo } from 'react';
import type { Player, ClanWarSettings } from '@/lib/types';
import Header from '@/components/clan-wars/header';
import RegistrationForm from '@/components/clan-wars/registration-form';
import PlayerList from '@/components/clan-wars/player-list';
import { Swords, Shield } from 'lucide-react';
import DeleteConfirmationDialog from '@/components/clan-wars/delete-dialog';
import SettingsDialog from '@/components/clan-wars/settings-dialog';
import RoleSelectionDialog from '@/components/clan-wars/role-selection-dialog';
import { cn } from '@/lib/utils';
import { useCollection, useFirestore, useAuth, useMemoFirebase, useDoc } from '@/firebase';
import { addDocumentNonBlocking, deleteDocumentNonBlocking, setDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { collection, query, where, doc, getDocs, writeBatch } from 'firebase/firestore';
import { signInAnonymously } from 'firebase/auth';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { MessageSquareShare } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';

const DELETE_PASSWORD = 'Olofi';
const CLAN_WAR_ID = 'main-war'; // Using a fixed ID for the single clan war event

type FormData = { name: string; playerId: string };
type PlayerData = { name: string; playerId: string; type: 'main' | 'substitute' };


export default function Home() {
  const firestore = useFirestore();
  const auth = useAuth();
  const { toast } = useToast();

  // Settings state (now from Firestore)
  const [settings, setSettings] = useState<ClanWarSettings>({
    mainPlayerLimit: 6,
    substitutePlayerLimit: 4,
    clanLogo: null,
    logoBrightness: 1,
    backgroundImage: null,
    backgroundOpacity: 0.8,
    backgroundBrightness: 1,
  });
  const [isSettingsLoading, setIsSettingsLoading] = useState(true);

  // Dialogs and temporary states
  const [playerToDelete, setPlayerToDelete] = useState<Player | null>(null);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [showRoleDialog, setShowRoleDialog] = useState(false);
  const [pendingRegistration, setPendingRegistration] = useState<FormData | null>(null);
  const [showWhatsAppDialog, setShowWhatsAppDialog] = useState(false);
  const [whatsAppUrl, setWhatsAppUrl] = useState('');
  const [showSlotsFullDialog, setShowSlotsFullDialog] = useState(false);


  useEffect(() => {
    if (auth && !auth.currentUser) {
      signInAnonymously(auth).catch((error) => {
        console.error("Anonymous sign-in failed:", error);
      });
    }
  }, [auth]);

  // --- Firestore Data Hooks ---
  const settingsRef = useMemoFirebase(() =>
    firestore ? doc(firestore, 'clan_war_settings', CLAN_WAR_ID) : null,
    [firestore]
  );
  
  const { data: settingsData, isLoading: settingsDataLoading } = useDoc<ClanWarSettings>(settingsRef);

  useEffect(() => {
    if (settingsData) {
      setSettings(settingsData);
    }
    setIsSettingsLoading(settingsDataLoading);
  }, [settingsData, settingsDataLoading]);


  const registrationsRef = useMemoFirebase(() => 
    firestore ? collection(firestore, 'clan_wars', CLAN_WAR_ID, 'registrations') : null,
    [firestore]
  );

  const mainPlayersQuery = useMemoFirebase(() => 
    registrationsRef ? query(registrationsRef, where('type', '==', 'main')) : null,
    [registrationsRef]
  );
  
  const substitutePlayersQuery = useMemoFirebase(() => 
    registrationsRef ? query(registrationsRef, where('type', '==', 'substitute')) : null,
    [registrationsRef]
  );

  const { data: mainPlayersData } = useCollection<Player>(mainPlayersQuery);
  const { data: substitutePlayersData } = useCollection<Player>(substitutePlayersQuery);

  const mainPlayers = useMemo(() => mainPlayersData || [], [mainPlayersData]);
  const substitutePlayers = useMemo(() => substitutePlayersData || [], [substitutePlayersData]);

  const isMainFull = useMemo(() => settings.mainPlayerLimit > 0 && mainPlayers.length >= settings.mainPlayerLimit, [mainPlayers, settings.mainPlayerLimit]);
  const isSubstituteFull = useMemo(() => settings.substitutePlayerLimit > 0 && substitutePlayers.length >= settings.substitutePlayerLimit, [substitutePlayers, settings.substitutePlayerLimit]);

  const handleRegisterAttempt = (data: FormData) => {
    if (isMainFull && isSubstituteFull) {
      setShowSlotsFullDialog(true);
      return;
    }
    setPendingRegistration(data);
    setShowRoleDialog(true);
  };
  
  const handleRoleSelected = (role: 'main' | 'substitute') => {
    if (!pendingRegistration || !registrationsRef) return;
  
    const player: PlayerData = {
      ...pendingRegistration,
      type: role,
    };
    
    addDocumentNonBlocking(registrationsRef, player);
    
    const targetList = player.type === 'main' ? mainPlayers : substitutePlayers;
    const listNumber = targetList.length + 1;
    const listName = player.type === 'main' ? 'Principal' : 'Suplente';

    const message = `🎮✨ ¡Registro Completado para el VS! ✨🎮\n\n✅ Nombre: ${player.name}\n🆔 ID del Juego: ${player.playerId}\n📒Lista: ${listName}\n🔢 Jugador Numero: ${listNumber}`;
    const generatedUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(message)}`;
    
    setWhatsAppUrl(generatedUrl);
    setShowWhatsAppDialog(true);
    
    setPendingRegistration(null);
    setShowRoleDialog(false);
  };

  const handleDeleteRequest = (player: Player) => {
    setPlayerToDelete(player);
  };

  const confirmDelete = () => {
    if (!playerToDelete || !firestore) return;
    
    const docRef = doc(firestore, 'clan_wars', CLAN_WAR_ID, 'registrations', playerToDelete.id);
    deleteDocumentNonBlocking(docRef);

    setPlayerToDelete(null);
  };

  const handleSaveSettings = (newSettings: ClanWarSettings) => {
    if (!settingsRef) return;
    setDocumentNonBlocking(settingsRef, newSettings, { merge: true });
  };
  
  const handleDeleteAllPlayers = async () => {
    if (!registrationsRef || !firestore) return;
    try {
      const batch = writeBatch(firestore);
      const querySnapshot = await getDocs(registrationsRef);
      querySnapshot.forEach((doc) => {
        batch.delete(doc.ref);
      });
      await batch.commit();
      toast({
        title: 'Jugadores Eliminados',
        description: 'Todas las listas han sido vaciadas.',
      });
    } catch (error) {
      console.error("Error deleting all players:", error);
      toast({
        title: 'Error al eliminar',
        description: 'No se pudieron eliminar todos los jugadores.',
        variant: 'destructive',
      });
    }
  };

  const handleWhatsAppDialogClose = (open: boolean) => {
    setShowWhatsAppDialog(open);
    if (!open && isMainFull && isSubstituteFull) {
      setShowSlotsFullDialog(true);
    }
  };
  
  const cardStyle = {
    '--tw-bg-opacity': settings.backgroundOpacity,
    backgroundColor: `hsl(var(--card) / var(--tw-bg-opacity))`,
    backdropFilter: 'blur(4px)',
  } as React.CSSProperties;


  return (
    <div 
      className={cn(
        "relative flex flex-col min-h-screen text-foreground font-body",
        !settings.backgroundImage && "bg-background"
      )}
    >
      {settings.backgroundImage && (
        <div 
          className="absolute inset-0 -z-10"
          style={{
            backgroundImage: `url(${settings.backgroundImage})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            backgroundAttachment: 'fixed',
            filter: `brightness(${settings.backgroundBrightness})`,
          }}
        />
      )}
      <main className="flex-1 container mx-auto px-4 py-8 md:py-12">
        <Header 
          onSettingsClick={() => setIsSettingsOpen(true)}
          logoUrl={settings.clanLogo}
          logoBrightness={settings.logoBrightness}
        />
        <div className="mt-8 max-w-2xl mx-auto">
          {!(isMainFull && isSubstituteFull) ? (
            <RegistrationForm
              onRegister={handleRegisterAttempt}
              style={cardStyle}
            />
          ) : (
            // This part is now handled by the AlertDialog, but we keep a placeholder
            // to avoid layout shifts if the dialog is not yet shown.
             <Card className="shadow-lg border-destructive invisible" style={cardStyle}>
                <CardHeader className="text-center">
                    <CardTitle className="text-2xl font-headline text-destructive">¡CUPOS LLENOS!</CardTitle>
                    <CardDescription>
                        El registro está cerrado. Gracias por tu interés.
                    </CardDescription>
                </CardHeader>
            </Card>
          )}
        </div>
        <div className="mt-12 grid gap-8 md:grid-cols-2">
          <PlayerList
            title="JUGADORES PRINCIPALES"
            players={mainPlayers}
            limit={settings.mainPlayerLimit}
            icon={<Swords className="h-6 w-6 text-primary" />}
            onDeleteRequest={handleDeleteRequest}
            style={cardStyle}
          />
          <PlayerList
            title="JUGADORES SUPLENTES"
            players={substitutePlayers}
            limit={settings.substitutePlayerLimit}
            icon={<Shield className="h-6 w-6 text-primary" />}
            onDeleteRequest={handleDeleteRequest}
            style={cardStyle}
          />
        </div>
      </main>
      <footer className="text-center py-4 text-muted-foreground text-sm bg-background/50">
        <p>Lider del clan: 4RR3C1S</p>
      </footer>
       {playerToDelete && (
        <DeleteConfirmationDialog
          player={playerToDelete}
          correctPassword={DELETE_PASSWORD}
          onConfirm={confirmDelete}
          onCancel={() => setPlayerToDelete(null)}
        />
      )}
       {showRoleDialog && pendingRegistration && (
        <RoleSelectionDialog
          isOpen={showRoleDialog}
          onClose={() => {
            setShowRoleDialog(false);
            setPendingRegistration(null);
          }}
          isMainFull={isMainFull}
          isSubstituteFull={isSubstituteFull}
          onSelectRole={handleRoleSelected}
        />
      )}
      <AlertDialog open={showWhatsAppDialog} onOpenChange={handleWhatsAppDialogClose}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¡Registro Completo!</AlertDialogTitle>
            <AlertDialogDescription>
              Notifica tu registro en el grupo de WhatsApp para confirmar tu puesto.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex-col sm:flex-col sm:space-x-0 gap-2">
             <AlertDialogAction asChild>
              <a href={whatsAppUrl} target="_blank" rel="noopener noreferrer" className="w-full">
                <MessageSquareShare className="mr-2 h-4 w-4" />
                Enviar por WhatsApp
              </a>
            </AlertDialogAction>
            <AlertDialogCancel asChild>
                <Button variant="outline" className="w-full" onClick={() => handleWhatsAppDialogClose(false)}>Cerrar</Button>
            </AlertDialogCancel>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
        <AlertDialog open={showSlotsFullDialog} onOpenChange={setShowSlotsFullDialog}>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle className="text-destructive text-2xl">¡CUPOS LLENOS!</AlertDialogTitle>
                    <AlertDialogDescription>
                        El registro está cerrado. Gracias por tu interés.
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogAction onClick={() => setShowSlotsFullDialog(false)}>Cerrar</AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
      <SettingsDialog
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        onSave={handleSaveSettings}
        currentSettings={settings}
        isLoading={isSettingsLoading}
        correctPassword={DELETE_PASSWORD}
        onDeleteAll={handleDeleteAllPlayers}
      />
    </div>
  );
}
