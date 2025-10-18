'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { UserPlus } from 'lucide-react';
import { cn } from '@/lib/utils';

const formSchema = z.object({
  name: z.string().min(2, 'El nombre debe tener al menos 2 caracteres.').max(50, 'El nombre es demasiado largo.'),
  playerId: z.string().min(3, 'El ID de jugador debe tener al menos 3 caracteres.').max(50, 'El ID de jugador es demasiado largo.'),
});

type RegistrationFormProps = {
  onRegister: (data: { name: string; playerId: string }) => void;
  style?: React.CSSProperties;
  className?: string;
};

export default function RegistrationForm({
  onRegister,
  style,
  className,
}: RegistrationFormProps) {
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: '',
      playerId: '',
    },
  });

  function onSubmit(values: z.infer<typeof formSchema>) {
    onRegister(values);
    form.reset();
  }

  return (
    <Card className={cn("shadow-lg border-primary", className)} style={style}>
      <CardHeader>
        <CardTitle className="text-2xl font-headline">ÚNETE A LA LISTA</CardTitle>
        <CardDescription>
          Ingresa tus datos para inscribirte.
        </CardDescription>
      </CardHeader>
      <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <div className="grid sm:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>NOMBRE DEL JUGADOR</FormLabel>
                      <FormControl>
                        <Input placeholder="Ej. 4RR3C1S" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="playerId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>ID DEL JUGADOR</FormLabel>
                      <FormControl>
                        <Input placeholder="Ej. 1510071345" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              
              <Button type="submit" className="w-full">
                <UserPlus className="mr-2 h-4 w-4" />
                Inscribirse
              </Button>
            </form>
          </Form>
      </CardContent>
    </Card>
  );
}
