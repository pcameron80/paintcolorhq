"use client";

import { useState, useEffect, useRef } from "react";
import { useAuthUser } from "@/lib/use-auth-user";
import { useKeepInViewport } from "@/lib/use-keep-in-viewport";

interface Project {
  id: string;
  name: string;
}

interface PaletteColor {
  colorId: string;
  role: string;
}

export function AddPaletteToProject({
  colors,
  resolveColors,
  count,
  label = "Add to Project",
  note,
  currentPath,
}: {
  colors?: PaletteColor[];
  /** Builds the color list at save time, for callers whose colors need a lookup first. */
  resolveColors?: () => Promise<PaletteColor[]>;
  /** Shown as the number of colors when they are resolved at save time. */
  count?: number;
  label?: string;
  note?: string;
  currentPath: string;
}) {
  const [open, setOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  useKeepInViewport(panelRef, open);
  const { user, ready } = useAuthUser();
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(false);
  const [addedTo, setAddedTo] = useState<Set<string>>(new Set());
  const [newProjectName, setNewProjectName] = useState("");
  const [creating, setCreating] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  async function loadProjects() {
    setLoading(true);
    const r = await fetch("/api/projects");
    const data = await r.json();
    setProjects(data.projects ?? []);
    setLoading(false);
  }

  function handleClick() {
    // Wait for the auth check so a signed-in visitor is not bounced to login.
    if (!ready) return;
    if (!user) {
      window.location.href = `/auth/login?next=${encodeURIComponent(currentPath)}`;
      return;
    }
    if (!open) {
      loadProjects();
    }
    setOpen(!open);
  }

  async function handleAddToProject(project: Project) {
    const list = resolveColors ? await resolveColors() : (colors ?? []);
    if (list.length === 0) return;
    const res = await fetch(`/api/projects/${project.id}/colors/batch`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ colors: list }),
    });
    if (res.ok) {
      setAddedTo((prev) => new Set(prev).add(project.id));
      setTimeout(() => {
        setAddedTo((prev) => {
          const next = new Set(prev);
          next.delete(project.id);
          return next;
        });
      }, 2000);
    }
  }

  async function handleCreateProject() {
    if (!newProjectName.trim()) return;
    setCreating(true);
    const res = await fetch("/api/projects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: newProjectName.trim() }),
    });
    const data = await res.json();
    if (data.project) {
      setProjects([data.project, ...projects]);
      setNewProjectName("");
    }
    setCreating(false);
  }

  return (
    <div className="relative" ref={menuRef}>
      <button
        onClick={handleClick}
        className="flex items-center gap-2 rounded-lg bg-brand-blue px-3 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-brand-blue-dark"
      >
        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 10.5v6m3-3H9m4.06-7.19-2.12-2.12a1.5 1.5 0 0 0-1.061-.44H4.5A2.25 2.25 0 0 0 2.25 6v12a2.25 2.25 0 0 0 2.25 2.25h15A2.25 2.25 0 0 0 21.75 18V9a2.25 2.25 0 0 0-2.25-2.25h-5.379a1.5 1.5 0 0 1-1.06-.44Z" />
        </svg>
        {label}
      </button>

      {open && (
        <div ref={panelRef} className="absolute right-0 z-50 mt-2 w-72 max-w-[calc(100vw-2rem)] rounded-xl border border-gray-200 bg-white p-4 shadow-xl">
          <p className="text-sm font-semibold text-gray-900">
            Add all {count ?? colors?.length ?? 0} colors to project
          </p>
          {note && <p className="mt-1 text-xs text-gray-500">{note}</p>}

          {loading ? (
            <p className="mt-3 text-sm text-gray-500">Loading...</p>
          ) : (
            <>
              <div className="mt-3 max-h-48 space-y-1 overflow-y-auto">
                {projects.map((project) => {
                  const wasAdded = addedTo.has(project.id);
                  return (
                    <div
                      key={project.id}
                      className="flex items-center justify-between rounded-lg px-2 py-2 hover:bg-gray-50"
                    >
                      <span className="text-sm text-gray-700">
                        {project.name}
                      </span>
                      {wasAdded ? (
                        <span className="text-xs font-medium text-green-600">
                          Added!
                        </span>
                      ) : (
                        <button
                          onClick={() => handleAddToProject(project)}
                          className="rounded-md bg-gray-900 px-2.5 py-1 text-xs font-medium text-white hover:bg-gray-800"
                        >
                          Add
                        </button>
                      )}
                    </div>
                  );
                })}
                {projects.length === 0 && (
                  <p className="py-2 text-sm text-gray-400">
                    No projects yet. Create one below.
                  </p>
                )}
              </div>

              <hr className="my-3 border-gray-100" />

              <div className="flex gap-2">
                <input
                  type="text"
                  value={newProjectName}
                  onChange={(e) => setNewProjectName(e.target.value)}
                  placeholder="New project name..."
                  className="flex-1 rounded-lg border border-gray-300 px-3 py-1.5 text-sm text-gray-900 focus:border-brand-blue focus:outline-none"
                  onKeyDown={(e) => e.key === "Enter" && handleCreateProject()}
                />
                <button
                  onClick={handleCreateProject}
                  disabled={creating || !newProjectName.trim()}
                  className="rounded-lg bg-gray-900 px-3 py-1.5 text-sm font-medium text-white hover:bg-gray-800 disabled:opacity-50"
                >
                  Add
                </button>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
