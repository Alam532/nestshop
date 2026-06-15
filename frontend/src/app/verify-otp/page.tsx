'use client';

import { useState, useRef, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { Mail, ArrowRight, RotateCcw, ShieldCheck } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import toast from 'react-hot-toast';

function VerifyOtpContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const email = searchParams.get('email') || '';
  const role = searchParams.get('role') || 'buyer';
  const { verifyOtp, resendOtp, loading } = useAuthStore();

  const [digits, setDigits] = useState<string[]>(Array(6).fill(''));
  const [resendCooldown, setResendCooldown] = useState(60);
  const [canResend, setCanResend] = useState(false);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    inputRefs.current[0]?.focus();
    const timer = setInterval(() => {
      setResendCooldown(prev => {
        if (prev <= 1) { setCanResend(true); clearInterval(timer); return 0; }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const handleChange = (index: number, value: string) => {
    if (!/^\d*$/.test(value)) return;
    const updated = [...digits];
    updated[index] = value.slice(-1);
    setDigits(updated);
    if (value && index < 5) inputRefs.current[index + 1]?.focus();
    if (updated.every(d => d) && updated.join('').length === 6) {
      handleVerify(updated.join(''));
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !digits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
    if (e.key === 'ArrowLeft' && index > 0) inputRefs.current[index - 1]?.focus();
    if (e.key === 'ArrowRight' && index < 5) inputRefs.current[index + 1]?.focus();
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (pasted.length === 6) {
      setDigits(pasted.split(''));
      inputRefs.current[5]?.focus();
      handleVerify(pasted);
    }
  };

  const handleVerify = async (otp: string) => {
    try {
      await verifyOtp(email, otp);
      toast.success('Email verified! Welcome to ShopNest!');
      router.push(role === 'seller' ? '/seller/dashboard' : '/products');
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      toast.error(error.response?.data?.message || 'Invalid OTP');
      setDigits(Array(6).fill(''));
      inputRefs.current[0]?.focus();
    }
  };

  const handleResend = async () => {
    if (!canResend) return;
    try {
      await resendOtp(email);
      toast.success('New OTP sent to your email');
      setDigits(Array(6).fill(''));
      setCanResend(false);
      setResendCooldown(60);
      inputRefs.current[0]?.focus();
      const timer = setInterval(() => {
        setResendCooldown(prev => {
          if (prev <= 1) { setCanResend(true); clearInterval(timer); return 0; }
          return prev - 1;
        });
      }, 1000);
    } catch {
      toast.error('Failed to resend OTP');
    }
  };

  const otp = digits.join('');

  return (
    <div className="min-h-screen flex items-center justify-center px-4 relative overflow-hidden orbit-bg">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="orb-float absolute w-[600px] h-[600px] rounded-full"
          style={{ background: 'radial-gradient(circle, rgba(124,58,237,0.18) 0%, transparent 70%)', top: '-200px', right: '-200px', filter: 'blur(40px)' }} />
        <div className="orb-float absolute w-[400px] h-[400px] rounded-full"
          style={{ background: 'radial-gradient(circle, rgba(236,72,153,0.12) 0%, transparent 70%)', bottom: '-100px', left: '-100px', filter: 'blur(40px)', animationDelay: '3s' }} />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 30, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5, ease: [0.4, 0, 0.2, 1] }}
        className="w-full max-w-md relative"
      >
        <div className="absolute inset-0 rounded-3xl blur-2xl"
          style={{ background: 'linear-gradient(135deg, rgba(124,58,237,0.2), rgba(236,72,153,0.15))', transform: 'scale(0.95) translateY(8px)' }} />

        <div className="relative rounded-3xl p-8 overflow-hidden"
          style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.09)', backdropFilter: 'blur(24px)' }}
        >
          <div className="absolute top-0 left-8 right-8 h-px"
            style={{ background: 'linear-gradient(90deg, transparent, rgba(124,58,237,0.6), rgba(236,72,153,0.6), transparent)' }} />

          {/* Icon */}
          <div className="text-center mb-7">
            <div className="relative w-16 h-16 mx-auto mb-4">
              <div className="absolute inset-0 rounded-2xl blur-md opacity-60"
                style={{ background: 'linear-gradient(135deg, #7c3aed, #ec4899)' }} />
              <div className="relative w-16 h-16 rounded-2xl flex items-center justify-center"
                style={{ background: 'linear-gradient(135deg, #7c3aed, #ec4899)', boxShadow: '0 8px 24px rgba(124,58,237,0.4)' }}>
                <ShieldCheck size={28} className="text-white" />
              </div>
            </div>
            <h1 className="text-2xl font-black text-white tracking-tight">Verify Your Email</h1>
            <p className="text-slate-500 mt-2 text-sm leading-relaxed">
              We sent a 6-digit code to
            </p>
            <div className="inline-flex items-center gap-2 mt-2 px-4 py-1.5 rounded-full"
              style={{ background: 'rgba(124,58,237,0.12)', border: '1px solid rgba(124,58,237,0.2)' }}>
              <Mail size={13} className="text-violet-400" />
              <span className="text-violet-300 font-semibold text-sm">{email}</span>
            </div>
          </div>

          {/* OTP inputs */}
          <div className="flex gap-2.5 justify-center mb-8" onPaste={handlePaste}>
            {digits.map((digit, i) => (
              <input
                key={i}
                ref={el => { inputRefs.current[i] = el; }}
                type="text"
                inputMode="numeric"
                maxLength={1}
                value={digit}
                onChange={e => handleChange(i, e.target.value)}
                onKeyDown={e => handleKeyDown(i, e)}
                className="w-12 h-14 text-center text-xl font-black text-white rounded-xl outline-none transition-all duration-200"
                style={{
                  background: digit ? 'rgba(124,58,237,0.15)' : 'rgba(255,255,255,0.05)',
                  border: digit ? '1px solid rgba(124,58,237,0.5)' : '1px solid rgba(255,255,255,0.1)',
                  boxShadow: digit ? '0 0 0 3px rgba(124,58,237,0.1)' : 'none',
                  caretColor: '#7c3aed',
                }}
                onFocus={e => {
                  e.currentTarget.style.borderColor = 'rgba(124,58,237,0.6)';
                  e.currentTarget.style.boxShadow = '0 0 0 3px rgba(124,58,237,0.15)';
                }}
                onBlur={e => {
                  if (!digit) {
                    e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)';
                    e.currentTarget.style.boxShadow = 'none';
                  }
                }}
              />
            ))}
          </div>

          {/* Verify button */}
          <motion.button
            onClick={() => otp.length === 6 && handleVerify(otp)}
            disabled={otp.length !== 6 || loading}
            whileTap={{ scale: 0.98 }}
            className="w-full py-3.5 text-white font-bold rounded-xl flex items-center justify-center gap-2 transition-all duration-300 disabled:opacity-40 disabled:cursor-not-allowed"
            style={{ background: 'linear-gradient(135deg, #7c3aed 0%, #ec4899 100%)', boxShadow: '0 4px 20px rgba(124,58,237,0.4)' }}
            onMouseEnter={e => { if (otp.length === 6 && !loading) { (e.currentTarget as HTMLElement).style.boxShadow = '0 8px 32px rgba(124,58,237,0.5)'; (e.currentTarget as HTMLElement).style.transform = 'translateY(-1px)'; }}}
            onMouseLeave={e => { (e.currentTarget as HTMLElement).style.boxShadow = '0 4px 20px rgba(124,58,237,0.4)'; (e.currentTarget as HTMLElement).style.transform = ''; }}
          >
            {loading ? (
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Verifying...
              </div>
            ) : (
              <>Verify Email <ArrowRight size={16} /></>
            )}
          </motion.button>

          {/* Resend */}
          <div className="text-center mt-5">
            <p className="text-slate-500 text-sm">Didn&apos;t receive the code?</p>
            <button
              onClick={handleResend}
              disabled={!canResend}
              className="mt-2 flex items-center gap-1.5 mx-auto text-sm font-semibold transition-colors disabled:cursor-not-allowed"
              style={{ color: canResend ? '#a78bfa' : '#475569' }}
            >
              <RotateCcw size={13} />
              {canResend ? 'Resend OTP' : `Resend in ${resendCooldown}s`}
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

export default function VerifyOtpPage() {
  return <Suspense><VerifyOtpContent /></Suspense>;
}
