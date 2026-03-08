import { Shield, TrendingUp, Clock, Star, AlertTriangle } from "lucide-react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

interface CarrierScore {
  overall_score: number;
  on_time_rate: number;
  cancellation_rate: number;
  avg_review_rating: number;
  total_deliveries: number;
  response_time_hours: number;
}

interface CarrierScoreBadgeProps {
  score: CarrierScore | null;
  compact?: boolean;
}

function getScoreColor(score: number): string {
  if (score >= 80) return "text-green-500";
  if (score >= 60) return "text-primary";
  if (score >= 40) return "text-warning";
  return "text-destructive";
}

function getScoreBg(score: number): string {
  if (score >= 80) return "bg-green-500/10";
  if (score >= 60) return "bg-primary/10";
  if (score >= 40) return "bg-warning/10";
  return "bg-destructive/10";
}

function getScoreLabel(score: number): string {
  if (score >= 90) return "Excellent";
  if (score >= 75) return "Very Good";
  if (score >= 60) return "Good";
  if (score >= 40) return "Average";
  return "Needs Improvement";
}

export function CarrierScoreBadge({ score, compact = false }: CarrierScoreBadgeProps) {
  if (!score) return null;

  if (compact) {
    return (
      <Tooltip>
        <TooltipTrigger asChild>
          <span className={`inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full font-bold ${getScoreBg(score.overall_score)} ${getScoreColor(score.overall_score)}`}>
            <Shield className="h-3 w-3" />
            {score.overall_score}
          </span>
        </TooltipTrigger>
        <TooltipContent side="top" className="max-w-[200px]">
          <div className="text-xs space-y-1">
            <p className="font-semibold">{getScoreLabel(score.overall_score)} Carrier</p>
            <p>On-time: {score.on_time_rate}%</p>
            <p>Rating: {score.avg_review_rating > 0 ? `${score.avg_review_rating}/5` : "No reviews"}</p>
            <p>Deliveries: {score.total_deliveries}</p>
          </div>
        </TooltipContent>
      </Tooltip>
    );
  }

  return (
    <div className={`rounded-xl p-3 ${getScoreBg(score.overall_score)} border border-border/20`}>
      <div className="flex items-center gap-2 mb-2">
        <div className={`h-10 w-10 rounded-xl flex items-center justify-center ${getScoreBg(score.overall_score)}`}>
          <span className={`text-lg font-bold font-display ${getScoreColor(score.overall_score)}`}>{score.overall_score}</span>
        </div>
        <div>
          <p className={`text-sm font-bold ${getScoreColor(score.overall_score)}`}>{getScoreLabel(score.overall_score)}</p>
          <p className="text-[10px] text-muted-foreground">Reliability Score</p>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-2 text-[10px]">
        <div className="flex items-center gap-1.5">
          <TrendingUp className="h-3 w-3 text-green-500" />
          <span>On-time: <strong>{score.on_time_rate}%</strong></span>
        </div>
        <div className="flex items-center gap-1.5">
          <AlertTriangle className="h-3 w-3 text-warning" />
          <span>Cancel: <strong>{score.cancellation_rate}%</strong></span>
        </div>
        <div className="flex items-center gap-1.5">
          <Star className="h-3 w-3 text-yellow-400" />
          <span>Rating: <strong>{score.avg_review_rating > 0 ? `${score.avg_review_rating}/5` : "—"}</strong></span>
        </div>
        <div className="flex items-center gap-1.5">
          <Clock className="h-3 w-3 text-primary" />
          <span>Response: <strong>{score.response_time_hours < 1 ? "<1h" : `${Math.round(score.response_time_hours)}h`}</strong></span>
        </div>
      </div>
    </div>
  );
}
