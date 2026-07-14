import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Brand } from "@/components/brand";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";

export function SiteHeader() {
  const [signedIn, setSignedIn] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSignedIn(!!data.session));
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSignedIn(!!s));
    return () => data.subscription.unsubscribe();
  }, []);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border/60 bg-background/80 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link to="/">
          <Brand />
        </Link>
        <nav className="hidden gap-8 md:flex">
          <a href="#stay" className="text-sm text-muted-foreground hover:text-foreground">Stay</a>
          <a href="#dining" className="text-sm text-muted-foreground hover:text-foreground">Dining</a>
          <a href="#experiences" className="text-sm text-muted-foreground hover:text-foreground">Experiences</a>
          <a href="#gallery" className="text-sm text-muted-foreground hover:text-foreground">Gallery</a>
        </nav>
        <div className="flex items-center gap-2">
          {signedIn ? (
            <Button asChild size="sm">
              <Link to="/home">My stay</Link>
            </Button>
          ) : (
            <Button asChild size="sm" variant="outline">
              <Link to="/auth">Guest sign in</Link>
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}
