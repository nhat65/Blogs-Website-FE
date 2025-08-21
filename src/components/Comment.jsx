import React, { useState, useCallback } from "react";
import { FaComments } from "react-icons/fa";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { showToast } from "@/helpers/showToast";
import { getEvn } from "@/helpers/getEnv";
import { Button } from "./ui/button";
import { Textarea } from "./ui/textarea";
import { useSelector } from "react-redux";
import { RouteSignIn } from "@/helpers/RouteName";
import CommentList from "./CommentList";
import { Link } from "react-router-dom";
import axios from "axios";

const Comment = ({ props }) => {
  const [newComment, setNewComment] = useState(null); // Lưu dữ liệu mới từ API
  const user = useSelector((state) => state.user);

  const formSchema = z.object({
    content: z.string().min(1, "Comment must be at least 1 character long."),
  });

  const form = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
      content: "",
    },
  });

  // Hàm callback để thông báo cập nhật comment
  const handleCommentUpdate = useCallback((updateCommentList) => {
    updateCommentList();
  }, []);

  async function onSubmit(values) {
    try {
      const newValues = { ...values, postId: props.blogid };
      const response = await fetch(
        `${getEvn("VITE_API_BASE_URL")}/comment/create`,
        {
          method: "post",
          credentials: "include",
          headers: { "Content-type": "application/json" },
          body: JSON.stringify(newValues),
        }
      );
      const data = await response.json();
      if (!response.ok)
        throw new Error(data.message || "Failed to create comment");
      // Fetch lại toàn bộ comment sau khi tạo thành công
      const commentsResponse = await axios.get(
        `${getEvn("VITE_API_BASE_URL")}/post/getComments/${props.blogid}`,
        {
          withCredentials: true,
        }
      );
      setNewComment(commentsResponse.data); // Cập nhật với dữ liệu mới từ API
      handleCommentUpdate(() => {});
      if (props.onCommentCreated) {
        props.onCommentCreated(); // Gọi callback để cập nhật số lượng comment
      }
      form.reset();
      showToast("success", data.message);
    } catch (error) {
      console.error("Error:", error); // Debug: Hiển thị lỗi chi tiết
      showToast("error", error.message);
    }
  }

  return (
    <div>
      <h4 className="flex items-center gap-2 text-2xl font-bold">
        <FaComments className="text-violet-500" /> Comment
      </h4>

      {user && user.isLoggedIn ? (
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <div className="mb-3">
              <FormField
                control={form.control}
                name="content"
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <Textarea
                        placeholder="Type your comment..."
                        {...field}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" && !e.shiftKey) {
                            e.preventDefault(); // Chặn xuống dòng
                            form.handleSubmit(onSubmit)(); // Gọi hàm submit form
                          }
                        }}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <Button type="submit">Submit</Button>
          </form>
        </Form>
      ) : (
        <Button asChild>
          <Link to={RouteSignIn}>Sign In</Link>
        </Button>
      )}

      <div className="mt-5">
        <CommentList
          props={{
            blogid: props.blogid,
            newComment,
            updateCommentList: handleCommentUpdate,
          }}
        />
      </div>
    </div>
  );
};

export default Comment;
