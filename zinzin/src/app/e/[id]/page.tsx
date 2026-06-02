import { Suspense } from "react";
import { EditorClient } from "@/components/editor/EditorClient";

type PageProps = { params: Promise<{ id: string }> };

export default async function EditPage({ params }: PageProps) {
  const { id } = await params;
  return (
    <Suspense fallback={<p className="p-6 text-center">Loading editor…</p>}>
      <EditorClient zineId={id} />
    </Suspense>
  );
}
