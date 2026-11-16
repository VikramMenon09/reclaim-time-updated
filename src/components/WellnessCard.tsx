import { TrendingUp, Heart, Brain } from 'lucide-react';

interface WellnessCardProps {
  score: number;
  streak?: number;
}

export function WellnessCard({ score, streak }: WellnessCardProps) {
  const getScoreMessage = (score: number) => {
    if (score >= 80) return 'Excellent balance';
    if (score >= 60) return 'Good balance';
    if (score >= 40) return 'Room for improvement';
    return 'Time to rebalance';
  };

  return (
    <div className="bg-primary rounded-xl p-6 text-primary-foreground shadow-sm">
      <div>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-lg font-semibold mb-1">Fora Score</h3>
            <p className="text-primary-foreground/90 text-sm">{getScoreMessage(score)}</p>
          </div>
          <Brain className="w-5 h-5 text-primary-foreground/90" />
        </div>

        <div className="flex items-center space-x-6">
          {/* Circular Progress */}
          <div className="relative w-20 h-20">
            <svg className="w-20 h-20 transform -rotate-90" xmlns="http://www.w3.org/2000/svg">
              <circle
                cx="40"
                cy="40"
                r="32"
                stroke="currentColor"
                strokeOpacity="0.25"
                strokeWidth="8"
                fill="transparent"
              />
              <circle
                cx="40"
                cy="40"
                r="32"
                stroke="currentColor"
                strokeWidth="8"
                fill="transparent"
                strokeDasharray={`${2 * Math.PI * 32}`}
                strokeDashoffset={`${2 * Math.PI * 32 * (1 - score / 100)}`}
                className="transition-[stroke-dashoffset] duration-200 ease-out"
                strokeLinecap="round"
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-xl font-semibold">{score}%</span>
            </div>
          </div>

          {/* Stats */}
          <div className="flex-1 space-y-3">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4" />
              <span className="text-sm">Share of tasks completed</span>
            </div>
            {streak !== undefined && (
              <div className="flex items-center gap-2">
                <Heart className="w-4 h-4" />
                <span className="text-sm">{streak} day streak</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
