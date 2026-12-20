import type { SupabaseClient } from "@supabase/supabase-js";
import type { Project, ProjectWithColors, ProjectColor } from "./types";

// Project and project-color ids are UUIDs. Anything else cannot match a row,
// so treat it as not found instead of letting Postgres raise a cast error.
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export function isUuid(id: unknown): id is string {
  return typeof id === "string" && UUID_RE.test(id);
}

export async function getUserProjects(
  supabase: SupabaseClient
): Promise<Project[]> {
  const { data, error } = await supabase
    .from("projects")
    .select("*")
    .order("updated_at", { ascending: false });

  if (error) throw error;
  return data ?? [];
}

export async function getUserProjectsWithColors(
  supabase: SupabaseClient
): Promise<ProjectWithColors[]> {
  const { data, error } = await supabase
    .from("projects")
    .select(
      `
      *,
      project_colors (
        *,
        color:color_id (
          *,
          brand:brand_id (*)
        )
      )
    `
    )
    .order("updated_at", { ascending: false });

  if (error) throw error;
  return (data ?? []) as unknown as ProjectWithColors[];
}

export async function getProjectById(
  supabase: SupabaseClient,
  projectId: string
): Promise<ProjectWithColors | null> {
  if (!isUuid(projectId)) return null;
  const { data, error } = await supabase
    .from("projects")
    .select(
      `
      *,
      project_colors (
        *,
        color:color_id (
          *,
          brand:brand_id (*)
        )
      )
    `
    )
    .eq("id", projectId)
    .maybeSingle();

  // Missing (or not the user's, under RLS) is null, so the page can 404.
  // A database error throws, so it shows as an error rather than a 404.
  if (error) throw error;
  return (data as unknown as ProjectWithColors | null) ?? null;
}

export async function createProject(
  supabase: SupabaseClient,
  name: string,
  description?: string
): Promise<Project> {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const { data, error } = await supabase
    .from("projects")
    .insert({ user_id: user.id, name, description: description ?? null })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function updateProject(
  supabase: SupabaseClient,
  projectId: string,
  fields: { name?: string; description?: string | null }
): Promise<Project | null> {
  if (!isUuid(projectId)) return null;
  const { data, error } = await supabase
    .from("projects")
    .update(fields)
    .eq("id", projectId)
    .select()
    .maybeSingle();

  if (error) throw error;
  return data;
}

/** Returns false when no project was deleted (missing or not the user's). */
export async function deleteProject(
  supabase: SupabaseClient,
  projectId: string
): Promise<boolean> {
  if (!isUuid(projectId)) return false;
  const { data, error } = await supabase
    .from("projects")
    .delete()
    .eq("id", projectId)
    .select("id");

  if (error) throw error;
  return (data ?? []).length > 0;
}

/**
 * Bump a project's updated_at after its colors change. The projects trigger
 * only fires on an UPDATE of the projects row itself, so adding or removing a
 * color would otherwise leave the dashboard order stale. It runs after the
 * color change has committed, so a failure here is logged, not thrown: the
 * caller's change succeeded and a retry would duplicate or 404.
 */
async function touchProject(supabase: SupabaseClient, projectId: string): Promise<void> {
  const { error } = await supabase
    .from("projects")
    .update({ updated_at: new Date().toISOString() })
    .eq("id", projectId);
  if (error) console.error("project updated_at bump failed", projectId, error.message);
}

export async function addColorToProject(
  supabase: SupabaseClient,
  projectId: string,
  colorId: string,
  role: string = "walls"
): Promise<ProjectColor> {
  const { data, error } = await supabase
    .from("project_colors")
    .insert({ project_id: projectId, color_id: colorId, role })
    .select()
    .single();

  if (error) throw error;
  await touchProject(supabase, projectId);
  return data;
}

/** Returns false when the color is not in that project. */
export async function removeColorFromProject(
  supabase: SupabaseClient,
  projectId: string,
  projectColorId: string
): Promise<boolean> {
  if (!isUuid(projectId) || !isUuid(projectColorId)) return false;
  const { data, error } = await supabase
    .from("project_colors")
    .delete()
    .eq("id", projectColorId)
    .eq("project_id", projectId)
    .select("id");

  if (error) throw error;
  if ((data ?? []).length === 0) return false;
  await touchProject(supabase, projectId);
  return true;
}

export async function addColorsToProjectBatch(
  supabase: SupabaseClient,
  projectId: string,
  colors: { colorId: string; role: string }[]
): Promise<ProjectColor[]> {
  const rows = colors.map((c) => ({
    project_id: projectId,
    color_id: c.colorId,
    role: c.role,
  }));

  const { data, error } = await supabase
    .from("project_colors")
    .upsert(rows, { onConflict: "project_id,color_id", ignoreDuplicates: true })
    .select();

  if (error) throw error;
  if ((data ?? []).length > 0) await touchProject(supabase, projectId);
  return data ?? [];
}

export async function getProjectsForColor(
  supabase: SupabaseClient,
  colorId: string
): Promise<
  {
    projectId: string;
    projectName: string;
    projectColorId: string;
    role: string;
  }[]
> {
  const { data, error } = await supabase
    .from("project_colors")
    .select("id, role, project:project_id (id, name)")
    .eq("color_id", colorId);

  if (error) throw error;
  return (data ?? []).map((pc: Record<string, unknown>) => {
    const project = pc.project as { id: string; name: string };
    return {
      projectId: project.id,
      projectName: project.name,
      projectColorId: pc.id as string,
      role: pc.role as string,
    };
  });
}
