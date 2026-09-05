"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import NextImage from "next/image";
import { usePathname } from "next/navigation";
import { db } from "@/lib/firebase";
import { collection, query, where, onSnapshot, doc, getDoc } from "firebase/firestore";
import { COLLECTIONS, type PlatformSettingsDoc } from "@/lib/schema";
import { useUserProfile } from "@/contexts/user-profile-context";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuBadge,
} from "@/components/ui/sidebar";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  LayoutDashboard,
  Target,
  FolderKanban,
  Users,
  Building,
  FileText,
  Calendar,
  CheckSquare,
  MessageSquare,
  Bell,
  Settings,
  LogOut,
  ChevronUp,
  ChevronDown,
  ChevronRight,
  Sparkles,
  User,
  ImageIcon,
  Rocket,
  Battery,
  UserCog,
  Building2,
  Heart,
  Phone,
  CalendarClock,
  Eye,
  EyeOff,
  UserCheck,
  Bug,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";

type NavItem = { title: string; href: string; icon: LucideIcon; badge?: string };

// Modules not related to Urban Ministries
const otherModulesItems: NavItem[] = [
  {
    title: "Dashboard",
    href: "/portal",
    icon: LayoutDashboard,
  },
  {
    title: "Documents",
    href: "/portal/documents",
    icon: FileText,
  },
  {
    title: "Rocks",
    href: "/portal/rocks",
    icon: CheckSquare,
  },
  {
    title: "Bug Tracker",
    href: "/portal/bug-tracker",
    icon: Bug,
  },
  {
    title: "Ask IntellEDGE",
    href: "/portal/ask",
    icon: Sparkles,
  },
  {
    title: "Strategic Partners",
    href: "/portal/admin/strategic-partners",
    icon: Building2,
  },
  {
    title: "Hero Management",
    href: "/portal/admin/hero",
    icon: ImageIcon,
  },
  {
    title: "Contact Popup",
    href: "/portal/admin/popup",
    icon: MessageSquare,
  },
  {
    title: "Events",
    href: "/portal/admin/events",
    icon: CalendarClock,
  },
  {
    title: "Initiatives",
    href: "/portal/admin/initiatives",
    icon: Rocket,
  },
  {
    title: "TBMNC Suppliers",
    href: "/portal/admin/initiatives/tbmnc",
    icon: Battery,
  },
];

// Urban Ministries — Overview
const urbanMinistriesOverviewItems: NavItem[] = [
  {
    title: "Command Center",
    href: "/portal/command-center",
    icon: LayoutDashboard,
  },
  {
    title: "Dashboard",
    href: "/portal/admin/urban-ministries",
    icon: Heart,
  },
];

// Urban Ministries — Tracking
const urbanMinistriesTrackingItems: NavItem[] = [
  {
    title: "Calendar",
    href: "/portal/calendar",
    icon: Calendar,
  },
  {
    title: "Team Members",
    href: "/portal/admin/team-members",
    icon: UserCog,
  },
  {
    title: "Meetings",
    href: "/portal/meetings",
    icon: Users,
  },
  {
    title: "Availability",
    href: "/portal/availability",
    icon: CalendarClock,
  },
];

// Urban Ministries — Programs
const urbanMinistriesItems: NavItem[] = [
  {
    title: "Kiosk Intake Admin",
    href: "/portal/admin/urban-ministries/kiosk",
    icon: Users,
    badge: "NEW",
  },
  {
    title: "Interview Reviews",
    href: "/portal/admin/urban-ministries/kiosk/reviews",
    icon: UserCheck,
    badge: "NEW",
  },
  {
    title: "Kiosk Intake",
    href: "/portal/admin/urban-ministries/kiosk-intake",
    icon: Users,
  },
  {
    title: "Referral Tracking",
    href: "/portal/admin/urban-ministries/referrals",
    icon: CheckSquare,
  },
  {
    title: "Communications",
    href: "/portal/admin/urban-ministries/communications",
    icon: MessageSquare,
  },
];

// All available roles for the role switcher
const AVAILABLE_ROLES = [
  { value: "admin", label: "Admin" },
  { value: "team_member", label: "Team Member" },
  { value: "affiliate", label: "Affiliate" },
  { value: "client", label: "Client" },
  { value: "viewer", label: "Viewer" },
];

// Export all nav items for use in settings
export const ALL_NAV_ITEMS = [
  ...otherModulesItems.map(item => ({ ...item, section: "Other Modules" })),
  ...urbanMinistriesOverviewItems.map(item => ({ ...item, section: "Urban Ministries" })),
  ...urbanMinistriesTrackingItems.map(item => ({ ...item, section: "Urban Ministries" })),
  ...urbanMinistriesItems.map(item => ({ ...item, section: "Urban Ministries" })),
];

export function PortalSidebar() {
  const pathname = usePathname();
  const { getDisplayName, getInitials, profile } = useUserProfile();
  const [bookCallLeadsCount, setBookCallLeadsCount] = useState(0);
  const [hiddenNavItems, setHiddenNavItems] = useState<string[]>([]);
  const [roleVisibility, setRoleVisibility] = useState<Record<string, string[]>>({});
  const [previewRole, setPreviewRole] = useState<string | null>(null);
  const isAdmin = profile.role === "admin";
  
  // The effective role for filtering (either preview role or actual role)
  const effectiveRole = previewRole || profile.role;

  // Subscribe to BookCallLeads count (new leads only)
  useEffect(() => {
    if (!db) return;
    
    const q = query(
      collection(db, COLLECTIONS.BOOK_CALL_LEADS),
      where("status", "==", "new")
    );
    
    const unsubscribe = onSnapshot(
      q, 
      (snapshot) => {
        setBookCallLeadsCount(snapshot.size);
      },
      (error) => {
        // Silently handle permission errors - user may not have access to this collection
        console.warn("BookCallLeads snapshot error (may be permission-related):", error.code);
      }
    );
    
    return () => unsubscribe();
  }, []);
  
  // Load navigation settings from Firebase
  useEffect(() => {
    const loadNavSettings = async () => {
      if (!db) return;
      try {
        const docRef = doc(db, COLLECTIONS.PLATFORM_SETTINGS, "global");
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          const data = docSnap.data() as PlatformSettingsDoc;
          if (data.navigationSettings?.hiddenItems) {
            setHiddenNavItems(data.navigationSettings.hiddenItems);
          }
          if (data.navigationSettings?.roleVisibility) {
            setRoleVisibility(data.navigationSettings.roleVisibility);
          }
        }
      } catch (error) {
        console.error("Error loading navigation settings:", error);
      }
    };
    loadNavSettings();
  }, []);
  
  // Filter nav items based on role-based visibility
  const filterNavItems = (items: NavItem[]) => {
    return items.filter(item => {
      // If admin is not previewing, show all items
      if (isAdmin && !previewRole) return true;
      
      // Check role-based visibility
      const roleHiddenItems = roleVisibility[effectiveRole] || [];
      const isHiddenForRole = roleHiddenItems.includes(item.href);
      
      // Also check legacy hiddenItems for backwards compatibility
      const isGloballyHidden = hiddenNavItems.includes(item.href);
      
      return !isHiddenForRole && !isGloballyHidden;
    });
  };
  
  // Check if item should show as hidden (for admin preview)
  const isItemHidden = (href: string) => {
    const roleHiddenItems = roleVisibility[effectiveRole] || [];
    return roleHiddenItems.includes(href) || hiddenNavItems.includes(href);
  };
  
  // Collapsible state for each section
  const [openSections, setOpenSections] = useState({
    urbanMinistries: true,
    otherModules: false,
  });

  const toggleSection = (section: keyof typeof openSections) => {
    setOpenSections((prev) => ({ ...prev, [section]: !prev[section] }));
  };

  const renderNavItems = (items: NavItem[], activeByPrefix = false) => {
    return filterNavItems(items).map((item) => {
      const hidden = isItemHidden(item.href);
      return (
        <SidebarMenuItem key={item.href} className={cn(hidden && isAdmin && !previewRole && "opacity-50")}>
          <SidebarMenuButton
            asChild
            isActive={pathname === item.href || (activeByPrefix && pathname.startsWith(item.href))}
            tooltip={item.title}
          >
            <Link href={item.href}>
              <item.icon className="h-4 w-4" />
              <span>{item.title}</span>
              {hidden && isAdmin && !previewRole && (
                <EyeOff className="h-3 w-3 ml-auto text-muted-foreground" />
              )}
            </Link>
          </SidebarMenuButton>
          {item.badge && !hidden && (
            <SidebarMenuBadge className="bg-green-600 text-white">
              {item.badge}
            </SidebarMenuBadge>
          )}
        </SidebarMenuItem>
      );
    });
  };

  const renderSubLabel = (label: string) => (
    <div className="px-2 pt-3 pb-1 text-[11px] font-semibold uppercase tracking-wide text-sidebar-foreground/50">
      {label}
    </div>
  );

  return (
    <Sidebar>
      <SidebarHeader className="border-b border-sidebar-border">
        <Link href="/portal" className="flex items-center gap-2 px-2 py-4">
          <NextImage
            src="/icons/icon-512x512.svg"
            alt="Urban Ministries Logo"
            width={40}
            height={40}
            style={{ width: 'auto', height: 'auto' }}
          />
          <div className="flex flex-col">
            <span className="text-lg font-bold leading-none">Urban Ministries</span>
            <span className="text-xs text-sidebar-foreground/60">Automation Platform</span>
          </div>
        </Link>
      </SidebarHeader>

      <SidebarContent>
        {/* Urban Ministries */}
        <Collapsible open={openSections.urbanMinistries} onOpenChange={() => toggleSection("urbanMinistries")}>
          <SidebarGroup>
            <CollapsibleTrigger asChild>
              <SidebarGroupLabel className="cursor-pointer hover:bg-sidebar-accent/50 rounded-md flex items-center justify-between pr-2">
                <span>Urban Ministries</span>
                {openSections.urbanMinistries ? (
                  <ChevronDown className="h-4 w-4 text-sidebar-foreground/60" />
                ) : (
                  <ChevronRight className="h-4 w-4 text-sidebar-foreground/60" />
                )}
              </SidebarGroupLabel>
            </CollapsibleTrigger>
            <CollapsibleContent>
              <SidebarGroupContent>
                <SidebarMenu>
                  {renderSubLabel("Overview")}
                  {renderNavItems(urbanMinistriesOverviewItems)}
                  {renderSubLabel("Tracking")}
                  {renderNavItems(urbanMinistriesTrackingItems)}
                  {renderSubLabel("Programs")}
                  {renderNavItems(urbanMinistriesItems)}
                </SidebarMenu>
              </SidebarGroupContent>
            </CollapsibleContent>
          </SidebarGroup>
        </Collapsible>

        {/* Other Modules */}
        <Collapsible open={openSections.otherModules} onOpenChange={() => toggleSection("otherModules")}>
          <SidebarGroup>
            <CollapsibleTrigger asChild>
              <SidebarGroupLabel className="cursor-pointer hover:bg-sidebar-accent/50 rounded-md flex items-center justify-between pr-2">
                <span>Other Modules</span>
                {openSections.otherModules ? (
                  <ChevronDown className="h-4 w-4 text-sidebar-foreground/60" />
                ) : (
                  <ChevronRight className="h-4 w-4 text-sidebar-foreground/60" />
                )}
              </SidebarGroupLabel>
            </CollapsibleTrigger>
            <CollapsibleContent>
              <SidebarGroupContent>
                <SidebarMenu>
                  {/* Book Call Leads - with dynamic count */}
                  <SidebarMenuItem>
                    <SidebarMenuButton
                      asChild
                      isActive={pathname === "/portal/admin/book-call-leads"}
                      tooltip="Book Call Leads"
                    >
                      <Link href="/portal/admin/book-call-leads">
                        <Phone className="h-4 w-4" />
                        <span>Book Call Leads</span>
                      </Link>
                    </SidebarMenuButton>
                    {bookCallLeadsCount > 0 && (
                      <SidebarMenuBadge className="bg-red-500 text-white">
                        {bookCallLeadsCount}
                      </SidebarMenuBadge>
                    )}
                  </SidebarMenuItem>
                  {renderNavItems(otherModulesItems, true)}
                </SidebarMenu>
              </SidebarGroupContent>
            </CollapsibleContent>
          </SidebarGroup>
        </Collapsible>
      </SidebarContent>

      <SidebarFooter className="border-t border-sidebar-border">
        {/* Admin Role Switcher */}
        {isAdmin && (
          <div className="px-3 py-2 border-b border-sidebar-border">
            <div className="flex items-center gap-2 mb-2">
              <UserCheck className="h-4 w-4 text-sidebar-foreground/60" />
              <span className="text-xs font-medium text-sidebar-foreground/60">Preview as Role</span>
            </div>
            <Select
              value={previewRole || "admin"}
              onValueChange={(value) => setPreviewRole(value === "admin" ? null : value)}
            >
              <SelectTrigger className="h-8 text-xs">
                <SelectValue placeholder="Select role to preview" />
              </SelectTrigger>
              <SelectContent>
                {AVAILABLE_ROLES.map((role) => (
                  <SelectItem key={role.value} value={role.value} className="text-xs">
                    <div className="flex items-center gap-2">
                      {role.label}
                      {role.value === "admin" && (
                        <Badge variant="outline" className="text-[10px] h-4">Your Role</Badge>
                      )}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {previewRole && (
              <p className="text-[10px] text-amber-600 mt-1 flex items-center gap-1">
                <Eye className="h-3 w-3" />
                Previewing as {AVAILABLE_ROLES.find(r => r.value === previewRole)?.label}
              </p>
            )}
          </div>
        )}
        
        <SidebarMenu>
          <SidebarMenuItem>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <SidebarMenuButton className="w-full">
                  <Avatar className="h-6 w-6">
                    <AvatarFallback className="bg-primary/20 text-primary text-xs">
                      {getInitials()}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex flex-col items-start text-sm">
                    <span className="font-medium">{getDisplayName()}</span>
                    <span className="text-xs text-sidebar-foreground/60 capitalize">
                      {previewRole ? `${profile.role.replace("_", " ")} (viewing as ${previewRole.replace("_", " ")})` : profile.role.replace("_", " ")}
                    </span>
                  </div>
                  <ChevronUp className="ml-auto h-4 w-4" />
                </SidebarMenuButton>
              </DropdownMenuTrigger>
              <DropdownMenuContent side="top" align="start" className="w-56">
                <DropdownMenuLabel>My Account</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link href="/portal/profile">
                    <User className="mr-2 h-4 w-4" />
                    Profile
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/portal/settings?tab=notifications">
                    <Bell className="mr-2 h-4 w-4" />
                    Notifications
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/portal/settings">
                    <Settings className="mr-2 h-4 w-4" />
                    Settings
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem className="text-destructive">
                  <LogOut className="mr-2 h-4 w-4" />
                  Sign Out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
