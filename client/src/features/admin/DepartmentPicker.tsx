import { cn } from '../../lib/cn';
import { useDepartments } from '../../hooks/useDepartments';

interface Props {
  selected: string[];
  onToggle: (id: string) => void;
}

/** Multi-select chips for assigning one or more departments. */
export const DepartmentPicker = ({ selected, onToggle }: Props) => {
  const departments = useDepartments();
  return (
    <div className="flex flex-wrap gap-2">
      {departments.data?.map((d) => (
        <button
          type="button"
          key={d.id}
          onClick={() => onToggle(d.id)}
          className={cn(
            'rounded-full px-3 py-1.5 text-sm font-semibold transition',
            selected.includes(d.id) ? 'bg-brand-500 text-white' : 'bg-sunken text-muted hover:text-ink',
          )}
        >
          <span className="font-mono text-xs">{d.code}</span> · {d.name}
        </button>
      ))}
      {!departments.data?.length && (
        <p className="text-sm text-muted">No departments yet — add one below first.</p>
      )}
    </div>
  );
};