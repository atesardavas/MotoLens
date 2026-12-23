export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  public: {
    Tables: {
      analyses: {
        Row: {
          ai_duration_ms: number | null;
          completed_at: string | null;
          cost_usd: number | null;
          created_at: string;
          error_code: string | null;
          id: string;
          input_tokens: number | null;
          model: string | null;
          motorcycle_id: string;
          output_tokens: number | null;
          owner_id: string;
          provider: string | null;
          result: Json | null;
          status: Database["public"]["Enums"]["analysis_status"];
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          ai_duration_ms?: number | null;
          completed_at?: string | null;
          cost_usd?: number | null;
          created_at?: string;
          error_code?: string | null;
          id?: string;
          input_tokens?: number | null;
          model?: string | null;
          motorcycle_id: string;
          output_tokens?: number | null;
          owner_id: string;
          provider?: string | null;
          result?: Json | null;
          status?: Database["public"]["Enums"]["analysis_status"];
          updated_at?: string;
        };
        Update: {
          ai_duration_ms?: number | null;
          completed_at?: string | null;
          cost_usd?: number | null;
          created_at?: string;
          error_code?: string | null;
          id?: string;
          input_tokens?: number | null;
          model?: string | null;
          motorcycle_id?: string;
          output_tokens?: number | null;
          owner_id?: string;
          provider?: string | null;
          result?: Json | null;
          status?: Database["public"]["Enums"]["analysis_status"];
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "analyses_motorcycle_owner_fkey";
            columns: ["motorcycle_id", "owner_id"];
            isOneToOne: false;
            referencedRelation: "motorcycles";
            referencedColumns: ["id", "owner_id"];
          },
          {
            foreignKeyName: "analyses_owner_id_fkey";
            columns: ["owner_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      analysis_images: {
        Row: {
          analysis_id: string;
          created_at: string;
          deleting_at: string | null;
          id: string;
          mime_type: string;
          owner_id: string;
          preview_path: string;
          size_bytes: number;
          sort_order: number;
          storage_path: string;
        };
        ComputedFields: never;
        Insert: {
          analysis_id: string;
          created_at?: string;
          deleting_at?: string | null;
          id?: string;
          mime_type: string;
          owner_id: string;
          preview_path: string;
          size_bytes: number;
          sort_order: number;
          storage_path: string;
        };
        Update: {
          analysis_id?: string;
          created_at?: string;
          deleting_at?: string | null;
          id?: string;
          mime_type?: string;
          owner_id?: string;
          preview_path?: string;
          size_bytes?: number;
          sort_order?: number;
          storage_path?: string;
        };
        Relationships: [
          {
            foreignKeyName: "analysis_images_analysis_owner_fkey";
            columns: ["analysis_id", "owner_id"];
            isOneToOne: false;
            referencedRelation: "analyses";
            referencedColumns: ["id", "owner_id"];
          },
        ];
      };
      motorcycles: {
        Row: {
          asking_price: number | null;
          created_at: string;
          currency: string;
          engine_type: Database["public"]["Enums"]["engine_type"];
          id: string;
          listing_url: string | null;
          make: string;
          mileage_km: number | null;
          model: string;
          model_year: number;
          notes: string | null;
          owner_id: string;
          updated_at: string;
          vehicle_type: Database["public"]["Enums"]["vehicle_type"];
        };
        ComputedFields: never;
        Insert: {
          asking_price?: number | null;
          created_at?: string;
          currency?: string;
          engine_type?: Database["public"]["Enums"]["engine_type"];
          id?: string;
          listing_url?: string | null;
          make: string;
          mileage_km?: number | null;
          model: string;
          model_year: number;
          notes?: string | null;
          owner_id?: string;
          updated_at?: string;
          vehicle_type: Database["public"]["Enums"]["vehicle_type"];
        };
        Update: {
          asking_price?: number | null;
          created_at?: string;
          currency?: string;
          engine_type?: Database["public"]["Enums"]["engine_type"];
          id?: string;
          listing_url?: string | null;
          make?: string;
          mileage_km?: number | null;
          model?: string;
          model_year?: number;
          notes?: string | null;
          owner_id?: string;
          updated_at?: string;
          vehicle_type?: Database["public"]["Enums"]["vehicle_type"];
        };
        Relationships: [
          {
            foreignKeyName: "motorcycles_owner_id_fkey";
            columns: ["owner_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      profiles: {
        Row: {
          created_at: string;
          display_name: string | null;
          id: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          display_name?: string | null;
          id: string;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          display_name?: string | null;
          id?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      consume_rate_limit: {
        Args: {
          p_action: string;
          p_limit: number;
          p_subject: string;
          p_window_seconds: number;
        };
        Returns: boolean;
      };
      start_analysis: {
        Args: {
          p_analysis_id: string;
          p_app_daily_limit: number;
          p_owner_id: string;
          p_stale_seconds: number;
          p_subject: string;
          p_user_daily_limit: number;
        };
        Returns: {
          attempt: string;
          outcome: string;
        }[];
      };
    };
    Enums: {
      analysis_status:
        "draft" | "pending" | "processing" | "completed" | "failed";
      engine_type: "petrol" | "electric" | "other" | "unknown";
      vehicle_type: "motorcycle" | "scooter";
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">;

type DefaultSchema = DatabaseWithoutInternals[Extract<
  keyof Database,
  "public"
>];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    keyof DefaultSchema["Enums"] | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  public: {
    Enums: {
      analysis_status: [
        "draft",
        "pending",
        "processing",
        "completed",
        "failed",
      ],
      engine_type: ["petrol", "electric", "other", "unknown"],
      vehicle_type: ["motorcycle", "scooter"],
    },
  },
} as const;
