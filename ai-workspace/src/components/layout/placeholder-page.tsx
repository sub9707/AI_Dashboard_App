import type { LucideIcon } from "lucide-react";
import { Badge, EmptyState, PageHeader } from "@/components/ui";

/**
 * 아직 기능이 없는 화면의 임시 틀.
 * 커리큘럼 주제를 구현하면 이 컴포넌트를 실제 화면으로 교체한다.
 */
export function PlaceholderPage({
  title,
  description,
  icon,
  topics,
  features,
}: {
  title: string;
  description: string;
  icon: LucideIcon;
  topics: string;
  features: string[];
}) {
  return (
    <>
      <PageHeader title={title} description={description} />
      <EmptyState
        icon={icon}
        title="준비 중인 화면입니다"
        description={
          <div className="flex flex-col items-center gap-3">
            <span>
              커리큘럼 <Badge tone="accent">{topics}</Badge> 주제를 진행하면서 채워집니다.
            </span>
            <ul className="flex flex-wrap justify-center gap-1.5">
              {features.map((f) => (
                <li key={f}>
                  <Badge>{f}</Badge>
                </li>
              ))}
            </ul>
          </div>
        }
      />
    </>
  );
}
