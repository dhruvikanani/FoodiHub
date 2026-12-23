import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Mail, ArrowLeft, CheckCircle2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '@/api/axios';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [resetToken, setResetToken] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.post('/auth/forgot-password', { email });
      setSent(true);
      if (data.resetToken) {
        setResetToken(data.resetToken);
      }
      toast.success(data.message || 'Password reset link sent!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send reset link');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-primary/10 via-background to-accent/10 dark:from-dark-bg dark:via-slate-900 dark:to-dark-bg">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-4xl flex rounded-3xl overflow-hidden shadow-2xl glass-card p-0"
      >
        {/* Left Side: Image (Hidden on mobile) */}
        <div className="hidden lg:block lg:w-1/2 relative">
          <img
            src="https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800&h=1000&fit=crop"
            alt="Delicious Food"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex flex-col justify-end p-12">
            <h1 className="text-white font-poppins text-4xl font-bold mb-3">FoodiHub</h1>
            <p className="text-white/90 text-lg font-medium">Discover the best food & drinks in your city</p>
          </div>
        </div>

        {/* Right Side: Form */}
        <div className="w-full lg:w-1/2 p-8 md:p-14 flex flex-col justify-center bg-white dark:bg-slate-900">
          <Link to="/login" className="inline-flex items-center gap-2 text-sm text-text-muted hover:text-primary mb-6 w-fit">
            <ArrowLeft className="w-4 h-4" /> Back to Login
          </Link>

          <div className="mb-8">
            <h2 className="font-poppins text-3xl font-bold text-slate-800 dark:text-white">
              Forgot Password
            </h2>
            <p className="text-text-muted mt-2">
              Enter your registered email address to reset your password
            </p>
          </div>

          {!sent ? (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <Input
                  type="email"
                  placeholder="Email Address"
                  className="pl-12 h-12 rounded-xl bg-slate-50 border-slate-200 focus:bg-white dark:bg-slate-800 dark:border-slate-700"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <Button type="submit" className="w-full h-12 text-base font-semibold rounded-xl shadow-lg shadow-primary/20" disabled={loading}>
                {loading ? 'Sending...' : 'Send Reset Link'}
              </Button>
            </form>
          ) : (
            <div className="space-y-5">
              <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                <div className="text-sm">
                  <p className="font-semibold text-emerald-700 dark:text-emerald-400">Reset link generated!</p>
                  <p className="text-text-muted mt-1">
                    Check your email (<span className="font-medium">{email}</span>) for the password reset link.
                  </p>
                </div>
              </div>

              {resetToken && (
                <Link
                  to={`/reset-password/${resetToken}`}
                  className="block w-full text-center py-3 px-4 rounded-xl bg-primary text-white font-semibold hover:opacity-90 transition-opacity"
                >
                  Reset Password Now
                </Link>
              )}

              <Button
                type="button"
                variant="secondary"
                className="w-full"
                onClick={() => { setSent(false); setResetToken(''); }}
              >
                Try another email
              </Button>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}
