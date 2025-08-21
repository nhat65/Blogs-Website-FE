import { Avatar, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent } from "@/components/ui/card";
import React, { useEffect, useState } from "react";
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
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { getEvn } from "@/helpers/getEnv";
import { showToast } from "@/helpers/showToast";
import { useDispatch, useSelector } from "react-redux";
import { useForm } from "react-hook-form";
import { Textarea } from "@/components/ui/textarea";
import axios from "axios";
import Loading from "@/components/Loading";
import { IoCameraOutline } from "react-icons/io5";
import Dropzone from "react-dropzone";
import { setUser } from "@/redux/user/user.slice";
import usericon from "@/assets/images/user.png";

const Profile = () => {
  const [filePreview, setPreview] = useState(null);
  const [file, setFile] = useState(null);
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showChangePasswordForm, setShowChangePasswordForm] = useState(false);
  const user = useSelector((state) => state.user);
  const dispatch = useDispatch();

  // Danh sách quốc gia mẫu
  const countries = [
    { value: "us", label: "United States" },
    { value: "vn", label: "Vietnam" },
    { value: "uk", label: "United Kingdom" },
    { value: "fr", label: "France" },
    { value: "jp", label: "Japan" },
    { value: "cn", label: "China" },
    { value: "kr", label: "South Korea" },
    { value: "de", label: "Germany" },
    { value: "it", label: "Italy" },
    { value: "es", label: "Spain" },
    { value: "ca", label: "Canada" },
    { value: "au", label: "Australia" },
    { value: "in", label: "India" },
    { value: "br", label: "Brazil" },
    { value: "mx", label: "Mexico" },
    { value: "ru", label: "Russia" },
    { value: "id", label: "Indonesia" },
    { value: "th", label: "Thailand" },
    { value: "my", label: "Malaysia" },
    { value: "sg", label: "Singapore" },
    { value: "ph", label: "Philippines" },
    { value: "sa", label: "Saudi Arabia" },
    { value: "ae", label: "United Arab Emirates" },
    { value: "eg", label: "Egypt" },
    { value: "ke", label: "Kenya" },
    { value: "za", label: "South Africa" },
    { value: "ng", label: "Nigeria" },
    { value: "tr", label: "Turkey" },
    { value: "nl", label: "Netherlands" },
    { value: "se", label: "Sweden" },
    { value: "ch", label: "Switzerland" },
    { value: "no", label: "Norway" },
    { value: "dk", label: "Denmark" },
    { value: "pl", label: "Poland" },
    { value: "ar", label: "Argentina" },
    { value: "cl", label: "Chile" },
    { value: "co", label: "Colombia" },
  ];

  // Form cho profile (name, bio, password)
  const formSchema = z.object({
    fullName: z.string().min(3, "Name must be at least 3 characters long."),
    bio: z.string().min(3, "Bio must be at least 3 characters long."),
    country: z.string().min(1, "Please select a country."),
    image: z.any().optional(), // Thêm trường image, cho phép null
    password: z.string().optional(), // Không bắt buộc
  });

  const profileForm = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
      fullName: "",
      bio: "",
      country: "",
      image: null, // Khởi tạo giá trị mặc định cho image
    },
  });

  // Form cho thay đổi mật khẩu
  const changePasswordSchema = z
    .object({
      currentPassword: z.string().min(1, "Current password is required"),
      newPassword: z
        .string()
        .min(6, "New password must be at least 6 characters long"),
      confirmPassword: z
        .string()
        .min(6, "Confirm password must be at least 6 characters long"),
    })
    .refine((data) => data.newPassword === data.confirmPassword, {
      message: "Passwords do not match",
      path: ["confirmPassword"],
    });

  const changePasswordForm = useForm({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
  });

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        setLoading(true);
        const response = await axios.get(
          `${getEvn("VITE_API_BASE_URL")}/user/me`,
          {
            withCredentials: true,
          }
        );
        setUserData(response.data);
      } catch (err) {
        setError(err.message || "Failed to fetch user data");
        console.error("Fetch error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchUserData();
  }, []);

  useEffect(() => {
    if (userData && userData.success && userData.data) {
      profileForm.reset({
        fullName: userData.data.full_name || "",
        bio: userData.data.bio || "",
        country: userData.data.country || "",
        image: null, // Không cần reset image vì nó được quản lý riêng
      });
      if (userData?.data?.avatar_url) {
        setPreview(
          `${getEvn("VITE_API_BASE_URL")}${userData?.data?.avatar_url}`
        );
      } else {
        setPreview(usericon);
      }
    }
  }, [userData, profileForm]);

  async function onProfileSubmit(values) {
    try {
      const formData = new FormData();
      formData.append("fullName", values.fullName);
      formData.append("bio", values.bio || "");
      if (file) {
        formData.append("image", file);
      }
      formData.append("country", values.country);

      for (let [key, value] of formData.entries()) {
        console.log(`${key}:`, value);
      }

      const response = await fetch(
        `${getEvn("VITE_API_BASE_URL")}/user/update/${userData?.data?.id}`,
        {
          method: "POST",
          body: formData,
          credentials: "include",
        }
      );
      const data = await response.json();

      if (!data.status) {
        throw new Error(data.message || "Failed to update profile");
      }

      dispatch(setUser(data.user));
      showToast("success", data.message);
      setFile(null); // Reset file sau khi submit thành công
    } catch (error) {
      console.error("Error:", error);
      showToast("error", error.message || "Failed to update profile");
    }
  }

  async function onChangePasswordSubmit(values) {
    try {
      const response = await axios.post(
        `${getEvn("VITE_API_BASE_URL")}/user/changePassword`,
        {
          currentPassword: values.currentPassword,
          newPassword: values.newPassword,
          confirmPassword: values.confirmPassword,
        },
        { withCredentials: true }
      );
      const data = response.data;

      if (!data.success) {
        throw new Error(data.message || "Failed to change password");
      }

      setShowChangePasswordForm(false);
      changePasswordForm.reset();
      showToast("success", data.message);
    } catch (error) {
      console.error("Error:", error);
      showToast("error", error.message || "Failed to change password");
    }
  }

  const handleFileSelection = (files) => {
    const selectedFile = files[0];
    if (selectedFile) {
      const preview = URL.createObjectURL(selectedFile);
      setFile(selectedFile);
      setPreview(preview);
      profileForm.setValue("image", selectedFile); // Cập nhật giá trị image trong form
    }
  };

  if (loading) return <Loading />;
  if (error) return <div>Error loading profile: {error}</div>;

  return (
    <Card className="max-w-screen-md mx-auto">
      <CardContent>
        <div>
          <Form {...profileForm}>
            <form onSubmit={profileForm.handleSubmit(onProfileSubmit)}>
              <div className="flex items-center justify-center mb-3">
                <FormField
                  control={profileForm.control}
                  name="image"
                  render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <Dropzone onDrop={handleFileSelection}>
                          {({ getRootProps, getInputProps }) => (
                            <div {...getRootProps()}>
                              <input {...getInputProps()} />
                              <Avatar className="relative mt-6 w-28 h-28 group">
                                <AvatarImage
                                  src={filePreview || usericon}
                                  alt="Profile"
                                />
                                <div className="absolute z-50 items-center justify-center hidden w-full h-full -translate-x-1/2 -translate-y-1/2 bg-black border-2 rounded-full cursor-pointer top-1/2 left-1/2 bg-opacity-20 border-violet-500 group-hover:flex">
                                  <IoCameraOutline color="#7c3aed" />
                                </div>
                              </Avatar>
                            </div>
                          )}
                        </Dropzone>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <div className="mb-3">
                <FormField
                  control={profileForm.control}
                  name="fullName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Name</FormLabel>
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
                  control={profileForm.control}
                  name="bio"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Bio</FormLabel>
                      <FormControl>
                        <Textarea placeholder="Enter bio" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <div className="mb-3">
                <FormField
                  control={profileForm.control}
                  name="country"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Country</FormLabel>
                      <FormControl>
                        <select
                          {...field}
                          className="w-full p-2 border rounded"
                          value={field.value || ""}
                          onChange={(e) => field.onChange(e.target.value)}
                        >
                          <option value="">Select a country</option>
                          {countries.map((country) => (
                            <option key={country.value} value={country.label}>
                              {country.label}
                            </option>
                          ))}
                        </select>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <Button type="submit" className="w-full mb-4">
                Save Changes
              </Button>
              <Button
                type="button"
                variant="outline"
                className="w-full"
                onClick={() => setShowChangePasswordForm(true)}
              >
                Change Password
              </Button>
            </form>
          </Form>

          {showChangePasswordForm && (
            <div className="mt-4">
              <Form {...changePasswordForm}>
                <form
                  onSubmit={changePasswordForm.handleSubmit(
                    onChangePasswordSubmit
                  )}
                >
                  <div className="mb-3">
                    <FormField
                      control={changePasswordForm.control}
                      name="currentPassword"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Current Password</FormLabel>
                          <FormControl>
                            <Input
                              type="password"
                              placeholder="Enter current password"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <div className="mb-3">
                    <FormField
                      control={changePasswordForm.control}
                      name="newPassword"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>New Password</FormLabel>
                          <FormControl>
                            <Input
                              type="password"
                              placeholder="Enter new password"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <div className="mb-3">
                    <FormField
                      control={changePasswordForm.control}
                      name="confirmPassword"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Confirm Password</FormLabel>
                          <FormControl>
                            <Input
                              type="password"
                              placeholder="Confirm new password"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <div className="flex gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => {
                        setShowChangePasswordForm(false);
                        changePasswordForm.reset();
                      }}
                    >
                      Cancel
                    </Button>
                    <Button type="submit">Save Changes</Button>
                  </div>
                </form>
              </Form>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default Profile;
