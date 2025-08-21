import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import React from "react";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Card } from "@/components/ui/card";
import { useNavigate } from "react-router-dom";
import { RouteIndex, RouteSignIn } from "@/helpers/RouteName";
import { getEvn } from "@/helpers/getEnv";
import { showToast } from "@/helpers/showToast";
import countryList from "country-list";
import { Link } from "react-router-dom";
const countries = countryList
  .getData()
  .map((c) => ({ code: c.code, name: c.name }));
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"; // Giả sử đã thêm từ shadcn/ui

const ProfileSetup = () => {
  const navigate = useNavigate();

  const formSchema = z.object({
    fullName: z
      .string()
      .min(2, "Full name must be at least 2 characters long."),
    bio: z.string().max(500, "Bio must not exceed 500 characters").optional(),
    image: z.any().optional(), // Validation cho file ảnh
    country: z.string().min(2, "Please select a country."),
  });

  const form = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
      fullName: "",
      bio: "",
      image: null,
      country: "", // Giá trị mặc định là rỗng
    },
  });

  async function onSubmit(values) {
    try {
      const formData = new FormData();
      formData.append("fullName", values.fullName);
      formData.append("bio", values.bio || "");
      if (values.image) formData.append("image", values.image);
      formData.append("country", values.country);

      const response = await fetch(
        `${getEvn("VITE_API_BASE_URL")}/user/create`,
        {
          method: "post",
          body: formData,
          credentials: "include",
        }
      );
      const data = await response.json();
      if (!response.ok) {
        return showToast("error", data.message);
      }

      localStorage.removeItem("tempUserId"); // Xóa sau khi hoàn tất
      navigate(RouteIndex);
      showToast("success", "Profile setup completed!");
    } catch (error) {
      showToast("error", error.message || "Failed to setup profile");
    }
  }

  return (
    <div className="flex items-center justify-center w-screen h-screen">
      <Card className="w-[400px] p-5">
        <h1 className="mb-5 text-2xl font-bold text-center">
          Set Up Your Profile
        </h1>
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            encType="multipart/form-data"
          >
            <div className="mb-3">
              <FormField
                control={form.control}
                name="fullName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Full Name</FormLabel>
                    <FormControl>
                      <Input placeholder="Enter your full name" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <div className="mb-3">
              <FormField
                control={form.control}
                name="bio"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Bio</FormLabel>
                    <FormControl>
                      <Input placeholder="Tell us about yourself" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <div className="mb-3">
              <FormField
                control={form.control}
                name="image"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Profile Image</FormLabel>
                    <FormControl>
                      <Input
                        type="file"
                        accept="image/*"
                        onChange={(e) => field.onChange(e.target.files?.[0])}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <div className="mb-3">
              <FormField
                control={form.control}
                name="country"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Country</FormLabel>
                    <FormControl>
                      <Select
                        onValueChange={field.onChange}
                        value={field.value}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select a country" />
                        </SelectTrigger>
                        <SelectContent>
                          {countries.map((country) => (
                            <SelectItem key={country.code} value={country.name}>
                              {country.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <div className="mt-5">
              <Button type="submit" className="w-full">
                Save Profile
              </Button>
              <div className="flex items-center justify-center gap-2 mt-5 text-sm">
                <p>Already set up?</p>
                <Link
                  className="text-blue-500 hover:underline"
                  to={RouteSignIn}
                >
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

export default ProfileSetup;
