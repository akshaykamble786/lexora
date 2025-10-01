import React from "react";
import { Link, useLocation } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { BookOpen, Library, Settings, Moon, Sun } from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarProvider,
  SidebarTrigger } from
"@/components/ui/sidebar";
import { Button } from "@/components/ui/button";

export default function Layout({ children, currentPageName }) {
  const location = useLocation();
  const [isDark, setIsDark] = React.useState(false);

  const toggleTheme = () => {
    setIsDark(!isDark);
    document.documentElement.classList.toggle('dark');
  };

  const navigationItems = [
  {
    title: "Library",
    url: createPageUrl("Library"),
    icon: Library
  },
  {
    title: "Settings",
    url: createPageUrl("Settings"),
    icon: Settings
  }];


  return (
    <div className={isDark ? 'dark' : ''}>
      <style>
        {`
          :root {
            --primary: 30 41 59;
            --secondary: 100 116 139;
            --accent: 59 130 246;
            --background: 255 255 255;
            --foreground: 15 23 42;
            --muted: 248 250 252;
            --border: 226 232 240;
          }
          .dark {
            --primary: 248 250 252;
            --secondary: 148 163 184;
            --accent: 59 130 246;
            --background: 15 23 42;
            --foreground: 248 250 252;
            --muted: 30 41 59;
            --border: 51 65 85;
          }
          body {
            font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
          }
        `}
      </style>
      
      <SidebarProvider>
        <div className="min-h-screen flex w-full bg-background transition-colors duration-300">
          <Sidebar className="border-r border-border bg-background">
            <SidebarHeader className="bg-[#1a1a2e] text-[#fff] p-6 flex flex-col gap-2 border-b border-border">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="bg-[#a48fff] w-10 h-10 rounded-xl flex items-center justify-center">
                    <BookOpen className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h2 className="font-bold text-foreground text-lg">Lexora</h2>
                    <p className="text-secondary text-xs"></p>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={toggleTheme}
                  className="w-9 h-9 rounded-lg">

                  {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                </Button>
              </div>
            </SidebarHeader>
            
            <SidebarContent className="bg-[#1a1a2e] text-[#fff] p-4 flex min-h-0 flex-1 flex-col gap-2 overflow-auto group-data-[collapsible=icon]:overflow-hidden">
              <SidebarGroup>
                <SidebarGroupContent>
                  <SidebarMenu>
                    {navigationItems.map((item) =>
                    <SidebarMenuItem key={item.title}>
                        <SidebarMenuButton
                        asChild
                        className={`hover:bg-muted rounded-xl transition-all duration-200 ${
                        location.pathname === item.url ? 'bg-muted text-accent' : ''}`
                        }>

                          <Link to={item.url} className="px-4 py-3 text-sm peer/menu-button flex w-full items-center gap-2 overflow-hidden outline-none ring-sidebar-ring focus-visible:ring-2 active:bg-sidebar-accent active:text-sidebar-accent-foreground disabled:pointer-events-none disabled:opacity-50 group-has-[[data-sidebar=menu-action]]/menu-item:pr-8 aria-disabled:pointer-events-none aria-disabled:opacity-50 data-[active=true]:bg-sidebar-accent data-[active=true]:font-medium data-[active=true]:text-sidebar-accent-foreground data-[state=open]:hover:bg-sidebar-accent data-[state=open]:hover:text-sidebar-accent-foreground group-data-[collapsible=icon]:!size-8 group-data-[collapsible=icon]:!p-2 [&>span:last-child]:truncate [&>svg]:size-4 [&>svg]:shrink-0 hover:text-sidebar-accent-foreground h-8 hover:bg-muted rounded-xl transition-all duration-200 gap-3">
                            <item.icon className="w-5 h-5" />
                            <span className="font-medium">{item.title}</span>
                          </Link>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    )}
                  </SidebarMenu>
                </SidebarGroupContent>
              </SidebarGroup>
            </SidebarContent>
          </Sidebar>

          <main className="flex-1 flex flex-col bg-background">
            <header className="bg-background border-b border-border px-6 py-4 md:hidden">
              <div className="flex items-center gap-4">
                <SidebarTrigger className="hover:bg-muted p-2 rounded-lg transition-colors duration-200" />
                <h1 className="text-xl font-bold text-foreground">ReadAI</h1>
              </div>
            </header>
            <div className="flex-1">
              {children}
            </div>
          </main>
        </div>
      </SidebarProvider>
    </div>);

}
