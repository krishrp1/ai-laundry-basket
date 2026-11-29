import { RotateCcw } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { GarmentSelector } from "@/components/estimator/garment-selector";
import { LoadStack } from "@/components/estimator/load-stack";
import { loadPresets, type ServiceKey, type GarmentKey } from "@/config/pricing";
import { cn } from "@/lib/utils";
import type { GarmentCounts } from "@/lib/pricing-engine";

export function LoadCard({
  isPerKg,
  loadMode,
  inputMode,
  setInputMode,
  presetKey,
  setPresetKey,
  selectedPresetSet,
  garmentTotal,
  resetLoad,
  serviceKey,
  garmentCounts,
  updateGarment,
}: {
  isPerKg: boolean;
  loadMode: boolean;
  inputMode: "load" | "garments";
  setInputMode: (mode: "load" | "garments") => void;
  presetKey: string | null;
  setPresetKey: (key: string | null) => void;
  selectedPresetSet: boolean;
  garmentTotal: number;
  resetLoad: () => void;
  serviceKey: ServiceKey;
  garmentCounts: GarmentCounts;
  updateGarment: (key: GarmentKey, value: number) => void;
}) {
  return (
      <Card>
        <CardContent className="flex flex-col gap-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="font-medium">{loadMode ? "How much laundry?" : "How many garments?"}</p>
              <p className="text-sm text-muted-foreground">
                {loadMode
                  ? "Pick the closest load size — we weigh at pickup, so you only pay for actual weight."
                  : "Use the + / - controls, no need to weigh anything."}
              </p>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={loadMode ? !selectedPresetSet : garmentTotal === 0}
              onClick={resetLoad}
              className="shrink-0 gap-1.5 text-muted-foreground"
            >
              <RotateCcw className="size-3.5" />
              Reset
            </Button>
          </div>

          {isPerKg && (
            <div className="flex w-fit gap-1 rounded-full border border-border bg-muted/40 p-1">
              {(
                [
                  ["load", "Load size"],
                  ["garments", "Count garments"],
                ] as const
              ).map(([mode, label]) => (
                <button
                  key={mode}
                  type="button"
                  aria-pressed={inputMode === mode}
                  onClick={() => setInputMode(mode)}
                  className={cn(
                    "min-h-11 rounded-full px-4 text-sm font-medium transition-colors",
                    inputMode === mode
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {label}
                </button>
              ))}
            </div>
          )}

          {loadMode ? (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {loadPresets.map((preset, i) => {
                const selected = presetKey === preset.key;
                return (
                  <button
                    key={preset.key}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setPresetKey(selected ? null : preset.key)}
                    className={cn(
                      "flex items-center gap-4 rounded-2xl border px-4 py-3.5 text-left transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                      selected
                        ? "border-foreground bg-card"
                        : "border-border bg-card hover:border-foreground/40"
                    )}
                  >
                    <LoadStack level={i} active={selected} />
                    <span>
                      <span className="block text-sm font-medium">{preset.label}</span>
                      <span className="block text-xs text-muted-foreground">{preset.sublabel}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          ) : (
            <GarmentSelector
              serviceKey={serviceKey}
              garmentCounts={garmentCounts}
              onChange={updateGarment}
            />
          )}
        </CardContent>
      </Card>
  );
}
