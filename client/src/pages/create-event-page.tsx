import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertEventSchema } from "../../shared/schema";
import { z } from "zod";
import { useLocation } from "wouter";
import { useCreateEvent } from "@/hooks/use-events";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Loader2, Calendar as CalendarIcon } from "lucide-react";

// Extend schema to handle array transformation and defaults
const formSchema = insertEventSchema.extend({
  tags: z.string(), // Input as comma separated string
  price: z.coerce.number(), // Input is string, coerce to number
  capacity: z.coerce.number(),
  startDatetime: z.string(), // datetime-local input returns string
  endDatetime: z.string().optional(),
});

type FormValues = z.infer<typeof formSchema>;

export default function CreateEventPage() {
  const [, setLocation] = useLocation();
  const createEventMutation = useCreateEvent();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: "",
      description: "",
      location: "",
      capacity: 100,
      price: 0,
      currency: "EUR",
      tags: "",
      status: "PUBLISHED",
      imageUrl: "",
    },
  });

  const onSubmit = (values: FormValues) => {
    // Transform data for API
    const apiData = {
      ...values,
      tags: values.tags.split(",").map(t => t.trim()).filter(Boolean),
      startDatetime: new Date(values.startDatetime).toISOString(), // Ensure ISO format
      endDatetime: values.endDatetime ? new Date(values.endDatetime).toISOString() : undefined,
    };

    // Cast back to match InsertEvent expectation strictly if needed by mutation type, 
    // though mutation accepts InsertEvent which has Date objects. 
    // Let's rely on JSON.stringify in the hook to serialize dates.
    createEventMutation.mutate(apiData as any, {
      onSuccess: () => setLocation("/"),
    });
  };

  return (
    <div className="max-w-3xl mx-auto py-8">
      <Card className="border-none shadow-xl bg-card/50 backdrop-blur-sm">
        <CardHeader className="space-y-1">
          <CardTitle className="text-3xl font-display font-bold">Créer un Nouvel Événement</CardTitle>
          <CardDescription>
            Remplissez les détails pour publier votre événement à la communauté.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              
              <div className="grid md:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="title"
                  render={({ field }) => (
                    <FormItem className="col-span-2">
                      <FormLabel>Titre de l'événement</FormLabel>
                      <FormControl>
                        <Input placeholder="ex: Festival de Musique d'Été" {...field} className="h-12 text-lg" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="location"
                  render={({ field }) => (
                    <FormItem className="col-span-2">
                      <FormLabel>Lieu</FormLabel>
                      <FormControl>
                        <Input placeholder="ex: Parc Central, Lyon" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="startDatetime"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Date & Heure de début</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <Input type="datetime-local" {...field} className="pl-10" />
                          <CalendarIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="endDatetime"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Date & Heure de fin (Optionnel)</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <Input type="datetime-local" {...field} className="pl-10" />
                          <CalendarIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="price"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Prix (€)</FormLabel>
                      <FormControl>
                        <Input type="number" min="0" step="0.01" {...field} />
                      </FormControl>
                      <FormDescription>Laissez à 0 pour les événements gratuits</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="capacity"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Capacité</FormLabel>
                      <FormControl>
                        <Input type="number" min="1" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="tags"
                  render={({ field }) => (
                    <FormItem className="col-span-2">
                      <FormLabel>Tags</FormLabel>
                      <FormControl>
                        <Input placeholder="musique, plein air, festival (séparés par des virgules)" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="imageUrl"
                  render={({ field }) => (
                    <FormItem className="col-span-2">
                      <FormLabel>URL de l'image de couverture (Optionnel)</FormLabel>
                      <FormControl>
                        <Input placeholder="https://..." {...field} />
                      </FormControl>
                      <FormDescription>Lien vers une image hébergée en ligne (Unsplash, etc.)</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem className="col-span-2">
                      <FormLabel>Description</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="Décrivez votre événement..." 
                          className="min-h-[150px] resize-y" 
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="flex justify-end gap-4 pt-4">
                <Button type="button" variant="outline" onClick={() => setLocation("/")}>
                  Annuler
                </Button>
                <Button 
                  type="submit" 
                  className="bg-gradient-to-r from-primary to-purple-600 px-8"
                  disabled={createEventMutation.isPending}
                >
                  {createEventMutation.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                  {createEventMutation.isPending ? "Création..." : "Créer l'événement"}
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
