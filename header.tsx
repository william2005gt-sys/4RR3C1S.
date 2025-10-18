import { Button } from "@/components/ui/button"
import { Settings } from "lucide-react"
import Image from "next/image"

type HeaderProps = {
  onSettingsClick: () => void;
  logoUrl?: string | null;
  logoBrightness?: number;
}

export default function Header({ onSettingsClick, logoUrl, logoBrightness = 1 }: HeaderProps) {
  return (
    <header className="text-center relative">
       <Button 
        variant="ghost" 
        size="icon" 
        className="absolute top-0 right-0"
        onClick={onSettingsClick}
      >
        <Settings className="h-6 w-6" />
        <span className="sr-only">Ajustes de Anfitrión</span>
      </Button>
      <div className="flex items-center justify-center gap-4 h-16">
        {logoUrl && (
            <Image 
              src={logoUrl} 
              alt="Logo del clan" 
              width={64} 
              height={64} 
              className="rounded-md object-cover w-16 h-16"
              style={{ filter: `brightness(${logoBrightness})`}}
            />
        )}
        <h1 className="font-headline text-5xl font-black tracking-tight text-primary [text-shadow:0_0_2px_gray,0_0_5px_gray,0_0_10px_gray]">
          Gun Star
        </h1>
      </div>

      <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">
        ⚠️ LOS DATOS NO TIENEN QUE SER EXACTAMENTE IGUALES, SOLO ASEGÚRENSE DE QUE SE ENTIENDAN BIEN.
      </p>
    </header>
  );
}
