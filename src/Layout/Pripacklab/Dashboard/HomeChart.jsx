// HomeChart.jsx
import { useContext, useEffect, useState } from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { base_url } from "../../../config/config.jsx";
import { ThemeContext } from "../../Provider/ThemeProvider";

const HomeChart = ({ selectedMonth }) => {
  const { theme } = useContext(ThemeContext) || {};
  const isDark = theme === "dark";
  const [data, setData] = useState([]);
  const [totalViews, setTotalViews] = useState(0);

  useEffect(() => {
    const fetchVisitors = async () => {
      try {
        const year = new Date().getFullYear();
        const monthIndex = new Date(`${selectedMonth} 1, ${year}`).getMonth() + 1;
        const monthString = `${year}-${String(monthIndex).padStart(2, "0")}`;
        const res = await fetch(`${base_url}/vcount?month=${monthString}`);
        const json = await res.json();
        if (json.success && Array.isArray(json.data)) {
          setData(json.data);
          setTotalViews(json.data.reduce((sum, item) => sum + (item.views || 0), 0));
        }
      } catch (err) {
        console.error("Error fetching visitor data:", err);
      }
    };
    fetchVisitors();
  }, [selectedMonth]);

  return (
    <div className="w-full flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <p className="text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wide">{selectedMonth} Views</p>
        <p className="text-xs text-gray-500 dark:text-slate-400">Total: <span className="font-bold text-indigo-600 dark:text-indigo-400">{totalViews}</span></p>
      </div>
      {data.length === 0 ? (
        <div className="h-[200px] flex items-center justify-center text-sm text-gray-400 dark:text-slate-400">
          No visitor data for {selectedMonth}.
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={data} margin={{ top: 0, right: 4, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke={isDark ? "#334155" : "#f0f0f0"} />
            <XAxis dataKey="day" tick={{ fontSize: 10, fill: isDark ? "#94a3b8" : "#64748b" }} />
            <YAxis tick={{ fontSize: 10, fill: isDark ? "#94a3b8" : "#64748b" }} />
            <Tooltip cursor={false} />
            <Bar dataKey="views" fill={isDark ? "#818cf8" : "#4f46e5"} radius={[3, 3, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  );
};

export default HomeChart;