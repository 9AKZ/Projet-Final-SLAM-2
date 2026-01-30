import { useState } from "react";
import { useEvents, useJoinEvent, useLeaveEvent, useDeleteEvent } from "@/hooks/use-events";
import { useAuth } from "@/hooks/use-auth";
import { Link } from "wouter";
import { format } from "date-fns";
import { 
  MapPin, 
  Calendar, 
  Users, 
  Tag, 
  Search, 
  Filter, 
  ArrowRight, 
  Euro,
  Loader2,
  Trash2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { motion } from "framer-motion";

export default function HomePage() {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<string>("all");
  
  // Prepare filters for API
  const apiFilters = {
    search: search || undefined,
    // Add date filtering logic if needed based on `filter` state
  };

  const { data: events, isLoading, error } = useEvents(apiFilters);
  const { user } = useAuth();
  const joinMutation = useJoinEvent();
  const leaveMutation = useLeaveEvent();
  const deleteMutation = useDeleteEvent();

  const handleJoinToggle = (eventId: number, isJoined: boolean) => {
    if (!user) return; // Redirect to login handled by UI link
    if (isJoined) {
      leaveMutation.mutate(eventId);
    } else {
      joinMutation.mutate(eventId);
    }
  };

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] text-center p-4">
        <h2 className="text-2xl font-bold text-destructive mb-2">Une erreur est survenue</h2>
        <p className="text-muted-foreground mb-4">Impossible de charger les événements. Veuillez réessayer.</p>
        <Button onClick={() => window.location.reload()}>Réessayer</Button>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold">Explorer les Événements</h1>
          <p className="text-muted-foreground mt-1">Découvrez ce qui se passe autour de vous</p>
        </div>
        
        {user && (
          <Link href="/create">
            <Button className="bg-gradient-to-r from-primary to-purple-600 shadow-lg shadow-primary/25 hover:shadow-xl transition-all">
              Créer un Événement <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </Link>
        )}
      </div>

      {/* Filters Bar */}
      <div className="bg-card rounded-xl p-4 shadow-sm border border-border/50 flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input 
            placeholder="Rechercher des événements..." 
            className="pl-9 bg-background border-border/50"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="w-full md:w-48">
          <Select value={filter} onValueChange={setFilter}>
            <SelectTrigger className="bg-background border-border/50">
              <div className="flex items-center gap-2">
                <Filter className="w-4 h-4" />
                <SelectValue placeholder="Filtrer par" />
              </div>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Toutes les dates</SelectItem>
              <SelectItem value="today">Aujourd'hui</SelectItem>
              <SelectItem value="week">Cette semaine</SelectItem>
              <SelectItem value="weekend">Ce week-end</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Events Grid */}
      {isLoading ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-96 bg-muted animate-pulse rounded-2xl" />
          ))}
        </div>
      ) : events?.length === 0 ? (
        <div className="text-center py-20 bg-muted/30 rounded-3xl border border-dashed border-border">
          <Calendar className="w-16 h-16 mx-auto text-muted-foreground/50 mb-4" />
          <h3 className="text-xl font-bold mb-2">Aucun événement trouvé</h3>
          <p className="text-muted-foreground mb-6">Essayez d'ajuster vos filtres ou créez un nouvel événement.</p>
          {user && (
            <Link href="/create">
              <Button>Créer un événement</Button>
            </Link>
          )}
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {events?.map((event) => (
            <motion.div 
              key={event.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="group bg-card rounded-2xl overflow-hidden border border-border/50 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col h-full"
            >
              {/* Image Area */}
              <div className="relative h-48 bg-muted overflow-hidden">
                {event.imageUrl ? (
                  <img 
                    src={event.imageUrl} 
                    alt={event.title} 
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary/10 to-purple-600/10 text-primary/30">
                    <Calendar className="w-12 h-12" />
                  </div>
                )}
                <div className="absolute top-3 right-3 flex gap-2">
                  <Badge className="bg-white/90 text-foreground backdrop-blur-sm shadow-sm hover:bg-white">
                    {Number(event.price) === 0 ? "Gratuit" : `€${event.price}`}
                  </Badge>
                  {event.status === "DRAFT" && <Badge variant="secondary">Brouillon</Badge>}
                </div>
              </div>

              {/* Content Area */}
              <div className="p-5 flex-1 flex flex-col">
                <div className="flex gap-2 mb-3">
                  {event.tags?.map((tag) => (
                    <span key={tag} className="text-[10px] font-bold uppercase tracking-wider text-primary bg-primary/10 px-2 py-1 rounded-md">
                      {tag}
                    </span>
                  ))}
                </div>

                <Link href={`/event/${event.id}`}>
                  <h3 className="text-xl font-bold mb-2 group-hover:text-primary transition-colors cursor-pointer line-clamp-1">
                    {event.title}
                  </h3>
                </Link>

                <div className="space-y-2 mb-6 flex-1">
                  <div className="flex items-center text-sm text-muted-foreground">
                    <Calendar className="w-4 h-4 mr-2 text-primary" />
                    {format(new Date(event.startDatetime), "d MMM yyyy • HH:mm")}
                  </div>
                  <div className="flex items-center text-sm text-muted-foreground">
                    <MapPin className="w-4 h-4 mr-2 text-primary" />
                    <span className="truncate">{event.location}</span>
                  </div>
                  <div className="flex items-center text-sm text-muted-foreground">
                    <Users className="w-4 h-4 mr-2 text-primary" />
                    {event.participantCount} / {event.capacity} participants
                  </div>
                </div>

                {/* Actions Footer */}
                <div className="flex items-center justify-between pt-4 border-t border-border/50 mt-auto">
                  {user ? (
                    event.isOwner ? (
                      <div className="flex gap-2 w-full">
                         <Link href={`/event/${event.id}`} className="flex-1">
                          <Button variant="outline" className="w-full">Modifier</Button>
                        </Link>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button variant="ghost" size="icon" className="text-destructive hover:bg-destructive/10">
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Supprimer l'événement ?</AlertDialogTitle>
                              <AlertDialogDescription>
                                Cette action est irréversible. Cela supprimera définitivement l'événement.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Annuler</AlertDialogCancel>
                              <AlertDialogAction 
                                onClick={() => deleteMutation.mutate(event.id)}
                                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                              >
                                {deleteMutation.isPending ? "Suppression..." : "Supprimer"}
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    ) : (
                      <Button 
                        onClick={() => handleJoinToggle(event.id, !!event.isJoined)}
                        disabled={joinMutation.isPending || leaveMutation.isPending}
                        variant={event.isJoined ? "secondary" : "default"}
                        className={`w-full ${!event.isJoined && "bg-gradient-to-r from-primary to-purple-600"}`}
                      >
                        {(joinMutation.isPending || leaveMutation.isPending) ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : event.isJoined ? (
                          "Quitter l'événement"
                        ) : (
                          "Rejoindre l'événement"
                        )}
                      </Button>
                    )
                  ) : (
                    <Link href="/auth" className="w-full">
                      <Button variant="outline" className="w-full">Se connecter pour participer</Button>
                    </Link>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
