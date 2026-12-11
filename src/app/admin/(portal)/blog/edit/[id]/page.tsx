import { notFound } from "next/navigation";
import { Suspense } from "react";
import { requireAdmin } from "@/lib/blog/auth";
import { db } from "@/lib/blog/data";
import Editor from "../../../../Editor";
import { PageHeader } from "../../../ui";

export default function EditPost({ params }: PageProps<"/admin/blog/edit/[id]">) {
  return (
    <>
      <PageHeader title="Edit post" sub="Blog" />
      <Suspense fallback={null}>
        <Load params={params} />
      </Suspense>
    </>
  );
}

async function Load({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const post = await db()?.get(Number((await params).id));
  if (!post) notFound();
  return <Editor post={post} />;
}
