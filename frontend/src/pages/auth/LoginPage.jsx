import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useDispatch, useSelector } from 'react-redux';
import { Mail, Lock, User, Phone, Eye, EyeOff } from 'lucide-react';
import { login, register, clearError } from '@/store/slices/authSlice';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import toast from 'react-hot-toast';

export default function LoginPage() {
  const [isRegister, setIsRegister] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '', role: 'customer' });
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error } = useSelector((state) => state.auth);

  const handleSubmit = async (e) => {
    e.preventDefault();
    dispatch(clearError());
    try {
      const action = isRegister
        ? await dispatch(register({ ...form, role: 'customer' }))
        : await dispatch(login({ email: form.email, password: form.password }));

      if (action.meta.requestStatus === 'fulfilled') {
        toast.success(isRegister ? 'Account created!' : 'Welcome back!');
        const role = action.payload.user.role;
        navigate({ customer: '/customer', restaurant: '/restaurant', delivery: '/delivery', admin: '/admin' }[role]);
      } else {
        toast.error(action.payload || 'Something went wrong');
      }
    } catch {
      toast.error('Something went wrong');
    }
  };

  return (
    <div className="h-screen w-screen overflow-hidden flex items-center justify-center p-4 bg-primary/5 dark:bg-slate-950 relative">
      {/* Decorative background blobs to match theme */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-primary/10 blur-3xl pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-secondary/10 blur-3xl pointer-events-none" />

      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }} 
        animate={{ opacity: 1, scale: 1 }} 
        transition={{ duration: 0.4 }}
        className="w-full max-w-5xl max-h-full bg-white dark:bg-slate-900 rounded-[2rem] shadow-2xl overflow-y-auto flex flex-col lg:flex-row relative z-10 border border-slate-100 dark:border-slate-800"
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
          <div className="text-center mb-8">
            <Link to="/" className="font-poppins font-bold text-3xl gradient-text lg:hidden block mb-6">FoodiHub</Link>
            <h2 className="font-poppins text-3xl font-bold text-slate-800 dark:text-white">
              {isRegister ? 'Create Account' : 'Welcome'}
            </h2>
            <p className="text-text-muted mt-2">
              {isRegister ? 'Join the food revolution today' : 'Login to your account to continue'}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {isRegister && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}>
                <div className="relative mb-5">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <Input 
                    placeholder="Full Name" 
                    className="pl-12 h-12 rounded-xl bg-slate-50 border-slate-200 focus:bg-white dark:bg-slate-800 dark:border-slate-700" 
                    value={form.name} 
                    onChange={(e) => setForm({ ...form, name: e.target.value })} 
                    required 
                  />
                </div>
                <div className="relative">
                  <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <Input
                    type="tel"
                    placeholder="Mobile Number"
                    className="pl-12 h-12 rounded-xl bg-slate-50 border-slate-200 focus:bg-white dark:bg-slate-800 dark:border-slate-700"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    required
                  />
                </div>
              </motion.div>
            )}

            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <Input 
                type="email" 
                placeholder="Email Address" 
                className="pl-12 h-12 rounded-xl bg-slate-50 border-slate-200 focus:bg-white dark:bg-slate-800 dark:border-slate-700" 
                value={form.email} 
                onChange={(e) => setForm({ ...form, email: e.target.value })} 
                required 
              />
            </div>

            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <Input 
                type={showPassword ? 'text' : 'password'} 
                placeholder="Password" 
                className="pl-12 pr-12 h-12 rounded-xl bg-slate-50 border-slate-200 focus:bg-white dark:bg-slate-800 dark:border-slate-700" 
                value={form.password} 
                onChange={(e) => setForm({ ...form, password: e.target.value })} 
                required 
              />
              <button 
                type="button" 
                onClick={() => setShowPassword(!showPassword)} 
                className="absolute right-4 top-1/2 -translate-y-1/2 p-1 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-full transition-colors"
              >
                {showPassword ? <EyeOff className="w-5 h-5 text-slate-400" /> : <Eye className="w-5 h-5 text-slate-400" />}
              </button>
            </div>

            {!isRegister && (
              <div className="flex justify-between items-center text-sm px-1">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" className="rounded text-primary focus:ring-primary border-slate-300" />
                  <span className="text-slate-600 dark:text-slate-400">Remember me</span>
                </label>
                <Link to="/forgot-password" className="text-primary hover:underline font-medium">Forget Password?</Link>
              </div>
            )}

            <div className="pt-2">
              <Button type="submit" className="w-full h-12 text-base font-semibold rounded-xl shadow-lg shadow-primary/20" disabled={loading}>
                {loading ? 'Please wait...' : isRegister ? 'Register' : 'LOGIN'}
              </Button>
            </div>
          </form>

          <p className="text-center mt-8 text-slate-600 dark:text-slate-400 text-sm">
            {isRegister ? 'Already have an account?' : "Don't have an account?"}{' '}
            <button onClick={() => setIsRegister(!isRegister)} className="text-slate-900 dark:text-white font-bold hover:text-primary transition-colors">
              {isRegister ? 'Login here' : 'Register here'}
            </button>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
