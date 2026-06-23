import { FormEvent, useState } from "react";
import { Link } from "react-router-dom";
import { BellRing } from "lucide-react";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";
import { Select } from "../../components/ui/Select";
import { useAuth } from "./useAuth";
import { errorMessage } from "../../lib/api";
import { useDepartments } from "../../hooks/useDepartments";

export const RegisterPage = () => {
  const { register } = useAuth();
  const departments = useDepartments();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [departmentId, setDepartmentId] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!departmentId) {
      setError("Please select your department.");
      return;
    }
    setLoading(true);
    try {
      await register(fullName, email, password, departmentId);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-full flex items-center justify-center p-6">
      <div className="w-full max-w-sm space-y-8">
        <div className="flex items-center gap-2 text-brand-500">
          <BellRing className="h-7 w-7" />
          <span className="font-display text-2xl font-semibold">
            CrawfordNotify
          </span>
        </div>
        <div className="space-y-1.5">
          <h2 className="font-display text-2xl font-semibold">
            Create your account
          </h2>
          <p className="text-sm text-muted">
            Students sign up here. Staff and official sender accounts are issued
            by the administrator.
          </p>
        </div>

        <form
          onSubmit={submit}
          className="space-y-4">
          <Input
            id="fullName"
            label="Full name"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Blessing Adeyemi"
            required
          />
          <Input
            id="email"
            label="Email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@crawford.edu"
            required
          />
          <Select
            id="department"
            label="Department"
            value={departmentId}
            onChange={(e) => setDepartmentId(e.target.value)}
            required>
            <option
              value=""
              disabled>
              {departments.isLoading
                ? "Loading departments…"
                : "Select your department"}
            </option>
            {departments.data?.map((d) => (
              <option
                key={d.id}
                value={d.id}>
                {d.name} ({d.code})
              </option>
            ))}
          </Select>
          <Input
            id="password"
            label="Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="At least 6 characters"
            required
          />
          {error && (
            <p className="text-sm text-priority-urgent font-medium">{error}</p>
          )}
          <Button
            type="submit"
            size="lg"
            loading={loading}
            className="w-full">
            Create account
          </Button>
        </form>

        <p className="text-sm text-muted text-center">
          Already have an account?{" "}
          <Link
            to="/login"
            className="font-semibold text-brand-500 hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
};
