import { Switch, Route, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { AuthProvider, useAuth } from "@/hooks/use-auth";
import { Layout } from "@/components/layout";
import { Loader2 } from "lucide-react";

import NotFound from "@/pages/not-found";
import AuthPage from "@/pages/auth-page";
import HomePage from "@/pages/home-page";
import CreateEventPage from "@/pages/create-event-page";
import EventDetailsPage from "@/pages/event-details-page";
import ProfilePage from "@/pages/profile-page";

// Protected Route Wrapper
function ProtectedRoute({ component: Component }: { component: React.ComponentType }) {
  const { user, isLoading } = useAuth();
  const [, setLocation] = useLocation();

  if (isLoading) {
    return <div className="min-h-screen flex items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;
  }

  if (!user) {
    setLocation("/auth");
    return null;
  }

  return <Component />;
}

function Router() {
  return (
    <Switch>
      <Route path="/auth" component={AuthPage} />
      
      {/* Routes wrapped in Layout */}
      <Route path="/">
        <Layout>
          <HomePage />
        </Layout>
      </Route>
      
      <Route path="/event/:id">
        <Layout>
          <EventDetailsPage />
        </Layout>
      </Route>

      <Route path="/create">
        <Layout>
          <ProtectedRoute component={CreateEventPage} />
        </Layout>
      </Route>

      <Route path="/profile">
        <Layout>
          <ProtectedRoute component={ProfilePage} />
        </Layout>
      </Route>

      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <Router />
        <Toaster />
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
