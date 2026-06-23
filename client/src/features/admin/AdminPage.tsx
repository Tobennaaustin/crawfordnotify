import { FormEvent, useState } from 'react';
import { BadgeCheck, UserPlus, Building2, ShieldCheck, Pencil } from 'lucide-react';
import { Role, isSenderRole } from '@crawfordnotify/shared';
import { cn } from '../../lib/cn';
import { errorMessage } from '../../lib/api';
import { ROLE_LABEL } from '../../lib/meta';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { Button } from '../../components/ui/Button';
import { Avatar } from '../../components/ui/Avatar';
import { VerifiedBadge } from '../../components/ui/VerifiedBadge';
import { useDepartments } from '../../hooks/useDepartments';
import { DepartmentPicker } from './DepartmentPicker';
import {
  useAdminUsers,
  useCreateSender,
  useVerifyUser,
  useAssignDepartments,
  useCreateDepartment,
} from './useAdmin';
import { AdminUser } from './admin.api';

// Roles the admin can assign (everyone except plain students and the admin itself).
const ASSIGNABLE_ROLES = [Role.MANAGEMENT, Role.DEPARTMENT, Role.LECTURER, Role.COURSE_REP, Role.SRC];

export const AdminPage = () => {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-semibold">Administration</h2>
        <p className="text-sm text-muted">Create staff accounts, set their roles, and manage departments.</p>
      </div>
      <CreateSenderCard />
      <UsersCard />
      <AddDepartmentCard />
    </div>
  );
};

// ---------- Create a staff account ----------
const CreateSenderCard = () => {
  const create = useCreateSender();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<Role>(Role.LECTURER);
  const [departmentIds, setDepartmentIds] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [ok, setOk] = useState<string | null>(null);

  const toggle = (id: string) =>
    setDepartmentIds((l) => (l.includes(id) ? l.filter((x) => x !== id) : [...l, id]));

  const submit = (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setOk(null);
    create.mutate(
      { fullName, email, password, role, departmentIds },
      {
        onSuccess: (u) => {
          setOk(`${u.fullName} created as ${ROLE_LABEL[u.role]}.`);
          setFullName('');
          setEmail('');
          setPassword('');
          setDepartmentIds([]);
        },
        onError: (err) => setError(errorMessage(err)),
      },
    );
  };

  return (
    <Card className="p-5">
      <div className="mb-4 flex items-center gap-2">
        <UserPlus className="h-5 w-5 text-brand-500" />
        <h3 className="font-semibold">Create staff account</h3>
      </div>
      <form onSubmit={submit} className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <Input id="sa-name" label="Full name" value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Dr. Adaeze Okoro" required />
          <Input id="sa-email" label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="staff@crawford.edu" required />
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <Input id="sa-pass" label="Temporary password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 6 characters" required />
          <Select id="sa-role" label="Role" value={role} onChange={(e) => setRole(e.target.value as Role)}>
            {ASSIGNABLE_ROLES.map((r) => (
              <option key={r} value={r}>{ROLE_LABEL[r]}</option>
            ))}
          </Select>
        </div>
        <div className="space-y-1.5">
          <label className="block text-sm font-semibold text-ink">Departments</label>
          <DepartmentPicker selected={departmentIds} onToggle={toggle} />
        </div>
        {error && <p className="text-sm font-medium text-priority-urgent">{error}</p>}
        {ok && <p className="text-sm font-medium text-brand-500">{ok}</p>}
        <div className="flex justify-end">
          <Button type="submit" loading={create.isPending}>Create account</Button>
        </div>
      </form>
    </Card>
  );
};

// ---------- Existing users: verify + edit departments ----------
const UsersCard = () => {
  const users = useAdminUsers();
  const staff = (users.data ?? []).filter((u) => isSenderRole(u.role));

  return (
    <Card className="p-5">
      <div className="mb-4 flex items-center gap-2">
        <ShieldCheck className="h-5 w-5 text-brand-500" />
        <h3 className="font-semibold">Staff accounts</h3>
      </div>
      {users.isLoading ? (
        <p className="text-sm text-muted">Loading…</p>
      ) : !staff.length ? (
        <p className="text-sm text-muted">No staff accounts yet.</p>
      ) : (
        <div className="space-y-2">
          {staff.map((u) => (
            <UserRow key={u.id} user={u} />
          ))}
        </div>
      )}
    </Card>
  );
};

const UserRow = ({ user }: { user: AdminUser }) => {
  const departments = useDepartments();
  const verify = useVerifyUser();
  const assign = useAssignDepartments();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<string[]>(user.departmentIds);

  const codeFor = (id: string) => departments.data?.find((d) => d.id === id)?.code ?? '—';
  const toggle = (id: string) =>
    setDraft((l) => (l.includes(id) ? l.filter((x) => x !== id) : [...l, id]));

  return (
    <div className="rounded-xl hairline p-3">
      <div className="flex items-center gap-3">
        <Avatar name={user.fullName} size="sm" />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <span className="truncate font-semibold text-ink">{user.fullName}</span>
            {user.isVerified && <VerifiedBadge className="h-4 w-4" />}
          </div>
          <p className="truncate text-xs text-muted">
            {ROLE_LABEL[user.role]}
            {user.departmentIds.length > 0 && ' · ' + user.departmentIds.map(codeFor).join(', ')}
          </p>
        </div>
        <div className="flex items-center gap-1.5">
          {!user.isVerified && (
            <Button size="sm" variant="secondary" loading={verify.isPending} onClick={() => verify.mutate(user.id)}>
              <BadgeCheck className="h-4 w-4" />
              Verify
            </Button>
          )}
          <Button size="sm" variant="ghost" onClick={() => { setDraft(user.departmentIds); setEditing((v) => !v); }}>
            <Pencil className="h-4 w-4" />
            Departments
          </Button>
        </div>
      </div>

      {editing && (
        <div className="mt-3 space-y-3 border-t border-line pt-3">
          <DepartmentPicker selected={draft} onToggle={toggle} />
          <div className="flex justify-end gap-2">
            <Button size="sm" variant="ghost" onClick={() => setEditing(false)}>Cancel</Button>
            <Button
              size="sm"
              loading={assign.isPending}
              onClick={() =>
                assign.mutate({ id: user.id, departmentIds: draft }, { onSuccess: () => setEditing(false) })
              }
            >
              Save departments
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};

// ---------- Add a department ----------
const AddDepartmentCard = () => {
  const create = useCreateDepartment();
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [msg, setMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    setMsg(null);
    setError(null);
    create.mutate(
      { name, code: code.toUpperCase() },
      {
        onSuccess: () => { setMsg(`Department "${name}" added.`); setName(''); setCode(''); },
        onError: (err) => setError(errorMessage(err)),
      },
    );
  };

  return (
    <Card className="p-5">
      <div className="mb-4 flex items-center gap-2">
        <Building2 className="h-5 w-5 text-brand-500" />
        <h3 className="font-semibold">Add a department</h3>
      </div>
      <form onSubmit={submit} className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="sm:col-span-2">
            <Input id="d-name" label="Name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Computer Science" required />
          </div>
          <Input id="d-code" label="Code" value={code} onChange={(e) => setCode(e.target.value)} placeholder="CSC" required className={cn('uppercase')} />
        </div>
        {error && <p className="text-sm font-medium text-priority-urgent">{error}</p>}
        {msg && <p className="text-sm font-medium text-brand-500">{msg}</p>}
        <div className="flex justify-end">
          <Button type="submit" loading={create.isPending}>Add department</Button>
        </div>
      </form>
    </Card>
  );
};