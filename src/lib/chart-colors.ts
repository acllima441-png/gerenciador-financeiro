"use client";

import { useTheme } from "next-themes";
import { useEffect, useState } from "react";

/** Validated categorical slots from the app's dataviz palette (see dataviz skill). */
export const CHART_COLORS = {
  light: {
    entradas: "#1baf7a", // categorical slot 2 (aqua/green)
    saidas: "#e34948", // categorical slot 6 (red)
    saldo: "#2a78d6", // categorical slot 1 (blue)
    grid: "#e1e0d9",
    axis: "#898781",
  },
  dark: {
    entradas: "#199e70",
    saidas: "#e66767",
    saldo: "#3987e5",
    grid: "#2c2c2a",
    axis: "#898781",
  },
};

export function useChartColors() {
  const { resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const mode = mounted && resolvedTheme === "dark" ? "dark" : "light";
  return CHART_COLORS[mode];
}
