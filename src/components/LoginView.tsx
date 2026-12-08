import React, { useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';

interface LoginViewProps {
  onLogin: (email: string, name?: string) => void;
}

export const LoginView: React.FC<LoginViewProps> = ({ onLogin }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onLogin(email.trim() || 'user@swastha.app', name.trim() || undefined);
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-[#F8FAFC] dark:bg-[#0B1120]">
      {/* Left Brand Column — centered and spacious */}
      <div className="hidden lg:flex flex-col items-center justify-center p-12 bg-white dark:bg-[#111827] border-r border-[#E2E8F0] dark:border-[#1E293B]">
        <div className="max-w-lg w-full space-y-8">
          <div className="flex items-center gap-2.5 text-[#0D9488] font-bold text-2xl">
            <div className="w-9 h-9 bg-[#0D9488] rounded-lg flex items-center justify-center text-white text-lg">
              S
            </div>
            Swastha
          </div>

          <div className="space-y-4">
            <h1 className="text-5xl font-bold tracking-tight text-[#0F172A] dark:text-white leading-[1.12]">
              Decode your food, <span className="text-[#0D9488]">protect your health.</span>
            </h1>
            <p className="text-lg text-[#475569] dark:text-[#94A3B8] leading-relaxed">
              Scan packaged food labels to spot harmful additives and find safer Indian alternatives tailored to your conditions.
            </p>
          </div>

          <ul className="space-y-3 pt-2 text-sm text-[#334155] dark:text-[#CBD5E1]">
            <li className="flex items-center gap-3">
              <span className="w-5 h-5 rounded-full bg-[#F0FDFA] dark:bg-[#134E4A] text-[#0D9488] dark:text-[#5EEAD4] flex items-center justify-center shrink-0">
                <Check className="w-3.5 h-3.5" />
              </span>
              Flags complex chemical additives with clear, plain-language reasons
            </li>
            <li className="flex items-center gap-3">
              <span className="w-5 h-5 rounded-full bg-[#F0FDFA] dark:bg-[#134E4A] text-[#0D9488] dark:text-[#5EEAD4] flex items-center justify-center shrink-0">
                <Check className="w-3.5 h-3.5" />
              </span>
              Personalized for Diabetes, PCOS, Allergies, Heart &amp; Gut Health
            </li>
            <li className="flex items-center gap-3">
              <span className="w-5 h-5 rounded-full bg-[#F0FDFA] dark:bg-[#134E4A] text-[#0D9488] dark:text-[#5EEAD4] flex items-center justify-center shrink-0">
                <Check className="w-3.5 h-3.5" />
              </span>
              Supports 8 Indian languages with voice readouts and safe swap links
            </li>
          </ul>
        </div>
      </div>

      {/* Right Sign-in Column */}
      <div className="flex items-center justify-center p-6 md:p-10">
        <div className="w-full max-w-md space-y-6">
          <div className="flex lg:hidden items-center justify-center gap-2 text-[#0D9488] font-bold text-2xl">
            <div className="w-8 h-8 bg-[#0D9488] rounded-lg flex items-center justify-center text-white text-base">
              S
            </div>
            Swastha
          </div>

          <Card className="border-[#E2E8F0] dark:border-[#1E293B] bg-white dark:bg-[#111827] shadow-sm rounded-2xl">
            <CardHeader className="space-y-1.5 p-8 pb-4">
              <CardTitle className="text-2xl font-bold text-[#0F172A] dark:text-white">
                Sign in
              </CardTitle>
              <CardDescription className="text-[#475569] dark:text-[#94A3B8] text-sm">
                Enter your details to continue to your health profile.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-5 p-8 pt-2">
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <label htmlFor="login-name" className="text-sm font-medium text-[#0F172A] dark:text-slate-200">
                    Name
                  </label>
                  <Input
                    id="login-name"
                    placeholder="Your name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="rounded-lg border-[#CBD5E1] dark:border-[#334155] dark:bg-[#0B1120] h-11"
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="login-email" className="text-sm font-medium text-[#0F172A] dark:text-slate-200">
                    Email address
                  </label>
                  <Input
                    id="login-email"
                    type="email"
                    placeholder="name@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="rounded-lg border-[#CBD5E1] dark:border-[#334155] dark:bg-[#0B1120] h-11"
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="login-password" className="text-sm font-medium text-[#0F172A] dark:text-slate-200">
                    Password
                  </label>
                  <Input
                    id="login-password"
                    type="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="rounded-lg border-[#CBD5E1] dark:border-[#334155] dark:bg-[#0B1120] h-11"
                  />
                </div>
                <Button
                  type="submit"
                  className="w-full bg-[#0D9488] hover:bg-[#0F766E] text-white h-11 text-sm font-semibold rounded-lg"
                >
                  Continue <ArrowRight className="ml-2 w-4 h-4" />
                </Button>
              </form>

              <div className="relative py-1">
                <div className="absolute inset-0 flex items-center">
                  <Separator className="bg-[#E2E8F0] dark:bg-[#1E293B]" />
                </div>
                <div className="relative flex justify-center text-xs">
                  <span className="bg-white dark:bg-[#111827] px-3 text-[#64748B]">or</span>
                </div>
              </div>

              <Button
                type="button"
                variant="outline"
                onClick={() => onLogin('guest@swastha.app', 'Guest')}
                className="w-full h-11 rounded-lg border-[#CBD5E1] dark:border-[#334155] font-semibold text-sm text-[#0F172A] dark:text-white"
              >
                Continue as Guest
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};
