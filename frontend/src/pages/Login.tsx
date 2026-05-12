import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { Activity, AlertCircle } from "lucide-react";
import { api } from "@/lib/api";
import { useAuthStore } from "@/lib/auth-store";

export default function LoginPage() {
  const navigate = useNavigate();
  const setAuth = useAuthStore((s) => s.setAuth);
  const [email, setEmail] = useState("admin@indiraivf.in");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const result = await api.login(email, password);
      setAuth(result.token, result.user);
      navigate("/overview", { replace: true });
    } catch (e: any) {
      setError(
        e?.body?.error === "invalid_credentials"
          ? "Invalid email or password"
          : "Login failed — is the backend running on port 3001?"
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-bg">
      <div className="w-[360px] bg-surface border border-border rounded-lg p-7">
        <div className="flex items-center gap-2.5 mb-7">
          <div className="size-8 rounded-md bg-accent flex items-center justify-center">
            <Activity className="size-4 text-white" strokeWidth={2.5} />
          </div>
          <div>
            <div className="text-[15px] font-medium leading-tight">MarketingManager</div>
            <div className="text-[11px] text-muted leading-tight font-mono">Indira IVF · pilot</div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="block text-[11px] text-muted uppercase tracking-wider font-medium mb-1.5">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full h-9 px-3 bg-bg border border-border rounded-md text-[13px] focus:border-accent focus:outline-none"
              required
            />
          </div>
          <div>
            <label className="block text-[11px] text-muted uppercase tracking-wider font-medium mb-1.5">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full h-9 px-3 bg-bg border border-border rounded-md text-[13px] focus:border-accent focus:outline-none"
              required
            />
          </div>

          {error && (
            <div className="flex items-center gap-2 text-[12px] text-danger bg-danger/10 border border-danger/30 rounded-md px-3 py-2">
              <AlertCircle className="size-3.5" />
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full h-9 bg-accent text-white text-[13px] font-medium rounded-md hover:bg-accent/90 transition-colors disabled:opacity-50"
          >
            {loading ? "Signing in..." : "Sign in"}
          </button>
        </form>

        <div className="mt-5 pt-5 border-t border-border text-[10.5px] text-subtle font-mono leading-relaxed">
          Default after first seed:<br />
          admin@indiraivf.in / changeme<br />
          <span className="text-warning">⚠ change ADMIN_PASSWORD in backend/.env</span>
        </div>
      </div>
    </div>
  );
}
