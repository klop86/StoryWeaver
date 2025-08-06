import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Landing from "@/pages/landing";
import VibeCodingHome from "@/pages/vibe-coding-home";
import StoryBuilder from "@/pages/story-builder";
import TypeformStoryBuilder from "@/components/typeform-story-builder";
import StoryOutput from "@/pages/story-output";
import Paywall from "@/pages/paywall";
import Success from "@/pages/success";

function Router() {
  return (
    <Switch>
      <Route path="/" component={VibeCodingHome} />
      <Route path="/original" component={Landing} />
      <Route path="/story-builder" component={TypeformStoryBuilder} />
      <Route path="/story-builder-old" component={StoryBuilder} />
      <Route path="/story/:id" component={StoryOutput} />
      <Route path="/paywall/:id" component={Paywall} />
      <Route path="/success/:id" component={Success} />
      <Route component={NotFound} />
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
