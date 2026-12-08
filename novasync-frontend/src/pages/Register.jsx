import React, { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { User, Mail, Lock, Phone, AlertCircle, ArrowRight } from 'lucide-react';

const Register = () => {
  const { register } = useContext(AuthContext);
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
  });

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      await register(form);
      setForm({
        name: "",
        email: "",
        phone: "",
        password: "",
      });
      toast.success("Account created! Welcome to NovaSync.");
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
            <h2 className="text-3xl font-bold text-nova-text-main mb-2">Create Account</h2>
            <p className="text-nova-text-muted">Join NovaSync to start splitting expenses</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-4">
              <div className="relative group">
                <input
                  name='name'
                  type="text"
                  id="name"
                  placeholder="Full Name"
                  value={form.name}
                  onChange={handleChange}
                  required
                  className="glass-input w-full py-3.5 px-4 pl-12 placeholder:text-nova-text-muted focus:ring-1 focus:ring-nova-primary"
                />
                <User className="absolute left-4 top-1/2 -translate-y-1/2 text-nova-text-muted group-focus-within:text-nova-primary transition-colors" size={20} />
              </div>

              <div className="relative group">
                <input
                  name='email'
                  type="email"
                  id="email"
                  placeholder="Email Address"
                  value={form.email}
                  onChange={handleChange}
                  required
                  className="glass-input w-full py-3.5 px-4 pl-12 placeholder:text-nova-text-muted focus:ring-1 focus:ring-nova-primary"
                />
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-nova-text-muted group-focus-within:text-nova-primary transition-colors" size={20} />
              </div>

              <div className="relative group">
                <input
                  name='password'
                  type="password"
                  id="password"
                  placeholder="Password"
                  value={form.password}
                  onChange={handleChange}
                  required
                  className="glass-input w-full py-3.5 px-4 pl-12 placeholder:text-nova-text-muted focus:ring-1 focus:ring-nova-primary"
                />
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-nova-text-muted group-focus-within:text-nova-primary transition-colors" size={20} />
              </div>

              <div className="relative group">
                <input
                  name='phone'
                  type="tel"
                  id="phone"
                  placeholder="Phone Number (Optional)"
                  value={form.phone}
                  onChange={handleChange}
                  className="glass-input w-full py-3.5 px-4 pl-12 placeholder:text-nova-text-muted focus:ring-1 focus:ring-nova-primary"
                />
                <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-nova-text-muted group-focus-within:text-nova-primary transition-colors" size={20} />
              </div>
            </div>

            {error && (
              <div className="flex items-center gap-2 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm animate-in slide-in-from-top-1">
                <AlertCircle size={18} />
                <span>{error}</span>
              </div>
            )}

            <button
              type='submit'
              disabled={isLoading}
              className="w-full btn btn-primary flex items-center justify-center gap-2 py-3.5 disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {isLoading ? 'Creating Account...' : (
                <>
                  Register <ArrowRight size={18} />
                </>
              )}
            </button>
          </form>

          <p className="mt-8 text-center text-nova-text-muted">
            Already registered?{' '}
            <Link to='/login' className="text-nova-primary hover:text-nova-primary/80 font-medium transition-colors">
              Login
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;