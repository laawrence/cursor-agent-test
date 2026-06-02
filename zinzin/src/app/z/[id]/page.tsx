import { notFound } from "next/navigation";
import { getZine, toPublicZine } from "@/lib/storage/zine-store";
import { ViewerClient } from "@/components/viewer/ViewerClient";

type PageProps = { params: Promise<{ id: string }> };

export default async function ViewPage({ params }: PageProps) {
  const { id } = await params;
  const zine = await getZine(id);
  if (!zine) notFound();
  return <ViewerClient zine={toPublicZine(zine)} />;
}
