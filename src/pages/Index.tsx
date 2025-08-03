import { useState } from "react";
import AuthPage from "@/components/AuthPage";
import QueueDashboard from "@/components/QueueDashboard";

const Index = () => {
  const [user, setUser] = useState<string | null>(null);

  const handleLogin = (email: string) => {
    setUser(email);
  };

  const handleLogout = () => {
    setUser(null);
  };

  if (!user) {
    return <AuthPage onLogin={handleLogin} />;
  }

  return <QueueDashboard userEmail={user} onLogout={handleLogout} />;
};

export default Index;
