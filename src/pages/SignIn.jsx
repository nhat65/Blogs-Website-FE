import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import React from 'react';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Card } from '@/components/ui/card';
import { RouteIndex, RouteSignUp, RouteProfileSetup, RouteAppealAccount } from '@/helpers/RouteName';
import { Link, useNavigate } from 'react-router-dom';
import { showToast } from '@/helpers/showToast';
import { getEvn } from '@/helpers/getEnv';
import { useDispatch } from 'react-redux';
import { setUser } from '@/redux/user/user.slice';
import GoogleLogin from '@/components/GoogleLogin';
import logo from '@/assets/images/logo-white.png';

const SignIn = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const formSchema = z.object({
    username: z.string().min(3, 'Username must be at least 3 characters'),
    password: z.string().min(3, 'Password field required.'),
  });

  const form = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
      username: '',
      password: '',
    },
  });

  async function onSubmit(values) {
    try {
      const response = await fetch(`${getEvn('VITE_API_BASE_URL')}/auth/login`, {
        method: 'post',
        headers: { 'Content-type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(values),
      });
      const data = await response.json();
      
      if (!response.ok) {
        return showToast('error', data.message);
      }

      // Check if account is locked
      if (data.user?.status === 'locked') {
        showToast('error', 'Your account has been locked. Redirecting to appeal form.');
        // navigate(RouteAppealAccount);
        return;
      }

      dispatch(setUser(data.user));

      // Check userId for navigation
      if (data.user?.userId) {
        navigate(RouteIndex);
      } else {
        navigate(RouteProfileSetup);
      }
      showToast('success', data.message);
    } catch (error) {
      showToast('error', error.message || 'Failed to sign in');
    }
  }

  return (
    <div className="flex items-center justify-center w-screen h-screen">
      <Card className="w-[400px] p-5">
        <div className="flex items-center justify-center mb-2">
          <Link to={RouteIndex}>
            <img src={logo} alt="Logo" />
          </Link>
        </div>
        <h1 className="mb-5 text-2xl font-bold text-center">Login Into Account</h1>
        <div className="">
          {/* <GoogleLogin /> */}
          <div className="flex items-center justify-center my-5 border">
            <span className="absolute text-sm bg-white">Or</span>
          </div>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <div className="mb-3">
              <FormField
                control={form.control}
                name="username"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Username</FormLabel>
                    <FormControl>
                      <Input placeholder="Enter your username" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <div className="mb-3">
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Password</FormLabel>
                    <FormControl>
                      <Input type="password" placeholder="Enter your password" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="mt-5">
              <Button type="submit" className="w-full">
                Sign In
              </Button>
              <div className="flex items-center justify-center gap-2 mt-5 text-sm">
                <p>Don't have account?</p>
                <Link className="text-blue-500 hover:underline" to={RouteSignUp}>
                  Sign Up
                </Link>
              </div>
            </div>
          </form>
        </Form>
      </Card>
    </div>
  );
};

export default SignIn;