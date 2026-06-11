import { createClient } from "@supabase/supabase-js";

export type Suggestion = {
  id: string;
  type: "component_request" | "token_style_request" | "other";
  component_name: string | null;
  component_node_id: string | null;
  figma_file_key: string | null;
  preview_image_url: string | null;
  title: string;
  description: string;
  submitter_name: string | null;
  status: "pending" | "in_progress" | "accepted" | "declined";
  created_at: string;
};

export const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);
