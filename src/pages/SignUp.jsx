import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import React from 'react';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Card } from '@/components/ui/card';
import { RouteSignIn, RouteProfileSetup } from '@/helpers/RouteName'; // Thêm RouteProfileSetup
import { Link, useNavigate } from 'react-router-dom';
import { getEvn } from '@/helpers/getEnv';
import { showToast } from '@/helpers/showToast';

const SignUp = () => {
  const navigate = useNavigate();

  const formSchema = z.object({
    username: z.string().min(3, 'Name must be at least 3 characters long.'),
    email: z.string().email(),
    password: z.string().min(8, 'Password must be at least 8 characters long'),
    confirmPassword: z.string().refine((data) => data === form.getValues('password'), {
      message: 'Password and confirm password should be the same.',
    }),
  });

  const form = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
      username: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
  });

  async function onSubmit(values) {
    try {
      const response = await fetch(`${getEvn('VITE_API_BASE_URL')}/auth/register`, {
        method: 'post',
        headers: { 'Content-type': 'application/json' },
        body: JSON.stringify(values),
      });
      const data = await response.json();
      if (!response.ok) {
        return showToast('error', data.message);
      }

      // Lưu token hoặc userId tạm thời (nếu server trả về)
      localStorage.setItem('tempUserId', data.userId || data.id); // Giả sử server trả về userId
      navigate(RouteSignIn);
      showToast('success', 'Registration successful!');
    } catch (error) {
      showToast('error', error.message || 'Failed to register');
    }
  }

  return (
    <div className="flex items-center justify-center w-screen h-screen">
      <Card className="w-[400px] p-5">
        <h1 className="mb-5 text-2xl font-bold text-center">Create Your Account</h1>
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
                      <Input placeholder="Enter your name" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <div className="mb-3">
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email</FormLabel>
                    <FormControl>
                      <Input placeholder="Enter your email address" {...field} />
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
            <div className="mb-3">
              <FormField
                control={form.control}
                name="confirmPassword"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Confirm Password</FormLabel>
                    <FormControl>
                      <Input type="password" placeholder="Enter password again" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <div className="mt-5">
              <Button type="submit" className="w-full">
                Sign Up
              </Button>
              <div className="flex items-center justify-center gap-2 mt-5 text-sm">
                <p>Already have account?</p>
                <Link className="text-blue-500 hover:underline" to={RouteSignIn}>
                  Sign In
                </Link>
              </div>
            </div>
          </form>
        </Form>
      </Card>
    </div>
  );
};

export default SignUp;