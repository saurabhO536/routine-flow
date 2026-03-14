import { Flame } from "lucide-react";
import { NavLink } from "@/components/NavLink";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { navItems } from "@/lib/navigation";

export function AppSidebar() {
  const { state, isMobile, setOpenMobile } = useSidebar();
  const collapsed = !isMobile && state === "collapsed";

  return (
    <Sidebar side="right" collapsible="offcanvas" className="border-l-0">
      <SidebarContent className="pt-4 glass-navbar md:m-2 md:rounded-2xl">
        {!collapsed && (
          <div className="px-4 pb-4 flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center shadow-[0_0_20px_-5px_hsl(var(--primary)/0.7)]">
              <Flame className="h-4 w-4 text-primary-foreground" />
            </div>
            <span className="text-sm font-bold text-gradient-blue">RoutineFlow</span>
          </div>
        )}
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild>
                    <NavLink
                      to={item.url}
                      end={item.url === "/"}
                      aria-label={item.title}
                      onClick={() => {
                        if (isMobile) setOpenMobile(false);
                      }}
                      className="tap-target hover:bg-sidebar-accent/60 rounded-xl transition-colors"
                      activeClassName="bg-sidebar-accent text-sidebar-accent-foreground font-semibold shadow-[0_0_18px_-7px_rgba(34,211,238,0.7)]"
                    >
                      <item.icon className="mr-2 h-4 w-4" />
                      {!collapsed && <span>{item.title}</span>}
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="px-3 py-2 border-t border-border/30">
        {collapsed ? (
          <span className="sr-only">Copyright Saurabh Patil</span>
        ) : (
          <p className="text-[11px] text-muted-foreground text-center">© Saurabh Patil</p>
        )}
      </SidebarFooter>
    </Sidebar>
  );
}
