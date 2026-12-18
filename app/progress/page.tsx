import { catalog } from "@/lib/load-course";
import { ProgressView } from "@/components/ProgressView";
export default function Page() {
  return <ProgressView modules={catalog()} />;
}
