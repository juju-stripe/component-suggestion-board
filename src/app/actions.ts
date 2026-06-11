"use server";

import { supabase } from "@/lib/supabase";
import { revalidatePath } from "next/cache";

export async function updateStatus(id: string, status: string) {
  await supabase.from("suggestions").update({ status }).eq("id", id);
  revalidatePath("/");
}

export async function deleteSuggestion(id: string) {
  await supabase.from("suggestions").delete().eq("id", id);
  revalidatePath("/");
}
