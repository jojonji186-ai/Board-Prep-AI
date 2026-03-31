import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { useGetMe, useLogout } from "@workspace/api-client-react";
import { Activity, BrainCircuit, LayoutDashboard, LogOut, Menu, UserCircle, Stethoscope, Zap } from "lucide-react";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";

export function Layout({ children }: { children: React.ReactNode }) {
  const [location, setLocation] = useLocation();
  const { data: user } = useGetMe({
    query: { retry: false, refetchOnWindowFocus: false }
  });
  const logout = useLogout();
  const queryClient = useQueryClient();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout.mutate(undefined, {
      onSuccess: () => {
        queryClient.clear();
        setLocation("/");
      }
    });
  };

  const navItems = [
    { href: "/nclex", label: "NCLEX", icon: Stethoscope },
    { href: "/usmle", label: "USMLE", icon: BrainCircuit },
    { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <div className="flex items-center gap-6">
            <Link href="/" className="flex items-center gap-2 group">
              <div className="bg-primary text-primary-foreground p-1.5 rounded-md group-hover:bg-accent transition-colors">
                <Activity className="h-5 w-5" />
              </div>
              <span className="font-bold text-lg tracking-tight">BoardPrep AI</span>
            </Link>

            {user && (
              <nav className="hidden md:flex items-center gap-1">
                {navItems.map((item) => {
                  const isActive = location.startsWith(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={`flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                        isActive 
                          ? "bg-secondary text-foreground" 
                          : "text-muted-foreground hover:text-foreground hover:bg-secondary/50"
                      }`}
                    >
                      <item.icon className="h-4 w-4" />
                      {item.label}
                    </Link>
                  );
                })}
              </nav>
            )}
          </div>

          <div className="flex items-center gap-4">
            {user ? (
              <>
                {!user.isPro && (
                  <Button variant="outline" size="sm" className="hidden sm:flex border-accent text-accent hover:bg-accent hover:text-white" asChild>
                    <Link href="/upgrade">
                      <Zap className="h-4 w-4 mr-2" />
                      Upgrade to Pro
                    </Link>
                  </Button>
                )}
                
                <div className="hidden md:flex items-center gap-4 border-l pl-4 ml-2">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <UserCircle className="h-4 w-4" />
                    <span className="truncate max-w-[120px]">{user.name}</span>
                  </div>
                  <Button variant="ghost" size="sm" onClick={handleLogout} className="text-muted-foreground hover:text-foreground">
                    <LogOut className="h-4 w-4 mr-2" />
                    Logout
                  </Button>
                </div>

                <Sheet open={isMobileMenuOpen} onOpenChange={setIsMobileMenuOpen}>
                  <SheetTrigger asChild className="md:hidden">
                    <Button variant="ghost" size="icon">
                      <Menu className="h-5 w-5" />
                    </Button>
                  </SheetTrigger>
                  <SheetContent side="right" className="flex flex-col">
                    <div className="flex items-center gap-2 mb-8">
                      <div className="bg-primary text-primary-foreground p-1.5 rounded-md">
                        <Activity className="h-5 w-5" />
                      </div>
                      <span className="font-bold text-lg">BoardPrep AI</span>
                    </div>
                    
                    <nav className="flex flex-col gap-2">
                      {navItems.map((item) => (
                        <Link 
                          key={item.href} 
                          href={item.href}
                          onClick={() => setIsMobileMenuOpen(false)}
                          className={`flex items-center gap-3 px-4 py-3 rounded-md text-sm font-medium ${
                            location.startsWith(item.href)
                              ? "bg-secondary text-foreground"
                              : "text-muted-foreground hover:text-foreground hover:bg-secondary/50"
                          }`}
                        >
                          <item.icon className="h-5 w-5" />
                          {item.label}
                        </Link>
                      ))}
                      
                      {!user.isPro && (
                        <Link 
                          href="/upgrade"
                          onClick={() => setIsMobileMenuOpen(false)}
                          className="flex items-center gap-3 px-4 py-3 rounded-md text-sm font-medium text-accent bg-accent/10 hover:bg-accent/20 mt-4"
                        >
                          <Zap className="h-5 w-5" />
                          Upgrade to Pro
                        </Link>
                      )}
                    </nav>

                    <div className="mt-auto border-t pt-6 flex flex-col gap-4">
                      <div className="flex items-center gap-3 px-4 text-sm font-medium">
                        <UserCircle className="h-5 w-5 text-muted-foreground" />
                        {user.name}
                      </div>
                      <Button variant="outline" className="w-full justify-start" onClick={handleLogout}>
                        <LogOut className="h-4 w-4 mr-2" />
                        Logout
                      </Button>
                    </div>
                  </SheetContent>
                </Sheet>
              </>
            ) : (
              <>
                <Button variant="ghost" asChild className="hidden sm:flex">
                  <Link href="/login">Log in</Link>
                </Button>
                <Button asChild>
                  <Link href="/register">Get Started Free</Link>
                </Button>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1">
        {children}
      </main>
    </div>
  );
}
