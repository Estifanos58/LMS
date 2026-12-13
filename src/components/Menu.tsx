import { getCurrentUser } from "@/lib/auth";
import MenuLink, { MenuIconKey } from "./MenuLink";

const getMenuSections = (
  role: string
): {
  title: string;
  items: { icon: MenuIconKey; label: string; href: string; visible: string[] }[];
}[] => [
  {
    title: "Workspace",
    items: [
      {
        icon: "home",
        label: "Overview",
        href: `/${role || "admin"}`,
        visible: ["admin", "teacher", "student", "parent"],
      },
      {
        icon: "teacher",
        label: "Teachers",
        href: "/list/teachers",
        visible: ["admin", "teacher"],
      },
      {
        icon: "student",
        label: "Students",
        href: "/list/students",
        visible: ["admin", "teacher"],
      },
      {
        icon: "parent",
        label: "Parents",
        href: "/list/parents",
        visible: ["admin", "teacher"],
      },
      {
        icon: "subject",
        label: "Subjects",
        href: "/list/subjects",
        visible: ["admin"],
      },
      {
        icon: "class",
        label: "Classes",
        href: "/list/classes",
        visible: ["admin", "teacher"],
      },
      {
        icon: "lesson",
        label: "Lessons",
        href: "/list/lessons",
        visible: ["admin", "teacher"],
      },
      {
        icon: "exam",
        label: "Exams",
        href: "/list/exams",
        visible: ["admin", "teacher", "student", "parent"],
      },
      {
        icon: "assignment",
        label: "Assignments",
        href: "/list/assignments",
        visible: ["admin", "teacher", "student", "parent"],
      },
      {
        icon: "result",
        label: "Results",
        href: "/list/results",
        visible: ["admin", "teacher", "student", "parent"],
      },
      {
        icon: "attendance",
        label: "Attendance",
        href: "/list/attendance",
        visible: ["admin", "teacher", "student", "parent"],
      },
      {
        icon: "calendar",
        label: "Events",
        href: "/list/events",
        visible: ["admin", "teacher", "student", "parent"],
      },
      {
        icon: "message",
        label: "Messages",
        href: "/list/messages",
        visible: ["admin", "teacher", "student", "parent"],
      },
      {
        icon: "announcement",
        label: "Announcements",
        href: "/list/announcements",
        visible: ["admin", "teacher", "student", "parent"],
      },
    ],
  },
  {
    title: "Account",
    items: [
      {
        icon: "profile",
        label: "Profile",
        href: "/profile",
        visible: ["admin", "teacher", "student", "parent"],
      },
      {
        icon: "setting",
        label: "Settings",
        href: "/settings",
        visible: ["admin", "teacher", "student", "parent"],
      },
      {
        icon: "logout",
        label: "Sign out",
        href: "/logout",
        visible: ["admin", "teacher", "student", "parent"],
      },
    ],
  },
];

const Menu = async () => {
  const user = await getCurrentUser();
  const role = (user?.publicMetadata.role as string) || "admin";
  const sections = getMenuSections(role);

  return (
    <nav aria-label="Sidebar navigation" className="mt-4 md:mt-6 flex flex-col gap-5 md:gap-6 text-sm flex-1">
      {sections.map((section) => (
        <div className="flex flex-col gap-1" key={section.title}>
          <span className="block md:hidden lg:block px-3 text-xs font-medium text-slate-400 dark:text-slate-500 mb-1">
            {section.title}
          </span>
          {section.items.map((item) => {
            if (item.visible.includes(role)) {
              return (
                <MenuLink
                  key={item.label}
                  href={item.href}
                  icon={item.icon}
                  label={item.label}
                />
              );
            }
            return null;
          })}
        </div>
      ))}
    </nav>
  );
};

export default Menu;