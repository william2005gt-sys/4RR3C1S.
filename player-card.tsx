'use client';

import { useState, useEffect } from 'react';
import type { Player } from '@/lib/types';
import { cn } from '@/lib/utils';
import { User, X } from 'lucide-react';
import { Button } from '../ui/button';

type PlayerCardProps = {
  player: Player;
  index: number;
  onDeleteRequest: (player: Player) => void;
};

export default function PlayerCard({ player, index, onDeleteRequest }: PlayerCardProps) {
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    // This ensures the animation runs on mount
    const timeout = setTimeout(() => setIsMounted(true), 10);
    return () => clearTimeout(timeout);
  }, []);

  return (
    <li
      className={cn(
        'flex items-center justify-between p-3 bg-card-foreground/[0.03] rounded-lg border-primary border transition-all duration-500',
        isMounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'
      )}
      style={{ transitionDelay: `${index * 75}ms` }}
    >
      <div className="flex items-center gap-3">
        <div className="p-2 rounded-full bg-primary/10 text-primary">
          <User className="h-4 w-4" />
        </div>
        <div className="flex flex-col">
          <span className="font-semibold text-foreground">{player.name}</span>
          <span className="text-sm text-muted-foreground font-mono">ID: {player.playerId}</span>
        </div>
      </div>
      <Button
        variant="ghost"
        size="icon"
        className="h-8 w-8 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
        onClick={() => onDeleteRequest(player)}
      >
        <X className="h-4 w-4" />
        <span className="sr-only">Eliminar jugador</span>
      </Button>
    </li>
  );
}
