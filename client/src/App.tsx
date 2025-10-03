import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/use-auth";
import { ProtectedRoute } from "@/components/auth/protected-route";

// Pages
import Login from "@/pages/login";
import Register from "@/pages/register";
import Dashboard from "@/pages/dashboard";
import Assets from "@/pages/assets";
import Risks from "@/pages/risks";
import SoA from "@/pages/soa";
import Incidents from "@/pages/incidents";
import AuditLogs from "@/pages/audit-logs";
import Users from "@/pages/users";
import NotFound from "@/pages/not-found";

function Router() {
  const { isAuthenticated } = useAuth();

  return (
    <Switch>
      {!isAuthenticated ? (
        <>
          <Route path="/login" component={Login} />
          <Route path="/register" component={Register} />
          <Route path="*">
            {() => <Login />}
          </Route>
        </>
      ) : (
        <>
          <Route path="/" component={Dashboard} />
          <Route path="/assets">
            <ProtectedRoute requiredRoles={['admin', 'security_officer', 'staff']}>
              <Assets />
            </ProtectedRoute>
          </Route>
          <Route path="/risks">
            <ProtectedRoute requiredRoles={['admin', 'security_officer', 'staff']}>
              <Risks />
            </ProtectedRoute>
          </Route>
          <Route path="/soa">
            <ProtectedRoute requiredRoles={['admin', 'security_officer', 'auditor']}>
              <SoA />
            </ProtectedRoute>
          </Route>
          <Route path="/incidents">
            <ProtectedRoute requiredRoles={['admin', 'security_officer', 'staff']}>
              <Incidents />
            </ProtectedRoute>
          </Route>
          <Route path="/audit-logs">
            <ProtectedRoute requiredRoles={['admin', 'security_officer', 'auditor']}>
              <AuditLogs />
            </ProtectedRoute>
          </Route>
          <Route path="/users">
            <ProtectedRoute requiredRoles={['admin', 'security_officer']}>
              <Users />
            </ProtectedRoute>
          </Route>
          <Route path="/login" component={Login} />
          <Route path="/register" component={Register} />
          <Route component={NotFound} />
        </>
      )}
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
