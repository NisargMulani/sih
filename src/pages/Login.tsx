"use client"

import React, { useState, useEffect, createContext, useContext, forwardRef } from 'react';
import { motion, useAnimation, useInView } from 'framer-motion';
import { Eye, EyeOff, Zap, Wind, Sun, Factory, X, ArrowRight, Mail, Lock, User } from 'lucide-react';

// Utility function
const cn = (...classes: (string | undefined | null | false)[]) => {
  return classes.filter(Boolean).join(' ');
};

// Toast Context and Provider
type ToastVariant = 'default' | 'destructive' | 'success';

type ToastProps = {
  id: string;
  title?: string;
  description: string;
  variant?: ToastVariant;
  action?: React.ReactNode;
};

type ToastContextType = {
  toasts: ToastProps[];
  toast: (props: Omit<ToastProps, 'id'>) => void;
  dismiss: (id: string) => void;
};

const ToastContext = createContext<ToastContextType | undefined>(undefined);

const ToastProvider = ({ children }: { children: React.ReactNode }) => {
  const [toasts, setToasts] = useState<ToastProps[]>([]);

  const toast = ({ title, description, variant = 'default', action }: Omit<ToastProps, 'id'>) => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { id, title, description, variant, action }]);
    
    setTimeout(() => {
      dismiss(id);
    }, 5000);
    
    return id;
  };

  const dismiss = (id: string) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  };

  return (
    <ToastContext.Provider value={{ toasts, toast, dismiss }}>
      {children}
      <ToastContainer />
    </ToastContext.Provider>
  );
};

const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
};

const ToastContainer = () => {
  const { toasts, dismiss } = useToast();

  return (
    <div className="fixed top-4 right-4 z-50 flex flex-col gap-2 w-full max-w-md">
      {toasts.map((toast) => (
        <motion.div
          key={toast.id}
          initial={{ opacity: 0, y: -50, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -50, scale: 0.9 }}
          className={cn(
            "flex items-start gap-3 rounded-lg p-4 shadow-lg border backdrop-blur-sm",
            toast.variant === 'destructive' 
              ? "bg-red-500/90 text-white border-red-600" 
              : toast.variant === 'success'
              ? "bg-green-500/90 text-white border-green-600"
              : "bg-background/90 border-border"
          )}
        >
          <div className="flex-1">
            {toast.title && <h4 className="font-medium text-sm">{toast.title}</h4>}
            <p className="text-xs opacity-90">{toast.description}</p>
          </div>
          
          {toast.action && <div>{toast.action}</div>}
          
          <button 
            onClick={() => dismiss(toast.id)}
            className="text-xs opacity-70 hover:opacity-100 transition-opacity"
          >
            <X size={14} />
          </button>
        </motion.div>
      ))}
    </div>
  );
};

// Animated Input Component
interface AnimatedInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  icon?: React.ReactNode;
}

const AnimatedInput = forwardRef<HTMLInputElement, AnimatedInputProps>(
  ({ label, icon, className, ...props }, ref) => {
    const [isFocused, setIsFocused] = useState(false);
    const [hasValue, setHasValue] = useState(false);

    useEffect(() => {
      setHasValue(props.value ? String(props.value).length > 0 : false);
    }, [props.value]);

    const handleFocus = () => {
      setIsFocused(true);
    };

    const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
      setIsFocused(false);
      setHasValue(e.target.value.length > 0);
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      setHasValue(e.target.value.length > 0);
      if (props.onChange) {
        props.onChange(e);
      }
    };

    return (
      <motion.div 
        className={cn(
          "relative group rounded-xl transition-all duration-300",
          isFocused ? "ring-2 ring-primary/50 ring-offset-1 ring-offset-background" : "",
          className
        )}
        whileHover={{ scale: 1.02 }}
        whileFocus={{ scale: 1.02 }}
      >
        <div className={cn(
          "absolute inset-0 bg-card/70 rounded-xl transition-all duration-300 border",
          isFocused ? "border-primary/50 bg-card/90" : "border-border/50 group-hover:border-border"
        )} />
        
        <div className="relative px-4 py-3">
          <motion.label 
            className={cn(
              "absolute transition-all duration-200 pointer-events-none text-muted-foreground",
              (isFocused || hasValue) 
                ? "transform -translate-y-5 text-xs text-primary left-10" 
                : "transform translate-y-0 left-10 text-sm"
            )}
            animate={{
              y: (isFocused || hasValue) ? -20 : 0,
              scale: (isFocused || hasValue) ? 0.85 : 1,
              color: isFocused ? "hsl(var(--primary))" : "hsl(var(--muted-foreground))"
            }}
          >
           
          </motion.label>
          
          <div className="flex items-center space-x-2 pt-0.5">
            {icon && (
              <motion.span 
                className="text-muted-foreground group-hover:text-foreground transition-colors duration-200"
                whileHover={{ scale: 1.1 }}
              >
                {icon}
              </motion.span>
            )}
            <input
              ref={ref}
              onFocus={handleFocus}
              onBlur={handleBlur}
              onChange={handleChange}
              className={cn(
                "bg-transparent border-none outline-none w-full py-2 px-1 text-foreground",
                "transition-all duration-200 placeholder:text-muted-foreground/70",
                "focus:placeholder:text-muted-foreground/50",
                icon ? "pl-1" : "pl-2"
              )}
              placeholder={isFocused ? "" : label}
              {...props}
            />
          </div>
        </div>
        
        <motion.div 
          className="absolute bottom-0 left-0 w-full h-[2px] origin-left bg-gradient-to-r from-primary/70 via-primary to-primary/70"
          initial={{ scaleX: 0 }}
          animate={{ scaleX: isFocused ? 1 : 0 }}
          transition={{ duration: 0.3 }}
        />
      </motion.div>
    );
  }
);

AnimatedInput.displayName = "AnimatedInput";

// Animated Button Component
type MotionButtonProps = React.ComponentProps<typeof motion.button>;
interface AnimatedButtonProps extends Omit<MotionButtonProps, 'children'> {
  children: React.ReactNode;
  variant?: 'default' | 'outline' | 'ghost';
  isLoading?: boolean;
}

const AnimatedButton = ({
  children,
  className,
  variant = 'default',
  isLoading = false,
  disabled,
  ...props
}: AnimatedButtonProps) => {
  const baseStyles = "relative overflow-hidden rounded-lg px-6 py-3 font-medium transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:ring-offset-2";
  
  const variants = {
    default: "bg-gradient-to-r from-primary to-primary/80 text-primary-foreground shadow-md hover:shadow-lg",
    outline: "border border-primary/30 hover:border-primary bg-transparent text-foreground",
    ghost: "bg-transparent text-foreground hover:bg-primary/10"
  };
  
  return (
    <motion.button
      className={cn(
        baseStyles,
        variants[variant],
        (disabled || isLoading) ? "opacity-70 cursor-not-allowed" : "",
        className
      )}
      whileHover={{ scale: disabled || isLoading ? 1 : 1.02, y: disabled || isLoading ? 0 : -2 }}
      whileTap={{ scale: disabled || isLoading ? 1 : 0.98 }}
      disabled={disabled || isLoading}
      {...props}
    >
      <motion.span 
        className="absolute inset-0 bg-gradient-to-r from-primary/20 to-primary/10"
        initial={{ x: "-100%" }}
        whileHover={{ x: "100%" }}
        transition={{ duration: 0.6 }}
      />
      
      <span className="relative flex items-center justify-center gap-2">
        {isLoading ? (
          <>
            <motion.div
              className="w-4 h-4 border-2 border-current border-t-transparent rounded-full"
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
            />
            <span>Loading...</span>
          </>
        ) : (
          children
        )}
      </span>
    </motion.button>
  );
};

// Energy Visualization Component
const EnergyVisualization = () => {
  return (
    <div className="relative w-full max-w-lg mx-auto">
      <div className="absolute inset-0 bg-gradient-to-br from-green-500/20 to-blue-500/30 rounded-2xl blur-md" />
      
      <div className="relative bg-card/80 backdrop-blur-md rounded-2xl p-8 border border-border/50 overflow-hidden shadow-xl">
        <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_30%_20%,rgba(34,197,94,0.1),transparent_50%)] opacity-30" />
        <div className="absolute bottom-0 right-0 w-full h-full bg-[radial-gradient(circle_at_70%_80%,rgba(59,130,246,0.1),transparent_50%)] opacity-30" />
        
        <div className="relative z-10 text-center">
          <motion.div
            className="flex justify-center items-center mb-6"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.8, type: "spring" }}
          >
            <div className="relative">
              <motion.div
                className="w-20 h-20 rounded-full bg-gradient-to-br from-green-400 to-blue-500 flex items-center justify-center"
                animate={{ rotate: 360 }}
                transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
              >
                <Zap className="w-8 h-8 text-white" />
              </motion.div>
              <motion.div
                className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-yellow-400 flex items-center justify-center"
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                <Sun className="w-3 h-3 text-yellow-800" />
              </motion.div>
              <motion.div
                className="absolute -bottom-2 -left-2 w-6 h-6 rounded-full bg-blue-400 flex items-center justify-center"
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ duration: 2, repeat: Infinity, delay: 1 }}
              >
                <Wind className="w-3 h-3 text-blue-800" />
              </motion.div>
            </div>
          </motion.div>
          
          <motion.h3
            className="text-xl font-semibold mb-2 bg-gradient-to-r from-green-600 to-blue-600 bg-clip-text text-transparent"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            AI-Powered Energy Optimization
          </motion.h3>
          
          <motion.p
            className="text-muted-foreground text-sm mb-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
          >
            Intelligent forecasting and load optimization for renewable energy systems
          </motion.p>
          
          <div className="grid grid-cols-3 gap-4 mb-6">
            {[
              { icon: Sun, label: "Solar", value: "85%", color: "text-yellow-500" },
              { icon: Wind, label: "Wind", value: "72%", color: "text-blue-500" },
              { icon: Factory, label: "Load", value: "68%", color: "text-green-500" }
            ].map((item, index) => (
              <motion.div
                key={item.label}
                className="text-center"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.7 + index * 0.1 }}
              >
                <div className={cn("flex justify-center mb-2", item.color)}>
                  <item.icon className="w-5 h-5" />
                </div>
                <div className="text-xs text-muted-foreground">{item.label}</div>
                <div className="font-semibold text-sm">{item.value}</div>
              </motion.div>
            ))}
          </div>
          
          <motion.div
            className="flex justify-center space-x-1"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1 }}
          >
            {[0, 1, 2].map((i) => (
              <motion.div
                key={i}
                className="w-2 h-2 rounded-full bg-primary"
                animate={{ scale: [1, 1.2, 1], opacity: [0.5, 1, 0.5] }}
                transition={{ duration: 1.5, repeat: Infinity, delay: i * 0.2 }}
              />
            ))}
          </motion.div>
        </div>
      </div>
    </div>
  );
};

// Floating Background Elements
const FloatingElements = () => {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      <motion.div
        className="absolute top-1/4 -left-16 w-64 h-64 bg-green-200/20 dark:bg-green-900/20 rounded-full blur-3xl"
        animate={{ x: [0, 30, 0], y: [0, -20, 0] }}
        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute bottom-1/3 -right-20 w-72 h-72 bg-blue-200/20 dark:bg-blue-900/20 rounded-full blur-3xl"
        animate={{ x: [0, -30, 0], y: [0, 20, 0] }}
        transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute top-2/3 left-1/3 w-48 h-48 bg-yellow-200/20 dark:bg-yellow-900/20 rounded-full blur-2xl"
        animate={{ scale: [1, 1.1, 1], opacity: [0.3, 0.5, 0.3] }}
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
      />
      
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(34,197,94,0.05),transparent_70%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_20%,rgba(59,130,246,0.05),transparent_70%)]" />
    </div>
  );
};

// Main Sign In Form
const SignInForm = () => {
  const { toast } = useToast();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email || !password) {
      toast({
        title: "Error",
        description: "Please fill in all fields",
        variant: "destructive"
      });
      return;
    }
    
    setIsLoading(true);
    
    setTimeout(() => {
      setIsLoading(false);
      toast({
        title: "Welcome to EnergyAI!",
        description: "Successfully signed in to your renewable energy dashboard",
        variant: "success"
      });
    }, 2000);
  };

  return (
    <motion.div
      className="w-full max-w-md"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
    >
      <div className="relative">
        <motion.div
          className="absolute -inset-1 bg-gradient-to-r from-green-500 via-blue-500 to-green-500 rounded-2xl blur-lg opacity-30"
          animate={{ rotate: [0, 360] }}
          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
        />
        
        <div className="relative p-8 bg-card/90 backdrop-blur-sm rounded-xl shadow-xl border border-border/50 overflow-hidden">
          <motion.div
            className="absolute inset-0 bg-gradient-to-r from-transparent via-primary/5 to-transparent"
            animate={{ x: ["-100%", "100%"] }}
            transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
          />
          
          <div className="text-center mb-8">
            <motion.div
              className="flex items-center justify-center gap-2 mb-4"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ duration: 0.5, type: "spring" }}
            >
              <div className="relative">
                <motion.div
                  className="w-12 h-12 rounded-xl bg-gradient-to-br from-green-500 to-blue-500 flex items-center justify-center"
                  whileHover={{ rotate: 180 }}
                  transition={{ duration: 0.6 }}
                >
                  <Zap className="w-6 h-6 text-white" />
                </motion.div>
                <motion.div
                  className="absolute -top-1 -right-1 w-4 h-4 bg-yellow-400 rounded-full"
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                />
              </div>
              <motion.h1
                className="text-2xl font-bold bg-gradient-to-r from-green-600 to-blue-600 bg-clip-text text-transparent"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 }}
              >
                EnergyAI
              </motion.h1>
            </motion.div>
            
            <motion.h2
              className="text-xl font-semibold mb-2"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              Welcome Back
            </motion.h2>
            <motion.p
              className="text-muted-foreground text-sm"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
            >
              Sign in to access your renewable energy optimization platform
            </motion.p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.5 }}
            >
              <AnimatedInput 
                label="Email Address" 
                type="email"
                icon={<Mail size={18} />}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </motion.div>
            
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.6 }}
              className="relative"
            >
              <AnimatedInput 
                label="Password" 
                type={showPassword ? "text" : "password"}
                icon={<Lock size={18} />}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </motion.div>
            
            <motion.div
              className="flex items-center justify-between text-sm"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7 }}
            >
              <label className="flex items-center gap-2 cursor-pointer group">
                <div className="relative">
                  <input type="checkbox" className="sr-only peer" />
                  <motion.div
                    className="w-4 h-4 border-2 border-muted-foreground/50 rounded-sm transition-all group-hover:border-primary peer-checked:bg-primary peer-checked:border-primary"
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                  />
                  <motion.div
                    className="absolute inset-0 flex items-center justify-center text-white scale-0 peer-checked:scale-100 transition-transform"
                    initial={{ scale: 0 }}
                  >
                    <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                      <path 
                        d="M8.75 2.5L3.75 7.5L1.25 5" 
                        stroke="currentColor" 
                        strokeWidth="1.5" 
                        strokeLinecap="round" 
                        strokeLinejoin="round" 
                      />
                    </svg>
                  </motion.div>
                </div>
                <span className="text-muted-foreground group-hover:text-foreground transition-colors">
                  Remember me
                </span>
              </label>
              
              <motion.a
                href="#"
                className="text-primary hover:text-primary/80 transition-colors relative"
                whileHover={{ scale: 1.05 }}
              >
                Forgot password?
              </motion.a>
            </motion.div>
            
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.8 }}
            >
              <AnimatedButton 
                type="submit" 
                className="w-full"
                isLoading={isLoading}
              >
                {!isLoading && (
                  <>
                    Sign In to Dashboard
                    <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
                  </>
                )}
              </AnimatedButton>
            </motion.div>
          </form>
          
          <motion.div
            className="mt-8 text-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.9 }}
          >
            <p className="text-sm text-muted-foreground">
              New to EnergyAI?{" "}
              <motion.a
                href="/signup"
                className="text-primary hover:text-primary/80 transition-colors relative"
                whileHover={{ scale: 1.05 }}
              >
                Create an account
              </motion.a>
            </p>
          </motion.div>
          
          <motion.div
            className="mt-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1 }}
          >
            <div className="relative flex items-center justify-center">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-border"></div>
              </div>
              <div className="relative px-4 bg-card text-xs uppercase text-muted-foreground">
                Or continue with
              </div>
            </div>
            
            <div className="mt-6 grid grid-cols-2 gap-3">
              <motion.button
                className="flex items-center justify-center px-4 py-2 border border-border rounded-lg hover:bg-muted/50 transition-all duration-200"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                </svg>
                <span className="text-sm">Google</span>
              </motion.button>
              
              <motion.button
                className="flex items-center justify-center px-4 py-2 border border-border rounded-lg hover:bg-muted/50 transition-all duration-200"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12.017 0C5.396 0 .029 5.367.029 11.987c0 5.079 3.158 9.417 7.618 11.024-.105-.949-.199-2.403.041-3.439.219-.937 1.406-5.957 1.406-5.957s-.359-.72-.359-1.781c0-1.663.967-2.911 2.168-2.911 1.024 0 1.518.769 1.518 1.688 0 1.029-.653 2.567-.992 3.992-.285 1.193.6 2.165 1.775 2.165 2.128 0 3.768-2.245 3.768-5.487 0-2.861-2.063-4.869-5.008-4.869-3.41 0-5.409 2.562-5.409 5.199 0 1.033.394 2.143.889 2.741.099.12.112.225.085.345-.09.375-.293 1.199-.334 1.363-.053.225-.172.271-.402.165-1.495-.69-2.433-2.878-2.433-4.646 0-3.776 2.748-7.252 7.92-7.252 4.158 0 7.392 2.967 7.392 6.923 0 4.135-2.607 7.462-6.233 7.462-1.214 0-2.357-.629-2.748-1.378l-.748 2.853c-.271 1.043-1.002 2.35-1.492 3.146C9.57 23.812 10.763 24.009 12.017 24.009c6.624 0 11.99-5.367 11.99-11.988C24.007 5.367 18.641.001.012.001z"/>
                </svg>
                <span className="text-sm">Microsoft</span>
              </motion.button>
            </div>
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
};

// Main Component
const RenewableEnergyAuth = () => {
  return (
    <ToastProvider>
      <div className="min-h-screen w-full flex items-center justify-center px-0 py-0 bg-gradient-to-br from-green-50 via-blue-50 to-green-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 relative overflow-hidden">
        <FloatingElements />
        
        <div className="relative z-10 flex flex-col lg:flex-row gap-12 items-center w-full h-full">
          <motion.div
            className="flex-1 hidden lg:block"
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
          >
            <EnergyVisualization />
          </motion.div>
          
          <div className="flex flex-col items-center flex-1 w-full h-full">
            <motion.div
              className="mb-8 text-center lg:hidden"
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <h1 className="text-3xl font-bold mb-2 bg-gradient-to-r from-green-600 to-blue-600 bg-clip-text text-transparent">
                Renewable Energy Platform
              </h1>
              <p className="text-muted-foreground max-w-xs mx-auto">
                AI-powered forecasting and optimization for sustainable energy
              </p>
            </motion.div>
            
            <SignInForm />
          </div>
        </div>
      </div>
    </ToastProvider>
  );
};

export default RenewableEnergyAuth;


