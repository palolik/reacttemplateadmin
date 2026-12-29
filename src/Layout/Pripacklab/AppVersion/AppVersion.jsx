/* eslint-disable react/prop-types */
import { useEffect, useState } from "react";
import Swal from "sweetalert2";
import "../../../styles/pripack.css";
import { base_url } from "../../../config/config";

// Update prompt for the two mobile apps. Each app is loaded and saved on its
// own (GET/PUT /app-version/:app). The staff session adds the auth header.
const APPS = [
  { key: "customer", label: "PripackLab app", hint: "Customer app · com.pripacklab.pripack_app" },
  { key: "seller", label: "PripackLab Seller app", hint: "Seller / supplier app · app.pripacklab.partner" },
];

const emptyPlatform = () => ({ latestVersion: "", latestBuild: 0, minBuild: 0, storeUrl: "" });
const emptyConfig = () => ({ enabled: false, android: emptyPlatform(), ios: emptyPlatform(), title: "", message: "" });

const toInt = (value) => (value === "" ? 0 : Math.max(0, Math.trunc(Number(value)) || 0));

const PlatformFields = ({ label, value, onChange, storePlaceholder }) => (
  <div className="border border-gray-200 dark:border-slate-700 rounded-lg p-4 flex-1 min-w-[280px]">
    <h4 className="font-semibold mb-3 text-gray-800 dark:text-slate-100">{label}</h4>
    <div className="flex flex-col gap-3">
      <label className="text-sm text-gray-600 dark:text-slate-300">
        Latest version (shown to users)
        <input
          className="priinput mt-1"
          value={value.latestVersion}
          onChange={(e) => onChange({ ...value, latestVersion: e.target.value })}
          placeholder="1.0.4"
        />
      </label>
      <label className="text-sm text-gray-600 dark:text-slate-300">
        Latest build number
        <input
          type="number"
          min="0"
          className="priinput mt-1"
          value={value.latestBuild}
          onChange={(e) => onChange({ ...value, latestBuild: toInt(e.target.value) })}
        />
      </label>
      <label className="text-sm text-gray-600 dark:text-slate-300">
        Minimum build (below this: forced update, cannot be dismissed)
        <input
          type="number"
          min="0"
          className="priinput mt-1"
          value={value.minBuild}
          onChange={(e) => onChange({ ...value, minBuild: toInt(e.target.value) })}
        />
      </label>
      <label className="text-sm text-gray-600 dark:text-slate-300">
        Store URL
        <input
          className="priinput mt-1"
          value={value.storeUrl}
          onChange={(e) => onChange({ ...value, storeUrl: e.target.value })}
          placeholder={storePlaceholder}
        />
      </label>
    </div>
  </div>
);

const AppVersionCard = ({ app }) => {
  const [config, setConfig] = useState(emptyConfig);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch(`${base_url}/app-version/${app.key}`)
      .then((res) => res.json())
      .then((res) => {
        if (res?.data) setConfig({ ...emptyConfig(), ...res.data });
      })
      .catch((error) => console.error(`Error fetching ${app.key} app version settings:`, error))
      .finally(() => setLoading(false));
  }, [app.key]);

  const handleSave = async () => {
    setSaving(true);
    try {
      const { enabled, android, ios, title, message } = config;
      const res = await fetch(`${base_url}/app-version/${app.key}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ enabled, android, ios, title, message }),
      });
      const data = await res.json();
      if (data.success) {
        Swal.fire("Saved!", `${app.label} version settings updated.`, "success");
        setConfig({ ...emptyConfig(), ...data.data });
      } else {
        Swal.fire("Error!", data.message || "Could not save settings.", "error");
      }
    } catch (error) {
      console.error(`Error saving ${app.key} app version settings:`, error);
      Swal.fire("Error!", "Something went wrong.", "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="flex flex-col gap-4 border border-gray-200 dark:border-slate-700 rounded-xl p-5">
      <div>
        <h3 className="text-base font-semibold text-gray-800 dark:text-slate-100">{app.label}</h3>
        <p className="text-xs text-gray-400 dark:text-slate-400">{app.hint}</p>
      </div>

      {loading ? (
        <div className="py-6 text-center text-gray-400 dark:text-slate-400">Loading...</div>
      ) : (
        <>
          <label className="flex items-center gap-2 text-sm text-gray-700 dark:text-slate-200">
            <input
              type="checkbox"
              className="checkbox checkbox-sm"
              checked={config.enabled}
              onChange={(e) => setConfig({ ...config, enabled: e.target.checked })}
            />
            Show update popup in this app
          </label>

          <div className="flex flex-wrap gap-4">
            <PlatformFields
              label="Android"
              value={config.android}
              onChange={(android) => setConfig({ ...config, android })}
              storePlaceholder="https://play.google.com/store/apps/details?id=..."
            />
            <PlatformFields
              label="iOS"
              value={config.ios}
              onChange={(ios) => setConfig({ ...config, ios })}
              storePlaceholder="https://apps.apple.com/app/id..."
            />
          </div>

          <div className="flex flex-col gap-3 max-w-xl">
            <label className="text-sm text-gray-600 dark:text-slate-300">
              Popup title (optional, defaults to &quot;Update required&quot; / &quot;Update available&quot;)
              <input
                className="priinput mt-1"
                value={config.title}
                onChange={(e) => setConfig({ ...config, title: e.target.value })}
              />
            </label>
            <label className="text-sm text-gray-600 dark:text-slate-300">
              Popup message (optional)
              <textarea
                className="pritextarea mt-1"
                rows={3}
                value={config.message}
                onChange={(e) => setConfig({ ...config, message: e.target.value })}
              />
            </label>
          </div>

          <button className="pributton w-fit" onClick={handleSave} disabled={saving}>
            {saving ? "Saving..." : "Save"}
          </button>
        </>
      )}
    </section>
  );
};

const AppVersion = () => (
  <div className="w-full">
    <div className="hdr">App Version Control</div>
    <div className="px-6 py-4 flex flex-col gap-6 max-w-5xl">
      <p className="text-sm text-gray-500 dark:text-slate-400">
        The apps compare their build number (the number after &quot;+&quot; in pubspec.yaml) with these values.
        Below the minimum build users must update; below the latest build they can tap &quot;Later&quot;
        and are asked again after a day.
      </p>
      {APPS.map((app) => (
        <AppVersionCard key={app.key} app={app} />
      ))}
    </div>
  </div>
);

export default AppVersion;
