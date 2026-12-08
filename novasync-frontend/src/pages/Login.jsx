import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import toast from "react-hot-toast";
import { Mail, Lock, AlertCircle, ArrowRight } from 'lucide-react';

function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [form, setForm] = useState({ email: "", password: "" });
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      await login(form.email, form.password);
      setForm({ email: "", password: "" });
      toast.success("Welcome back!");
      navigate("/dashboard");
    } catch (err) {
      const errMsg = err.response?.data?.message || "Something went wrong. Please try again.";
      setError(errMsg);
      toast.error(errMsg);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-60px)] flex items-center justify-center p-4 animate-in fade-in zoom-in duration-500">
      <div className="w-full max-w-md">
        <div className="glass-card p-8 shadow-2xl">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-nova-text-main mb-2">Welcome Back</h2>
            <p className="text-nova-text-muted">Sign in to continue to NovaSync</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-4">
              <div className="relative group">
                <input
                  type="email"
                  id="email"
                  placeholder="Email address"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  required
                  className="glass-input w-full py-3.5 px-4 pl-12 placeholder:text-nova-text-muted focus:ring-1 focus:ring-nova-primary"
                />
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-nova-text-muted group-focus-within:text-nova-primary transition-colors" size={20} />
              </div>

              <div className="relative group">
                <input
                  type="password"
                  id="password"
                  placeholder="Password"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  required
                  className="glass-input w-full py-3.5 px-4 pl-12 placeholder:text-nova-text-muted focus:ring-1 focus:ring-nova-primary"
                />
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-nova-text-muted group-focus-within:text-nova-primary transition-colors" size={20} />
              </div>
            </div>

            {error && (
              <div className="flex items-center gap-2 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm animate-in slide-in-from-top-1">
                <AlertCircle size={18} />
                <span>{error}</span>
              </div>
            )}

            <button
              disabled={isLoading}
              className="w-full btn btn-primary flex items-center justify-center gap-2 py-3.5 disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {isLoading ? 'Signing in...' : (
                <>
                  Sign in <ArrowRight size={18} />
                </>
              )}
            </button>
          </form>

          <p className="mt-8 text-center text-nova-text-muted">
            Don't have an account?{' '}
            <Link to="/register" className="text-nova-primary hover:text-nova-primary/80 font-medium transition-colors">
              Register
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
