import * as React from "react";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

interface TabsContextType {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

const TabsContext = React.createContext<TabsContextType | undefined>(undefined);

export function Tabs({
  children,
  value,
  onValueChange,
  ...props
}: React.HTMLAttributes<HTMLDivElement> & {
  value: string;
  onValueChange: (value: string) => void;
}) {
  return (
    <TabsContext.Provider
      value={{
        activeTab: value,
        setActiveTab: onValueChange,
      }}
    >
      <div {...props}>{children}</div>
    </TabsContext.Provider>
  );
}

export function TabsList({
  children,
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      {...props}
      className={cn(
        "inline-flex rounded-xl bg-gradient-to-r from-gray-100 via-gray-50 to-gray-100 dark:from-gray-800 dark:via-gray-900 dark:to-gray-800 p-1.5 shadow-lg border border-gray-200/50 dark:border-gray-700/50 backdrop-blur-sm",
        className
      )}
    >
      {children}
    </div>
  );
}

export function TabsTrigger({
  children,
  className,
  value,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { value: string }) {
  const context = React.useContext(TabsContext);
  if (!context) throw new Error("TabsTrigger must be used within <Tabs>");

  const isActive = context.activeTab === value;
  const hasCustomGradient = className?.includes("bg-gradient-to-r");

  return (
    <button
      {...props}
      onClick={() => context.setActiveTab(value)}
      className={cn(
        "relative px-5 py-2.5 text-sm font-semibold rounded-lg transition-all duration-300 ease-in-out",
        "hover:scale-105 active:scale-95",
        isActive && !hasCustomGradient
          ? "text-white shadow-lg bg-gradient-to-r from-blue-500 via-purple-500 to-blue-600 dark:from-blue-600 dark:via-purple-600 dark:to-blue-700"
          : isActive && hasCustomGradient
          ? "text-white shadow-lg"
          : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200",
        className
      )}
    >
      {isActive && !hasCustomGradient && (
        <motion.div
          layoutId="activeTab"
          className="absolute inset-0 rounded-lg bg-gradient-to-r from-blue-500 via-purple-500 to-blue-600 dark:from-blue-600 dark:via-purple-600 dark:to-blue-700 shadow-md z-[-1]"
          transition={{ type: "spring", stiffness: 350, damping: 30 }}
        />
      )}
      <span className="relative z-10 flex items-center">{children}</span>
    </button>
  );
}

export function TabsContent({
  children,
  className,
  value,
}: React.HTMLAttributes<HTMLDivElement> & { value: string }) {
  const context = React.useContext(TabsContext);
  if (!context) throw new Error("TabsContent must be used within <Tabs>");

  return (
    <div className={cn(context.activeTab !== value && "hidden", "pt-4", className)}>
      {children}
    </div>
  );
}
