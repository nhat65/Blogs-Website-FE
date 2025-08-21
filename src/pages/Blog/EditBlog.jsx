import React, { useEffect, useState } from "react";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import slugify from "slugify";
import { showToast } from "@/helpers/showToast";
import { getEvn } from "@/helpers/getEnv";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import axios from "axios";
import Dropzone from "react-dropzone";
import Editor from "@/components/Editor";
import { useSelector } from "react-redux";
import { useNavigate, useParams } from "react-router-dom";
import { RouteBlog } from "@/helpers/RouteName";
import { decode } from "entities";
import Loading from "@/components/Loading";

const EditBlog = () => {
  const { blogid } = useParams();
  const navigate = useNavigate();
  const user = useSelector((state) => state.user);

  const [filePreview, setPreview] = useState(null);
  const [file, setFile] = useState(null);
  const [blogData, setBlogData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [categoryData, setCategoryData] = useState(null);
  const [categoryLoading, setCategoryLoading] = useState(true);

  // Fetch blog data
  useEffect(() => {
    const fetchBlogData = async () => {
      try {
        setLoading(true);
        const response = await axios.get(
          `${getEvn("VITE_API_BASE_URL")}/post/updateDetail/${blogid}`,
          { withCredentials: true }
        );
        setBlogData(response.data);
      } catch (err) {
        setError(err.message || "Failed to fetch blog data");
        console.error("Blog fetch error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchBlogData();
  }, [blogid]);

  // Fetch categories
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        setCategoryLoading(true);
        const response = await axios.get(
          `${getEvn("VITE_API_BASE_URL")}/tags/`,
          { withCredentials: true }
        );
        setCategoryData(response.data);
      } catch (err) {
        console.error("Category fetch error:", err);
      } finally {
        setCategoryLoading(false);
      }
    };
    fetchCategories();
  }, []);

  const formSchema = z.object({
    tag: z.string().min(1, "Please select a tag"),
    title: z.string().min(3, "Title must be at least 3 characters long"),
    slug: z.string().min(3, "Slug must be at least 3 characters long"),
    content: z.string().min(3, "Content must be at least 3 characters long"),
    image: z.any().optional(),
  });

  const form = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
      tag: "",
      title: "",
      slug: "",
      content: "",
      image: null,
    },
  });

  // Set form values when data is loaded
  useEffect(() => {
    if (blogData?.data) {
      form.reset({
        tag: blogData.data.tag_id || "",
        title: blogData.data.title || "",
        slug: blogData.data.slug || "",
        content: decode(blogData.data.content) || "",
        image: null,
      });

      if (blogData.data.image_url) {
        setPreview(`${getEvn("VITE_API_BASE_URL")}${blogData.data.image_url}`);
      }
    }
  }, [blogData, form]);

  const handleEditorData = (event, editor) => {
    const data = editor.getData();
    form.setValue("content", data);
  };

  const blogTitle = form.watch("title");

  useEffect(() => {
    if (blogTitle) {
      const slug = slugify(blogTitle, { lower: true });
      form.setValue("slug", slug);
    }
  }, [blogTitle]);

  const handleFileSelection = (files) => {
    const selectedFile = files[0];
    if (selectedFile) {
      const preview = URL.createObjectURL(selectedFile);
      setFile(selectedFile);
      setPreview(preview);
      form.setValue("image", selectedFile);
    }
  };

  async function onSubmit(values) {
    try {
      const formData = new FormData();
      formData.append("title", values.title);
      formData.append("slug", values.slug);
      formData.append("tagId", values.tag);
      formData.append("content", values.content);
      if (file) formData.append("image", file);

      const response = await axios.post(
        `${getEvn("VITE_API_BASE_URL")}/post/update/${blogid}`,
        formData,
        { withCredentials: true }
      );

      if (!response.data.success) {
        throw new Error(response.data.message || "Failed to update blog");
      }

      navigate(RouteBlog);
      showToast("success", response.data.message);
    } catch (error) {
      console.error("Error:", error);
      showToast("error", error.message || "Failed to update blog");
    }
  }

  if (loading || categoryLoading) return <Loading />;
  if (error) return <div>Error: {error}</div>;

  return (
    <div>
      <Card className="pt-5">
        <CardContent>
          <h1 className="mb-4 text-2xl font-bold">Edit Blog</h1>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)}>
              <div className="mb-3">
                <FormField
                  control={form.control}
                  name="tag"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Tag</FormLabel>
                      <FormControl>
                        <Select
                          onValueChange={field.onChange}
                          value={field.value}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select a tag" />
                          </SelectTrigger>
                          <SelectContent>
                            {categoryData?.data?.map((category) => (
                              <SelectItem key={category.id} value={category.id}>
                                {category.tag_name}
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
              <div className="mb-3">
                <FormField
                  control={form.control}
                  name="title"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Title</FormLabel>
                      <FormControl>
                        <Input placeholder="Enter blog title" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <div className="mb-3">
                <FormField
                  control={form.control}
                  name="slug"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Slug</FormLabel>
                      <FormControl>
                        <Input placeholder="Slug" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <div className="mb-3">
                <span className="block mb-2">Featured Image</span>
                <Dropzone onDrop={handleFileSelection}>
                  {({ getRootProps, getInputProps }) => (
                    <div {...getRootProps()}>
                      <input {...getInputProps()} />
                      <div className="flex items-center justify-center border-2 border-dashed rounded w-36 h-28">
                        <img 
                          src={filePreview || `${getEvn("VITE_API_BASE_URL")}${blogData?.data?.image_url}`} 
                          alt="Preview" 
                        />
                      </div>
                    </div>
                  )}
                </Dropzone>
              </div>
              <div className="mb-3">
                <FormField
                  control={form.control}
                  name="content"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Blog Content</FormLabel>
                      <FormControl>
                        <Editor
                          props={{
                            initialData: field.value,
                            onChange: handleEditorData,
                          }}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <Button type="submit" className="w-full">
                Submit
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
};

export default EditBlog;