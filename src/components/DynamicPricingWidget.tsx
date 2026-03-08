import { useState } from "react";
import { TrendingUp, TrendingDown, DollarSign, BarChart3, Loader2, Lightbulb, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface PricingData {
  suggested_price_low: number | null;
  suggested_price_high: number | null;
  avg_price: number | null;
  median_price?: number;
  min_price?: number;
  max_price?: number;
  demand_score: number;
  supply_count: number;
  recent_bookings?: number;
  sample_size?: number;
  market_data: boolean;
  tips: string[];
}

interface DynamicPricingWidgetProps {
  originCity: string;
  destinationCity: string;
  weightKg?: number;
  volumeCbm?: number;
  onPriceSelect?: (price: number) => void;
}

export function DynamicPricingWidget({ originCity, destinationCity, weightKg, volumeCbm, onPriceSelect }: DynamicPricingWidgetProps) {
  const [loading, setLoading] = useState(false);
  const [pricing, setPricing] = useState<PricingData | null>(null);

  const fetchPricing = async () => {
    if (!originCity || !destinationCity) {
      toast.error("Enter origin and destination cities first");
      return;
    }
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke("dynamic-pricing", {
        body: { origin_city: originCity, destination_city: destinationCity, weight_kg: weightKg, volume_cbm: volumeCbm },
      });
      if (error) throw error;
      setPricing(data);
    } catch (err: any) {
      toast.error("Failed to get pricing: " + (err.message || "Unknown error"));
    } finally {
      setLoading(false);
    }
  };

  const getDemandColor = (score: number) => {
    if (score >= 70) return "text-green-500";
    if (score >= 40) return "text-primary";
    return "text-muted-foreground";
  };

  const getDemandLabel = (score: number) => {
    if (score >= 80) return "Very High";
    if (score >= 60) return "High";
    if (score >= 40) return "Moderate";
    if (score >= 20) return "Low";
    return "Very Low";
  };

  if (!pricing) {
    return (
      <Button size="sm" variant="outline" onClick={fetchPricing} disabled={loading} className="text-xs border-border/30">
        {loading ? <Loader2 className="h-3 w-3 animate-spin mr-1" /> : <Zap className="h-3 w-3 mr-1 text-primary" />}
        Get Price Suggestion
      </Button>
    );
  }

  return (
    <div className="rounded-xl bg-secondary/30 border border-border/20 p-3 space-y-3 animate-fade-in">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <BarChart3 className="h-4 w-4 text-primary" />
          <span className="text-xs font-semibold font-display">Dynamic Pricing</span>
        </div>
        <Button size="sm" variant="ghost" className="text-[10px] h-5 px-2" onClick={fetchPricing} disabled={loading}>
          {loading ? <Loader2 className="h-3 w-3 animate-spin" /> : "Refresh"}
        </Button>
      </div>

      {pricing.market_data && pricing.suggested_price_low != null ? (
        <>
          {/* Suggested range */}
          <div className="flex items-center gap-3">
            <div className="flex-1">
              <p className="text-[10px] text-muted-foreground mb-1">Suggested Range</p>
              <div className="flex items-baseline gap-1">
                <span className="text-lg font-bold text-primary font-display">€{pricing.suggested_price_low}</span>
                <span className="text-muted-foreground text-xs">—</span>
                <span className="text-lg font-bold text-primary font-display">€{pricing.suggested_price_high}</span>
              </div>
            </div>
            <div className="text-right">
              <p className="text-[10px] text-muted-foreground">Market Avg</p>
              <p className="text-sm font-bold">€{pricing.avg_price}</p>
            </div>
          </div>

          {/* Market range bar */}
          {pricing.min_price != null && pricing.max_price != null && (
            <div>
              <div className="flex items-center justify-between text-[9px] text-muted-foreground mb-1">
                <span>€{pricing.min_price}</span>
                <span>€{pricing.max_price}</span>
              </div>
              <div className="relative h-2 bg-secondary rounded-full overflow-hidden">
                <div className="absolute h-full bg-gradient-to-r from-accent via-primary to-destructive/60 rounded-full" style={{ width: "100%" }} />
                {/* Suggested range indicator */}
                {pricing.max_price > pricing.min_price && (
                  <div
                    className="absolute h-full bg-primary/40 rounded-full border border-primary"
                    style={{
                      left: `${((pricing.suggested_price_low! - pricing.min_price) / (pricing.max_price - pricing.min_price)) * 100}%`,
                      width: `${(((pricing.suggested_price_high || pricing.suggested_price_low!) - pricing.suggested_price_low!) / (pricing.max_price - pricing.min_price)) * 100}%`,
                    }}
                  />
                )}
              </div>
            </div>
          )}

          {/* Demand & supply */}
          <div className="grid grid-cols-3 gap-2 text-[10px]">
            <div className="bg-background/50 rounded-lg p-1.5 text-center">
              <p className={`font-bold ${getDemandColor(pricing.demand_score)}`}>{getDemandLabel(pricing.demand_score)}</p>
              <p className="text-muted-foreground">Demand</p>
            </div>
            <div className="bg-background/50 rounded-lg p-1.5 text-center">
              <p className="font-bold text-foreground">{pricing.supply_count}</p>
              <p className="text-muted-foreground">Supply</p>
            </div>
            <div className="bg-background/50 rounded-lg p-1.5 text-center">
              <p className="font-bold text-foreground">{pricing.sample_size || 0}</p>
              <p className="text-muted-foreground">Data Points</p>
            </div>
          </div>

          {/* Quick select prices */}
          {onPriceSelect && (
            <div className="flex gap-1.5">
              {[pricing.suggested_price_low!, Math.round((pricing.suggested_price_low! + (pricing.suggested_price_high || pricing.suggested_price_low!)) / 2), pricing.suggested_price_high || pricing.suggested_price_low!].filter(Boolean).map((p, i) => (
                <Button key={i} size="sm" variant={i === 1 ? "default" : "outline"} className="flex-1 text-[10px] h-7"
                  onClick={() => onPriceSelect(p)}>
                  €{p} {i === 0 ? "(Low)" : i === 1 ? "(Mid)" : "(High)"}
                </Button>
              ))}
            </div>
          )}
        </>
      ) : (
        <p className="text-xs text-muted-foreground">{pricing.tips?.[0] || "No market data available for this route yet."}</p>
      )}

      {/* Tips */}
      {pricing.tips && pricing.tips.length > 0 && (
        <div className="space-y-1">
          {pricing.tips.slice(0, 2).map((tip, i) => (
            <div key={i} className="flex items-start gap-1.5 text-[10px] text-muted-foreground">
              <Lightbulb className="h-3 w-3 text-warning shrink-0 mt-0.5" />
              <span>{tip}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
