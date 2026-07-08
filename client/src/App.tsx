import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "./pages/Home";
import Dashboard from "./pages/Dashboard";
import Leads from "./pages/Leads";
import Campaigns from "./pages/Campaigns";
import CampaignDetail from "./pages/CampaignDetail";
import Autopilot from "./pages/Autopilot";
import Audit from "./pages/Audit";
import Analytics from "./pages/Analytics";
import DashboardLayout from "./components/DashboardLayout";

function Router() {
  return (
    <Switch>
      <Route path={"/"} component={Home} />
      <Route path={"/dashboard"}>
        <DashboardLayout><Dashboard /></DashboardLayout>
      </Route>
      <Route path={"/leads"}>
        <DashboardLayout><Leads /></DashboardLayout>
      </Route>
      <Route path={"/campaigns"}>
        <DashboardLayout><Campaigns /></DashboardLayout>
      </Route>
      <Route path={"/campaigns/:id"}>
        {(params) => <DashboardLayout><CampaignDetail id={parseInt(params.id)} /></DashboardLayout>}
      </Route>
      <Route path={"/autopilot"}>
        <DashboardLayout><Autopilot /></DashboardLayout>
      </Route>
      <Route path={"/audit"}>
        <DashboardLayout><Audit /></DashboardLayout>
      </Route>
      <Route path={"/analytics"}>
        <DashboardLayout><Analytics /></DashboardLayout>
      </Route>
      <Route path={"/404"} component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="dark">
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
