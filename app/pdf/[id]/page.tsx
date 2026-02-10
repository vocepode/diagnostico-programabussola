import { redirect } from "next/navigation";

export default async function PdfPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id: diagnosisId } = await params;
  redirect(`/pdf/north/${diagnosisId}`);
}

