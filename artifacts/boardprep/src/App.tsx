import { Switch, Route, Router as WouterRouter, useLocation } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useGetMe } from "@workspace/api-client-react";
import NotFound from "@/pages/not-found";
import { Layout } from "@/components/layout";
import { Loader2 } from "lucide-react";
import { useEffect } from "react";

// Pages
import Home from "@/pages/home";
import Login from "@/pages/login";
import Register from "@/pages/register";
import Dashboard from "@/pages/dashboard";
import NclexHub from "@/pages/nclex-hub";
import UsmleHub from "@/pages/usmle-hub";
import Flashcards from "@/pages/flashcards";
import Practice from "@/pages/practice";
import Upgrade from "@/pages/upgrade";
import SubjectStudy from "@/pages/subject-study";

const queryClient = new QueryClient();

function ProtectedRoute({ component: Component, ...rest }: { component: React.ComponentType<any>, [key: string]: any }) {
  const [, setLocation] = useLocation();
  const { data: user, isLoading } = useGetMe({
    query: { retry: false }
  });

  useEffect(() => {
    if (!isLoading && !user) {
      setLocation("/login");
    }
  }, [user, isLoading, setLocation]);

  if (isLoading) {
    return (
      <div className="flex h-[calc(100vh-4rem)] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!user) return null;

  return <Component {...rest} />;
}

function PublicOnlyRoute({ component: Component, ...rest }: { component: React.ComponentType<any> }) {
  const [, setLocation] = useLocation();
  const { data: user, isLoading } = useGetMe({
    query: { retry: false }
  });

  useEffect(() => {
    if (!isLoading && user) {
      setLocation("/dashboard");
    }
  }, [user, isLoading, setLocation]);

  if (isLoading) {
    return (
      <div className="flex h-[calc(100vh-4rem)] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (user) return null;

  return <Component {...rest} />;
}

function Router() {
  return (
    <Layout>
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/login"><PublicOnlyRoute component={Login} /></Route>
        <Route path="/register"><PublicOnlyRoute component={Register} /></Route>
        
        <Route path="/dashboard"><ProtectedRoute component={Dashboard} /></Route>
        
        <Route path="/nclex"><ProtectedRoute component={NclexHub} /></Route>
        <Route path="/usmle"><ProtectedRoute component={UsmleHub} /></Route>
        
        {/* Topic study pages */}
        <Route path="/nclex/topic/:topic">
          {(params) => (
            <ProtectedRoute component={SubjectStudy} examType="NCLEX" topic={params.topic} />
          )}
        </Route>
        <Route path="/usmle/topic/:topic">
          {(params) => (
            <ProtectedRoute component={SubjectStudy} examType="USMLE" topic={params.topic} />
          )}
        </Route>

        {/* Flashcards */}
        <Route path="/nclex/flashcards"><ProtectedRoute component={() => <Flashcards examType="NCLEX" />} /></Route>
        <Route path="/usmle/flashcards"><ProtectedRoute component={() => <Flashcards examType="USMLE" />} /></Route>
        
        {/* Practice */}
        <Route path="/nclex/practice"><ProtectedRoute component={() => <Practice examType="NCLEX" />} /></Route>
        <Route path="/usmle/practice"><ProtectedRoute component={() => <Practice examType="USMLE" />} /></Route>
        
        <Route path="/upgrade"><ProtectedRoute component={Upgrade} /></Route>
        
        <Route component={NotFound} />
      </Switch>
    </Layout>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL?.replace(/\/$/, "") || ""}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
