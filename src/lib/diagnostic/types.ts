export type DiagnosticTemplate = {
  diagnostic: {
    meta: {
      name: string;
      method: string;
      version: string;
      description?: string;
      outputs?: string[];
    };
    scoring: {
      mode?: "north_0_100" | "explicit_points";
      maxScore?: number;
      scale?: {
        positive: Record<string, number>;
        negative: Record<string, number>;
      };
      levels: Array<{
        min: number;
        max: number;
        label: string;
        description?: string;
      }>;
    };
    cardinal: {
      name: string;
      weight: number;
      goal?: string;
      laterals: Array<{
        id: string;
        name: string;
        weight: number;
        tools?: string[];
        questions: Array<{
          id: string;
          text: string;
          type: "single_choice" | "open";
          weight?: number;
          options?:
            | string[]
            | Array<{
                label: string;
                score: number;
              }>;
          scoring?: "negative";
          redFlag?: boolean;
          redFlagIf?: string[];
        }>;
      }>;
    };
  };
};

export type AnswerValue =
  | { type: "single_choice"; value: string }
  | { type: "open"; value: string };

