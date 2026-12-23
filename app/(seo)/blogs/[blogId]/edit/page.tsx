"use client";

import { useParams } from "next/navigation";
import { BlogEditor } from "../../blog-editor";

export default function EditBlogPage() {
  const params = useParams<{ blogId: string }>();
  return <BlogEditor blogId={params.blogId} />;
}
