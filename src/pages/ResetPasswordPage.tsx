import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  ShieldAlert,
} from "lucide-react";
import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import { Logo } from "../components/Logo";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { ZapWordmark } from "../components/ZapWordmark";
import { ApiError, api } from "../lib/api";

export default function ResetPasswordPage() {
  const [params] = useSearchParams();
  const token = params.get("token") || "";
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 8) {
      toast.error("Password must be at least 8 characters");
      return;
    }
    if (password !== confirm) {
      toast.error("Passwords do not match");
      return;
    }
    setLoading(true);
    try {
      await api.post("/auth/reset-password", { token, password });
      setDone(true);
      toast.success("Password updated successfully");
    } catch (err) {
      toast.error(
        err instanceof ApiError
          ? err.message
          : "Could not reset your password. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-background relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-tr from-primary/10 to-transparent pointer-events-none" />

      <div className="w-full max-w-md relative z-10 animate-slide-up">
        <div className="flex justify-center mb-8">
          <Link to="/" className="flex items-center gap-2 group">
            <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
              <Logo size={26} />
            </div>
            <ZapWordmark className="text-2xl" />
          </Link>
        </div>

        <div className="card-glow rounded-2xl p-8 backdrop-blur-sm border-white/5 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-b from-white/5 to-transparent opacity-50" />

          <div className="relative">
            {!token ? (
              <div className="text-center space-y-5 animate-fade-in">
                <div className="w-16 h-16 bg-destructive/15 text-destructive rounded-full flex items-center justify-center mx-auto">
                  <ShieldAlert size={30} />
                </div>
                <div>
                  <h1 className="text-2xl font-bold mb-2">
                    Invalid reset link
                  </h1>
                  <p className="text-muted-foreground text-sm leading-relaxed">
                    This password reset link is missing a token. Request a new
                    link to continue.
                  </p>
                </div>
                <Button asChild className="w-full font-semibold h-11">
                  <Link to="/forgot-password">Request a new link</Link>
                </Button>
                <Link
                  to="/login"
                  className="text-sm text-muted-foreground hover:text-primary transition-colors flex items-center justify-center gap-1.5"
                >
                  <ArrowLeft size={14} /> Back to Login
                </Link>
              </div>
            ) : done ? (
              <div className="text-center space-y-6 animate-fade-in">
                <div className="w-16 h-16 bg-success/20 text-success rounded-full flex items-center justify-center mx-auto">
                  <CheckCircle2 size={32} />
                </div>
                <div>
                  <h1 className="text-2xl font-bold mb-2">Password updated</h1>
                  <p className="text-muted-foreground text-sm leading-relaxed">
                    Your password has been reset. You can now sign in with your
                    new password.
                  </p>
                </div>
                <Button
                  asChild
                  className="w-full font-semibold h-11 btn-primary"
                >
                  <Link to="/login">Sign In</Link>
                </Button>
              </div>
            ) : (
              <>
                <div className="text-center mb-8">
                  <div className="w-12 h-12 rounded-full bg-primary/10 text-primary flex items-center justify-center mx-auto mb-4">
                    <KeyRound size={22} />
                  </div>
                  <h1 className="text-2xl font-bold mb-2">
                    Choose a new password
                  </h1>
                  <p className="text-muted-foreground text-sm">
                    Make it at least 8 characters long
                  </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="space-y-1.5">
                    <Label
                      htmlFor="new-password"
                      className="text-sm font-medium"
                    >
                      New Password
                    </Label>
                    <div className="relative">
                      <Input
                        id="new-password"
                        type={showPw ? "text" : "password"}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        className="h-11 pr-10 bg-muted border-border focus:border-primary/50"
                        minLength={8}
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowPw((v) => !v)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                        aria-label={showPw ? "Hide password" : "Show password"}
                      >
                        {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <Label
                      htmlFor="confirm-password"
                      className="text-sm font-medium"
                    >
                      Confirm Password
                    </Label>
                    <Input
                      id="confirm-password"
                      type={showPw ? "text" : "password"}
                      value={confirm}
                      onChange={(e) => setConfirm(e.target.value)}
                      placeholder="••••••••"
                      className="h-11 bg-muted border-border focus:border-primary/50"
                      minLength={8}
                      required
                    />
                  </div>

                  <Button
                    type="submit"
                    className="w-full font-semibold h-11 mt-2 btn-primary"
                    disabled={loading}
                  >
                    {loading ? (
                      <>
                        <Loader2 size={16} className="animate-spin mr-2" />
                        Updating password...
                      </>
                    ) : (
                      "Reset Password"
                    )}
                  </Button>
                </form>

                <div className="mt-6 text-center">
                  <Link
                    to="/login"
                    className="text-sm text-muted-foreground hover:text-primary transition-colors flex items-center justify-center gap-1.5"
                  >
                    <ArrowLeft size={14} /> Back to Login
                  </Link>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
