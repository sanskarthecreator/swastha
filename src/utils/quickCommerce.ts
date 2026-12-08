import { ScanResult } from "../types";

export const QUICK_COMMERCE_PLATFORMS = [
  {
    name: "Zepto",
    buildUrl: (query: string) =>
      `https://www.zeptonow.com/search?query=${encodeURIComponent(query)}`,
  },
  {
    name: "Blinkit",
    buildUrl: (query: string) =>
      `https://blinkit.com/s/?q=${encodeURIComponent(query)}`,
  },
  {
    name: "Instamart",
    buildUrl: (query: string) =>
      `https://www.swiggy.com/instamart/search?custom_back=true&query=${encodeURIComponent(query)}`,
  },
] as const;

export function getQuickCommerceTarget(productName: string, index: number) {
  const platform = QUICK_COMMERCE_PLATFORMS[index % QUICK_COMMERCE_PLATFORMS.length];
  return {
    platformName: platform.name,
    url: platform.buildUrl(productName),
  };
}

export function formatResultShareText(result: ScanResult): string {
  const status =
    result.rating === "green"
      ? "SAFE TO CONSUME"
      : result.rating === "yellow"
      ? "CAUTION"
      : "CRITICAL / AVOID";

  const warningsText =
    result.rating === "green"
      ? "No harmful elements detected for your conditions."
      : result.warnings.map((w) => `- ${w.name}: ${w.explanation}`).join("\n");

  const swapsText = result.alternatives
    .map((a) => `- ${a.name} (${a.reason})`)
    .join("\n");

  return [
    `Swastha Food Label Audit: ${result.productName}`,
    `Verdict: ${status}`,
    `Profile: ${result.conditions.join(", ")}`,
    `Summary: ${result.summary}`,
    "",
    result.rating === "green" ? "Safety Check:" : "Harmful Elements:",
    warningsText,
    "",
    "Healthier Indian Swaps:",
    swapsText,
  ].join("\n");
}

export async function shareScanResult(result: ScanResult): Promise<"shared" | "copied" | "failed"> {
  const text = formatResultShareText(result);
  try {
    if (navigator.share) {
      await navigator.share({
        title: `Swastha Audit: ${result.productName}`,
        text,
      });
      return "shared";
    }
    if (navigator.clipboard) {
      await navigator.clipboard.writeText(text);
      return "copied";
    }
    return "failed";
  } catch {
    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(text);
        return "copied";
      }
    } catch {
      // ignore
    }
    return "failed";
  }
}

export function downloadScanHistoryReport(results: ScanResult[]) {
  if (results.length === 0) return;
  const lines = [
    "# Swastha Chronic Care Scan Report",
    `Generated: ${new Date().toLocaleString()}`,
    `Total Products Audited: ${results.length}`,
    "",
    ...results.flatMap((r, idx) => [
      `## ${idx + 1}. ${r.productName} (${r.rating.toUpperCase()})`,
      `- Date: ${new Date(r.timestamp).toLocaleDateString()}`,
      `- Conditions: ${r.conditions.join(", ")}`,
      `- Summary: ${r.summary}`,
      ...(r.rating !== "green" && r.warnings.length > 0
        ? ["- Harmful Elements:", ...r.warnings.map((w) => `  - **${w.name}**: ${w.explanation}`)]
        : ["- Safety: Safe to consume"]),
      ...(r.alternatives.length > 0
        ? ["- Safe Swaps:", ...r.alternatives.map((a) => `  - ${a.name}: ${a.reason}`)]
        : []),
      "",
    ]),
  ];

  const blob = new Blob([lines.join("\n")], { type: "text/markdown;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `swastha-scan-report-${new Date().toISOString().slice(0, 10)}.md`;
  a.click();
  URL.revokeObjectURL(url);
}
