import data from "@/data/site.json";
import { notFound } from "next/navigation";
import { work } from "@/data/work";
import { ProjectDetail } from "@/components/project-detail";

export function generateStaticParams() {
  return work.map(({ slug }) => ({ slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const item = work.find(entry => entry.slug === slug);
  return item ? { title: item.title + " · " + data.meta.title } : {};
}

export default async function Project({ params }: Props) {
  const { slug } = await params;
  const index = work.findIndex(entry => entry.slug === slug);
  if (index < 0) notFound();
  return <ProjectDetail key={slug} index={index} />;
}
