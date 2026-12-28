import { Suspense } from "react";
import { ProjectsPage, SelectedProjects } from "@/components/projects-page";

export default function Projects() {
  return <Suspense fallback={<ProjectsPage />}><SelectedProjects /></Suspense>;
}
