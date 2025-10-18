export interface Player {
  id: string; // Firestore document ID
  name: string;
  playerId: string;
  type: 'main' | 'substitute';
}

export type DeletePlayerHandler = (
  id: string,
  type: 'main' | 'substitute'
) => void;

export interface ClanWarSettings {
  mainPlayerLimit: number;
  substitutePlayerLimit: number;
  clanLogo: string | null;
  logoBrightness: number;
  backgroundImage: string | null;
  backgroundOpacity: number;
  backgroundBrightness: number;
}
