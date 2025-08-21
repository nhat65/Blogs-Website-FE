import Comment from "@/components/Comment";
import CommentCount from "@/components/CommentCount";
import ReactionButtons from "@/components/ReactionButtons";
import Loading from "@/components/Loading";
import RelatedBlog from "@/components/RelatedBlog";
import { Avatar } from "@/components/ui/avatar";
import { getEvn } from "@/helpers/getEnv";
import { useFetch } from "@/hooks/useFetch";
import { AvatarImage } from "@radix-ui/react-avatar";
import moment from "moment";
import React, { useState, useCallback } from "react";
import { useParams } from "react-router-dom";
import DOMPurify from 'dompurify';
import usericon from '@/assets/images/user.png'

const SingleBlogDetails = () => {  
  const { tagSlug, postSlug } = useParams();

  const { data, loading, error } = useFetch(
    `${getEvn("VITE_API_BASE_URL")}/post/detail/${postSlug}`,
    {
      method: "get",
      credentials: "include",
    },
    [tagSlug, postSlug]
  );

  const [commentCount, setCommentCount] = useState(null); // State để theo dõi số lượng comment

  // Callback để cập nhật số lượng comment
  const handleCommentCreated = useCallback(async () => {
    const response = await fetch(
      `${getEvn("VITE_API_BASE_URL")}/comment/count/${data?.data?.id}`,
      {
        method: "get",
        credentials: "include",
      }
    );
    const countData = await response.json();
    setCommentCount(countData.count);
  }, [data?.data?.id]);

  if (loading) return <Loading />;
  if (error) return <div>Error loading blog post</div>;
  if (!data?.data) return <div>Post not found</div>;

  const post = data.data;

  return (
    <div className="flex flex-wrap justify-between gap-20 md:flex-nowrap">
      <div className="border rounded md:w-[70%] w-full p-5">
        <h1 className="mb-5 text-2xl font-bold">{post.title}</h1>
        <div className="flex items-center justify-between">
          <div className="flex items-center justify-between gap-5">
            <Avatar>
              <AvatarImage
                src={
                  post.avatar_url
                    ? `${getEvn("VITE_API_BASE_URL")}${post.avatar_url}`
                    : usericon
                }
                alt={post.full_name}
              />
            </Avatar>
            <div>
              <p className="font-bold">{post.full_name}</p>
              <p>
                Date: {moment(post.published_at).format("DD-MM-YYYY HH:mm")}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-5">
            <ReactionButtons blogid={post.id} />
            <div className="flex items-center gap-1">
              <CommentCount
                props={{ blogid: post.id, count: commentCount }} // Truyền count từ state
              />
            </div>
          </div>
        </div>
        <div className="my-5">
          <img
            src={`${getEvn("VITE_API_BASE_URL")}${post.image_url}`}
            className="w-full h-auto rounded"
            alt={post.title}
          />
        </div>
        <div className="prose max-w-none">
          <div
            dangerouslySetInnerHTML={{
              __html: DOMPurify.sanitize(
                post.content || "No content available"
              ),
            }}
          />
        </div>

        <div className="pt-5 mt-5 border-t">
          <Comment
            props={{ blogid: post.id, onCommentCreated: handleCommentCreated }} // Truyền callback
          />
        </div>
      </div>

      {/* <div className="border rounded md:w-[30%] w-full p-5">
        <RelatedBlog
          props={{
            category: {
              _id: post.tag_id,
              name: post.tag_name,
            },
            currentBlog: post.id,
          }}
        />
      </div> */}
    </div>
  );
};

export default SingleBlogDetails;
