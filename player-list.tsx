import type { Player } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import PlayerCard from './player-card';
import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';

type PlayerListProps = {
  title: string;
  players: Player[];
  limit: number;
  icon: React.ReactNode;
  onDeleteRequest: (player: Player) => void;
  style?: React.CSSProperties;
  className?: string;
};

export default function PlayerList({ title, players, limit, icon, onDeleteRequest, style, className }: PlayerListProps) {
  const progressValue = limit > 0 ? (players.length / limit) * 100 : 0;

  return (
    <Card className={cn("shadow-lg h-full border-primary", className)} style={style}>
      <CardHeader>
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-3">
            {icon}
            <CardTitle className="font-headline text-2xl uppercase">{title}</CardTitle>
          </div>
          <span className="text-base font-semibold text-muted-foreground bg-muted/80 px-2 py-1 rounded-md">
            {players.length} / {limit}
          </span>
        </div>
        <Progress value={progressValue} className="w-full h-2" />
      </CardHeader>
      <CardContent>
        {players.length > 0 ? (
          <ul className="space-y-3">
            {players.map((player, index) => (
              <PlayerCard
                key={player.id}
                player={player}
                index={index}
                onDeleteRequest={onDeleteRequest}
              />
            ))}
          </ul>
        ) : (
          <div className="text-center text-muted-foreground py-10 border-2 border-dashed rounded-lg bg-background/50">
            <p className="font-semibold">Aún no hay jugadores</p>
            <p className="text-sm">Hay lugares disponibles para este rol.</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
