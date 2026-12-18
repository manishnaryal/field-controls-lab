import { catalog } from "@/lib/load-course";
import { CourseMap } from "@/components/CourseMap";
export default function Home() {
  return <CourseMap modules={catalog()} />;
}
