import { useLocation } from "wouter";
import { Home, BookOpen, Library, User } from "lucide-react";

const navItems = [
  { id: "home", label: "Home", icon: Home, path: "/" },
  { id: "journal", label: "Journal", icon: BookOpen, path: "/journal" },
  { id: "library", label: "Library", icon: Library, path: "/library" },
  { id: "profile", label: "Profile", icon: User, path: "/profile" },
];

export default function BottomNavigation() {
  const [location, setLocation] = useLocation();

  const isActive = (path: string) => {
    if (path === "/") {
      return location === "/" || 
             location.startsWith("/universe") || 
             location.startsWith("/why-inquiry") || 
             location.startsWith("/uncertainty") || 
             location.startsWith("/philosophers") || 
             location.startsWith("/dialogue");
    }
    return location === path;
  };

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-slate-900/90 backdrop-blur-lg border-t border-cyan-500/20 z-50">
      <div className="max-w-md mx-auto px-4 py-2">
        <div className="flex justify-around items-center">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.path);
            
            return (
              <button
                key={item.id}
                onClick={() => setLocation(item.path)}
                className="flex flex-col items-center py-2 px-3 rounded-lg hover:bg-cyan-500/10 transition-colors"
                data-testid={`nav-${item.id}`}
              >
                <div className="w-6 h-6 mb-1">
                  <Icon 
                    className={`w-full h-full ${
                      active ? "text-cyan-500" : "text-gray-400"
                    }`} 
                  />
                </div>
                <span 
                  className={`text-xs ${
                    active ? "text-cyan-500" : "text-gray-400"
                  }`}
                >
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
}