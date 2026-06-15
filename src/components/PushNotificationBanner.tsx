import React from "react";
import { motion, AnimatePresence } from "motion/react";
import { Bell, X, Info } from "lucide-react";
import { useApp } from "../AppContext";

export const PushNotificationBanner: React.FC = () => {
  const { activePushNotification, preferences } = useApp();

  if (!preferences.pushEnabled) return null;

  return (
    <div className="fixed top-4 right-4 z-50 max-w-sm w-full pointer-events-none" id="push-notif-container">
      <AnimatePresence>
        {activePushNotification && (
          <motion.div
            initial={{ opacity: 0, y: -50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.9 }}
            className="pointer-events-auto bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-2xl p-4 flex items-start gap-3 text-slate-900 dark:text-slate-100"
            id={`notif-${Date.now()}`}
          >
            <div className="p-2 bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 rounded-lg">
              <Bell className="h-5 w-5" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-sm leading-tight text-slate-900 dark:text-white flex items-center gap-1.5">
                {activePushNotification.title}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                {activePushNotification.content}
              </p>
            </div>
            <div className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 self-center">
              <Info className="h-4 w-4 text-indigo-500" />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
