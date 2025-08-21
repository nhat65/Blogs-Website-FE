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
import Select from "react-select"; // Import react-select
import { useFetch } from "@/hooks/useFetch";
import Dropzone from "react-dropzone";
import Editor from "@/components/Editor";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { RouteBlog } from "@/helpers/RouteName";

const AddBlog = () => {
  const navigate = useNavigate();
  const user = useSelector((state) => state.user);
  const {
    data: tagData,
    loading,
    error,
  } = useFetch(`${getEvn("VITE_API_BASE_URL")}/tags/`, {
    method: "get",
    credentials: "include",
  });

  const [filePreview, setPreview] = useState();
  const [file, setFile] = useState();
  const [publishOption, setPublishOption] = useState("publishNow");
  const [publishAt, setPublishAt] = useState("");

  const formSchema = z.object({
    tag: z.number().min(1, "Tag is required."),
    title: z.string().min(3, "Title must be at least 3 character long."),
    slug: z.string().min(3, "Slug must be at least 3 character long."),
    content: z.string().min(3, "Blog content must be at least 3 character long."),
  });

  const form = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
      tag: "",
      title: "",
      slug: "",
      content: "",
    },
  });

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

  async function onSubmit(values) {
    try {
      if (!file) {
        showToast("error", "Feature image required.");
        return;
      }

      const formData = new FormData();
      formData.append("image", file);
      formData.append("title", values.title);
      formData.append("slug", values.slug);
      formData.append("tagId", values.tag);
      formData.append("content", values.content);

      if (publishOption === "schedule") {
        if (!publishAt) {
          showToast("error", "Please select publish date/time");
          return;
        }
        formData.append("publishAt", publishAt);
      }

      const endpoint = publishOption === "schedule" 
        ? `${getEvn("VITE_API_BASE_URL")}/post/schedule` 
        : `${getEvn("VITE_API_BASE_URL")}/post/create`;

      const response = await fetch(endpoint, {
        method: "POST",
        credentials: "include",
        body: formData,
      });

      const data = await response.json();
      if (!response.ok) {
        return showToast("error", data.message);
      }

      form.reset();
      setFile();
      setPreview();
      setPublishAt("");
      setPublishOption("publishNow");
      navigate(RouteBlog);
      showToast("success", data.message);
    } catch (error) {
      showToast("error", error.message);
    }
  }

  const handleFileSelection = (files) => {
    const file = files[0];
    const preview = URL.createObjectURL(file);
    setFile(file);
    setPreview(preview);
  };

  // Prepare options for react-select
  const tagOptions = tagData?.data?.map((tag) => ({
    value: tag.id,
    label: tag.tag_name,
  })) || [];

  return (
    <div>
      <Card className="pt-5">
        <CardContent>
          <h1 className="mb-4 text-2xl font-bold">Add New Blog</h1>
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
                          options={tagOptions}
                          onChange={(selectedOption) => {
                            field.onChange(selectedOption ? selectedOption.value : "");
                          }}
                          value={tagOptions.find((option) => option.value === field.value) || null}
                          placeholder="Search and select a tag"
                          isLoading={loading}
                          isClearable
                          classNamePrefix="react-select"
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
                <span className="block mb-2">Publish Option</span>
                <div className="flex gap-4">
                  <label className="flex items-center gap-2">
                    <input
                      type="radio"
                      name="publishOption"
                      value="publishNow"
                      checked={publishOption === "publishNow"}
                      onChange={() => setPublishOption("publishNow")}
                      className="w-4 h-4"
                    />
                    Publish Now
                  </label>
                  <label className="flex items-center gap-2">
                    <input
                      type="radio"
                      name="publishOption"
                      value="schedule"
                      checked={publishOption === "schedule"}
                      onChange={() => setPublishOption("schedule")}
                      className="w-4 h-4"
                    />
                    Schedule
                  </label>
                </div>
              </div>
              {publishOption === "schedule" && (
                <div className="mb-3">
                  <FormLabel>Publish Date/Time</FormLabel>
                  <Input
                    type="datetime-local"
                    value={publishAt}
                    onChange={(e) => setPublishAt(e.target.value)}
                    min={new Date().toISOString().slice(0, 16)}
                  />
                </div>
              )}
              <div className="mb-3">
                <span className="block mb-2">Featured Image</span>
                <Dropzone
                  onDrop={(acceptedFiles) => handleFileSelection(acceptedFiles)}
                >
                  {({ getRootProps, getInputProps }) => (
                    <div {...getRootProps()}>
                      <input {...getInputProps()} />
                      <div className="flex items-center justify-center border-2 border-dashed rounded w-36 h-28">
                        {filePreview ? (
                          <img src={filePreview} alt="Preview" className="object-cover w-full h-full" />
                        ) : (
                          <span>Click to upload</span>
                        )}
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
                            initialData: "",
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

export default AddBlog;