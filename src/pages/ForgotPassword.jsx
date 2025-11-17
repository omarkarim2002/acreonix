import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Loader2, Building2, AlertCircle, CheckCircle } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext.jsx';
import { Link } from 'react-router-dom';

export default function ForgotPassword() {
    const { forgotPassword } = useAuth();
    const [email, setEmail] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState(false);
    const [resetToken, setResetToken] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        setError('');
        setSuccess(false);

        try {
            const response = await forgotPassword({ email });
            setSuccess(true);
            // In development, the token is returned for testing
            if (response?.token) {
                setResetToken(response.token);
            }
        } catch (err) {
            console.error('Forgot password error:', err);
            setError(err?.data?.error || err?.message || 'Failed to send reset link. Please try again.');
        }
        setIsLoading(false);
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
            <Card className="w-full max-w-md">
                <CardHeader className="text-center">
                    <div className="flex items-center justify-center gap-2 mb-4">
                        <Building2 className="w-8 h-8 text-blue-600" />
                        <CardTitle className="text-2xl font-bold text-slate-800">Forgot Password</CardTitle>
                    </div>
                    <p className="text-slate-600">Enter your email to receive a password reset link</p>
                </CardHeader>
                <CardContent>
                    {success ? (
                        <div className="space-y-4">
                            <Alert className="border-green-200 bg-green-50">
                                <CheckCircle className="h-4 w-4 text-green-600" />
                                <AlertDescription className="text-green-800">
                                    If an account exists with that email, a password reset link has been sent.
                                </AlertDescription>
                            </Alert>
                            {resetToken && (
                                <Alert className="border-yellow-200 bg-yellow-50">
                                    <AlertDescription className="text-yellow-800 text-xs">
                                        <strong>Development Mode:</strong> Use this token on the reset password page:
                                        <div className="mt-2 p-2 bg-white rounded font-mono text-xs break-all">
                                            {resetToken}
                                        </div>
                                    </AlertDescription>
                                </Alert>
                            )}
                            <div className="text-center space-y-2">
                                <Link to="/EmployeeLogin">
                                    <Button className="w-full bg-blue-600 hover:bg-blue-700">
                                        Back to Login
                                    </Button>
                                </Link>
                                {resetToken && (
                                    <Link to={`/ResetPassword?token=${resetToken}`}>
                                        <Button variant="outline" className="w-full">
                                            Go to Reset Password (Dev)
                                        </Button>
                                    </Link>
                                )}
                            </div>
                        </div>
                    ) : (
                        <form onSubmit={handleSubmit} className="space-y-4">
                            {error && (
                                <Alert variant="destructive">
                                    <AlertCircle className="h-4 w-4" />
                                    <AlertDescription>{error}</AlertDescription>
                                </Alert>
                            )}
                            
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-slate-700">Email</label>
                                <Input
                                    type="email"
                                    placeholder="Enter your email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                />
                            </div>

                            <Button 
                                type="submit" 
                                className="w-full bg-blue-600 hover:bg-blue-700"
                                disabled={isLoading}
                            >
                                {isLoading ? (
                                    <>
                                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                        Sending...
                                    </>
                                ) : (
                                    'Send Reset Link'
                                )}
                            </Button>

                            <div className="text-center">
                                <Link to="/EmployeeLogin" className="text-sm text-blue-600 hover:underline">
                                    Back to Login
                                </Link>
                            </div>
                        </form>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
