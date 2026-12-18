import { MasterLab } from "@/components/MasterLab";
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ scenario?: string }>;
}) {
  const { scenario } = await searchParams;
  return <MasterLab key={scenario} scenario={scenario} />;
}
