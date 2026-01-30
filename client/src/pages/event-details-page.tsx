import { useRoute, Link, useLocation } from "wouter";
import { useEvent, useJoinEvent, useLeaveEvent, useDeleteEvent } from "@/hooks/use-events";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Calendar,
  MapPin,
  Users,
  Clock,
  ArrowLeft,
  Share2,
  Trash2,
  Edit,
  Loader2
} from "lucide-react";
import { format } from "date-fns";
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

export default function EventDetailsPage() {
  const [match, params] = useRoute("/event/:id");
  const [, setLocation] = useLocation();
  const id = Number(params?.id);
  const { data, isLoading, error } = useEvent(id);
  const { user } = useAuth();
  
  const joinMutation = useJoinEvent();
  const leaveMutation = useLeaveEvent();
  const deleteMutation = useDeleteEvent();

  if (isLoading) return <div className="flex justify-center p-20"><Loader2 className="w-10 h-10 animate-spin text-primary" /></div>;
  if (error || !data) return <div className="text-center p-20">Événement non trouvé</div>;

  const { event } = data;

  const handleJoinToggle = () => {
    if (!user) return setLocation("/auth");
    if (event.isJoined) {
      leaveMutation.mutate(event.id);
    } else {
      joinMutation.mutate(event.id);
    }
  };

  const handleDelete = () => {
    deleteMutation.mutate(event.id, {
      onSuccess: () => setLocation("/")
    });
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-20">
      <Link href="/">
        <Button variant="ghost" className="mb-4 pl-0 hover:pl-2 transition-all">
          <ArrowLeft className="w-4 h-4 mr-2" /> Retour aux Événements
        </Button>
      </Link>

      <div className="relative rounded-3xl overflow-hidden aspect-video md:aspect-[21/9] shadow-2xl">
        {event.imageUrl ? (
          <img src={event.imageUrl} alt={event.title} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-primary/20 to-purple-600/20 flex items-center justify-center">
            <Calendar className="w-20 h-20 text-primary/20" />
          </div>
        )}
        <div className="absolute top-6 right-6 flex gap-3">
          <Badge className="bg-white/90 text-foreground backdrop-blur-md px-4 py-1.5 text-base shadow-lg">
            {Number(event.price) === 0 ? "Gratuit" : `€${event.price}`}
          </Badge>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="md:col-span-2 space-y-8">
          <div>
            <div className="flex gap-2 mb-4">
              {event.tags?.map((tag) => (
                <Badge key={tag} variant="secondary" className="uppercase text-xs tracking-wider">
                  {tag}
                </Badge>
              ))}
            </div>
            <h1 className="text-4xl md:text-5xl font-display font-bold text-foreground mb-4 leading-tight">
              {event.title}
            </h1>
            <p className="text-lg text-muted-foreground leading-relaxed whitespace-pre-wrap">
              {event.description}
            </p>
          </div>
        </div>

        {/* Sidebar Info */}
        <div className="space-y-6">
          <div className="bg-card border border-border/50 rounded-2xl p-6 shadow-lg space-y-6 sticky top-24">
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <div className="p-2 bg-primary/10 rounded-lg text-primary">
                  <Calendar className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Date & Heure</p>
                  <p className="font-semibold">
                    {format(new Date(event.startDatetime), "EEEE d MMMM yyyy")}
                  </p>
                  <p className="text-sm">
                    {format(new Date(event.startDatetime), "HH:mm")}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="p-2 bg-primary/10 rounded-lg text-primary">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Lieu</p>
                  <p className="font-semibold">{event.location}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="p-2 bg-primary/10 rounded-lg text-primary">
                  <Users className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Capacité</p>
                  <p className="font-semibold">
                    {event.participantCount} / {event.capacity} participants
                  </p>
                  <div className="w-full bg-secondary h-2 rounded-full mt-2 overflow-hidden">
                    <div 
                      className="bg-primary h-full rounded-full transition-all duration-500"
                      style={{ width: `${Math.min((event.participantCount / event.capacity) * 100, 100)}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-border">
              {event.isOwner ? (
                <div className="grid grid-cols-2 gap-3">
                  <Button variant="outline" className="w-full">
                    <Edit className="w-4 h-4 mr-2" /> Modifier
                  </Button>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="destructive" className="w-full">
                        <Trash2 className="w-4 h-4 mr-2" /> Supprimer
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Êtes-vous sûr ?</AlertDialogTitle>
                        <AlertDialogDescription>
                          Cette action est irréversible. Cela supprimera définitivement l'événement et retirera tous les participants.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Annuler</AlertDialogCancel>
                        <AlertDialogAction onClick={handleDelete} className="bg-destructive hover:bg-destructive/90">
                          Supprimer l'événement
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              ) : (
                <Button 
                  onClick={handleJoinToggle}
                  disabled={joinMutation.isPending || leaveMutation.isPending}
                  className={`w-full h-12 text-lg font-semibold shadow-lg transition-all hover:scale-[1.02] active:scale-[0.98] ${
                    event.isJoined 
                      ? "bg-secondary text-secondary-foreground hover:bg-secondary/80" 
                      : "bg-gradient-to-r from-primary to-purple-600 hover:shadow-primary/25"
                  }`}
                >
                  {event.isJoined ? "Quitter l'événement" : "Rejoindre l'événement"}
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
