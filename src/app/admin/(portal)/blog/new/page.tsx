import { Suspense } from "react";
import { requireAdmin } from "@/lib/blog/auth";
import Editor from "../../../Editor";
import { PageHeader } from "../../ui";

export default function NewPost() {
  return (
    <>
      <PageHeader title="New post" sub="Blog" />
      <Suspense fallback={null}>
        <Guarded />
      </Suspense>
    </>
  );
}

async function Guarded() {
  await requireAdmin();
  return <Editor />;
}
