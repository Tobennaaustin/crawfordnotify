import { FormEvent, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import { Send } from "lucide-react";
import {
  AnnouncementCategory,
  AnnouncementPriority,
  AudienceType,
  Audience,
} from "@crawfordnotify/shared";
import { cn } from "../../lib/cn";
import { CATEGORY_META, PRIORITY_META } from "../../lib/meta";
import { errorMessage } from "../../lib/api";
import { queryClient } from "../../lib/queryClient";
import { Card } from "../../components/ui/Card";
import { Input } from "../../components/ui/Input";
import { Textarea } from "../../components/ui/Textarea";
import { Select } from "../../components/ui/Select";
import { Button } from "../../components/ui/Button";
import { useDepartments } from "../../hooks/useDepartments";
import { announcementsApi } from "./announcements.api";

const CATEGORIES = Object.values(AnnouncementCategory);
const PRIORITIES = Object.values(AnnouncementPriority);

export const ComposePage = () => {
  const navigate = useNavigate();
  const departments = useDepartments();

  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [category, setCategory] = useState<AnnouncementCategory>(
    AnnouncementCategory.ACADEMIC,
  );
  const [priority, setPriority] = useState<AnnouncementPriority>(
    AnnouncementPriority.MEDIUM,
  );
  const [audienceType, setAudienceType] = useState<AudienceType>(
    AudienceType.ALL_STUDENTS,
  );
  const [deptIds, setDeptIds] = useState<string[]>([]);
  const [publishAt, setPublishAt] = useState("");
  const [error, setError] = useState<string | null>(null);

  const mutation = useMutation({
    mutationFn: announcementsApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["feed"] });
      navigate("/");
    },
    onError: (err) => setError(errorMessage(err)),
  });

  const buildAudience = (): Audience => {
    switch (audienceType) {
      case AudienceType.DEPARTMENTS:
        return { type: AudienceType.DEPARTMENTS, departmentIds: deptIds };
      case AudienceType.ALL:
        return { type: AudienceType.ALL };
      default:
        return { type: AudienceType.ALL_STUDENTS };
    }
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (audienceType === AudienceType.DEPARTMENTS && !deptIds.length) {
      setError("Pick at least one department.");
      return;
    }
    mutation.mutate({
      title,
      body,
      category,
      priority,
      audience: buildAudience(),
      publishAt: publishAt ? new Date(publishAt).toISOString() : undefined,
    });
  };

  const toggleDept = (id: string) =>
    setDeptIds((list) =>
      list.includes(id) ? list.filter((v) => v !== id) : [...list, id],
    );

  return (
    <form
      onSubmit={submit}
      className="space-y-4">
      <div>
        <h2 className="font-display text-2xl font-semibold">
          New announcement
        </h2>
        <p className="text-sm text-muted">
          It will reach your audience instantly and be saved to their feed.
        </p>
      </div>

      <Card className="space-y-4 p-5">
        <Input
          id="title"
          label="Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g. Mid-semester test schedule"
          required
        />
        <Textarea
          id="body"
          label="Message"
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="Write the full details here…"
          required
        />

        <div className="grid grid-cols-2 gap-3">
          <Select
            id="category"
            label="Category"
            value={category}
            onChange={(e) =>
              setCategory(e.target.value as AnnouncementCategory)
            }>
            {CATEGORIES.map((c) => (
              <option
                key={c}
                value={c}>
                {CATEGORY_META[c].label}
              </option>
            ))}
          </Select>
          <Select
            id="priority"
            label="Priority"
            value={priority}
            onChange={(e) =>
              setPriority(e.target.value as AnnouncementPriority)
            }>
            {PRIORITIES.map((p) => (
              <option
                key={p}
                value={p}>
                {PRIORITY_META[p].label}
              </option>
            ))}
          </Select>
        </div>
      </Card>

      <Card className="space-y-4 p-5">
        <Select
          id="audience"
          label="Audience"
          value={audienceType}
          onChange={(e) => setAudienceType(e.target.value as AudienceType)}>
          <option value={AudienceType.ALL_STUDENTS}>All students</option>
          <option value={AudienceType.ALL}>Everyone</option>
          <option value={AudienceType.DEPARTMENTS}>Specific department</option>
        </Select>

        {audienceType === AudienceType.DEPARTMENTS && (
          <div className="flex flex-wrap gap-2">
            {departments.data?.map((d) => (
              <button
                type="button"
                key={d.id}
                onClick={() => toggleDept(d.id)}
                className={cn(
                  "rounded-full px-3 py-1.5 text-sm font-semibold transition",
                  deptIds.includes(d.id)
                    ? "bg-brand-500 text-white"
                    : "bg-sunken text-muted hover:text-ink",
                )}>
                <span className="font-mono text-xs">{d.code}</span> · {d.name}
              </button>
            ))}
          </div>
        )}

        <Input
          id="publishAt"
          label="Schedule for later (optional)"
          type="datetime-local"
          value={publishAt}
          onChange={(e) => setPublishAt(e.target.value)}
          hint="Leave empty to publish immediately."
        />
      </Card>

      {error && (
        <p className="text-sm font-medium text-priority-urgent">{error}</p>
      )}

      <div className="flex justify-end gap-2">
        <Button
          type="button"
          variant="ghost"
          onClick={() => navigate("/")}>
          Cancel
        </Button>
        <Button
          type="submit"
          loading={mutation.isPending}>
          <Send className="h-4 w-4" />
          {publishAt ? "Schedule" : "Publish"}
        </Button>
      </div>
    </form>
  );
};
