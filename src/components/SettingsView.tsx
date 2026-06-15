import React from "react";
import { useApp } from "../AppContext";
import { 
  Moon, 
  Sun, 
  Bell, 
  Globe, 
  Eye, 
  Sliders, 
  RefreshCw,
  BellOff
} from "lucide-react";

export const SettingsView: React.FC = () => {
  const { preferences, updatePreferences, triggerPushSimulation } = useApp();

  const handleToggleDarkMode = () => {
    const nextVal = !preferences.darkMode;
    updatePreferences({ darkMode: nextVal });
    triggerPushSimulation(
      nextVal ? "🌙 Dark Mode Engaged" : "☀️ Light Mode Engaged",
      nextVal ? "Palette switched to midnight contrast." : "Palette returned to classic white canvas."
    );
  };

  const handleResetPreferences = () => {
    updatePreferences({
      darkMode: false,
      pushEnabled: true,
      emailAlerts: true,
      language: "en",
      privacyShowProfile: true
    });
    triggerPushSimulation("Preferences Reset", "System configuration restored to defaults.");
  };

  return (
    <div className="space-y-6" id="settings-workspace">
      
      {/* Brand Header */}
      <div>
        <h1 className="text-2xl font-black text-slate-950 dark:text-white tracking-tight flex items-center gap-1.5">
          <Sliders className="h-5.5 w-5.5 text-indigo-500" /> Platform Configurations
        </h1>
        <p className="text-xs text-slate-450 mt-1">
          Adjust visual modes, customize real-time notification permissions, set systematic languages, and configure profile visibility rules.
        </p>
      </div>

      <div className="max-w-2xl bg-white dark:bg-slate-905 border border-slate-205 dark:border-slate-800 rounded-3xl p-6 md:p-8 space-y-6 text-left" id="settings-panel-card">
        
        {/* 1. THEME TOGGLER */}
        <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-950 border border-slate-150/40 rounded-2xl" id="cfg-darkmode-box">
          <div className="space-y-0.5">
            <h4 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5">
              {preferences.darkMode ? <Moon className="h-4 w-4 text-indigo-400" /> : <Sun className="h-4 w-4 text-indigo-600" />}
              Appearance Palette Mode
            </h4>
            <span className="text-xs text-slate-450 block">Toggle between eye-safe Twilight Dark and Classic Solar White cards.</span>
          </div>

          <button
            onClick={handleToggleDarkMode}
            className={`w-14 h-8 rounded-full transition-colors relative cursor-pointer flex items-center p-1 ${preferences.darkMode ? "bg-indigo-600 justify-end" : "bg-slate-300 justify-start"}`}
            id="toggle-dark-mode-switch"
          >
            <span className="w-6 h-6 bg-white rounded-full shadow-md block transition-transform"></span>
          </button>
        </div>

        {/* 2. NOTIFICATIONS MANAGEMENT */}
        <div className="space-y-4">
          <h3 className="text-xs font-black uppercase text-slate-400 tracking-wider flex items-center gap-1.5 border-b border-slate-105 dark:border-slate-850 pb-2">
            <Bell className="h-4 w-4" /> Message & Alert Triggers
          </h3>
          
          <div className="space-y-3">
            <label className="flex items-start justify-between gap-4 p-3 bg-slate-50/50 dark:bg-slate-950 rounded-xl cursor-pointer">
              <div className="space-y-0.5">
                <span className="text-xs font-bold text-slate-800 dark:text-slate-200">System Push Banners</span>
                <p className="text-[11px] text-slate-400">Receive in-app alerts on direct graded assignments and announcements</p>
              </div>
              <input
                type="checkbox"
                checked={preferences.pushEnabled}
                onChange={(e) => updatePreferences({ pushEnabled: e.target.checked })}
                className="h-4 w-4 mt-1 text-indigo-600 rounded cursor-pointer"
              />
            </label>

            <label className="flex items-start justify-between gap-4 p-3 bg-slate-50/50 dark:bg-slate-950 rounded-xl cursor-pointer">
              <div className="space-y-0.5">
                <span className="text-xs font-bold text-slate-800 dark:text-slate-200">Weekly Summary Reports</span>
                <p className="text-[11px] text-slate-400">Receive weekly report emails detailing progress, grades average, and attendance</p>
              </div>
              <input
                type="checkbox"
                checked={preferences.emailAlerts}
                onChange={(e) => updatePreferences({ emailAlerts: e.target.checked })}
                className="h-4 w-4 mt-1 text-indigo-600 rounded cursor-pointer"
              />
            </label>
          </div>
        </div>

        {/* 3. LANUGUGE CONFIG */}
        <div className="space-y-3">
          <h3 className="text-xs font-black uppercase text-slate-450 tracking-wider flex items-center gap-1.5 border-b border-slate-105 dark:border-slate-850 pb-2">
            <Globe className="h-4 w-4" /> Global Language Systematic Select
          </h3>
          <div className="flex gap-4 items-center">
            <p className="text-xs text-slate-450 grow">Select language to automatically align curriculum schedules and grade reports translation.</p>
            <select
              value={preferences.language}
              onChange={(e) => updatePreferences({ language: e.target.value })}
              className="px-3.5 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-bold"
              id="language-selector"
            >
              <option value="en">English (United States)</option>
              <option value="es">Español (América Latina)</option>
              <option value="fr">Français (France)</option>
              <option value="de">Deutsch (Deutschland)</option>
            </select>
          </div>
        </div>

        {/* 4. PRIVACY STATS RULES */}
        <div className="space-y-4">
          <h3 className="text-xs font-black uppercase text-slate-450 tracking-wider flex items-center gap-1.5 border-b border-slate-105 dark:border-slate-855 pb-2">
            <Eye className="h-4 w-4" /> Educational Data Privacy
          </h3>
          
          <label className="flex items-start justify-between gap-4 p-3 bg-slate-50/50 dark:bg-slate-950 rounded-xl cursor-pointer">
            <div className="space-y-0.5">
              <span className="text-xs font-bold text-slate-808 dark:text-slate-200">Public Profile visibility</span>
              <p className="text-[11px] text-slate-400">Permit class colleagues to search my roll ID and GPA on directory lists</p>
            </div>
            <input
              type="checkbox"
              checked={preferences.privacyShowProfile}
              onChange={(e) => updatePreferences({ privacyShowProfile: e.target.checked })}
              className="h-4 w-4 mt-1 text-indigo-600 rounded cursor-pointer"
            />
          </label>
        </div>

        {/* RESET DEFAULTS FOOTER */}
        <div className="pt-4 border-t border-slate-150/50 dark:border-slate-850 flex items-center justify-between">
          <span className="text-[10px] text-slate-400 font-mono">EduHub Config Key: v2.0-SIM</span>
          <button
            onClick={handleResetPreferences}
            className="px-4 py-2 hover:bg-slate-100 dark:hover:bg-slate-800 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-2xl text-xs font-bold text-slate-500 flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <RefreshCw className="h-3.5 w-3.5" /> Reset Configs
          </button>
        </div>

      </div>

    </div>
  );
};
