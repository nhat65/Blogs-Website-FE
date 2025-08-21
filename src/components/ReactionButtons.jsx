import { getEvn } from "@/helpers/getEnv";
import { showToast } from "@/helpers/showToast";
import { useFetch } from "@/hooks/useFetch";
import React, { useEffect, useState } from "react";
import {
  FaRegHeart,
  FaHeart,
  FaRegThumbsDown,
  FaThumbsDown,
} from "react-icons/fa";
import { useSelector } from "react-redux";

const ReactionButtons = ({ blogid }) => {
  const [reactions, setReactions] = useState({
    likes: 0,
    dislikes: 0,
    userReaction: null, // null | 'like' | 'dislike'
  });
  const user = useSelector((state) => state.user);

  // Lấy dữ liệu reaction với refetch
  const {
    data: reactionData,
    loading,
    error,
    refetch, // Đảm bảo refetch là hàm từ useFetch
  } = useFetch(
    `${getEvn("VITE_API_BASE_URL")}/post/getReaction/${blogid}/${
      user?.isLoggedIn ? user.user.userId : undefined
    }`,
    { credentials: "include" },
    [blogid, user?.isLoggedIn, user?.user?.userId] // Thêm dependency để refetch khi user thay đổi
  );

  useEffect(() => {
    if (reactionData) {
      setReactions({
        likes: reactionData.data.likes || 0,
        dislikes: reactionData.data.dislikes || 0,
        userReaction: reactionData.data.userReaction || null,
      });
    } else if (error) {
      console.error("Error fetching reactions:", error);
    }
  }, [reactionData, error]);

  const handleReaction = async (type) => {
  try {
    if (!user?.isLoggedIn) {
      return showToast("error", "Please login to react");
    }

    const response = await fetch(
      `${getEvn("VITE_API_BASE_URL")}/reaction/choose`,
      {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          postId: blogid,
          userId: user.user.userId,
          reactionType: type,
        }),
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(errorText || "Failed to react");
    }

    // Làm mới dữ liệu bằng cách gọi lại API
    const newReactionData = await fetch(
      `${getEvn("VITE_API_BASE_URL")}/post/getReaction/${blogid}/${
        user?.isLoggedIn ? user.user.userId : undefined
      }`,
      { credentials: "include" }
    ).then((res) => res.json());

    setReactions({
      likes: newReactionData.data.likes || 0,
      dislikes: newReactionData.data.dislikes || 0,
      userReaction: newReactionData.data.userReaction || null,
    });
  } catch (error) {
    showToast("error", error.message);
  }
};

  return (
    <div className="flex items-center gap-4">
      {/* Like Button */}
      <button
        onClick={() => handleReaction("like")}
        className={`flex items-center gap-1 ${
          reactions.userReaction === "like" ? "text-red-500" : ""
        }`}
        disabled={loading}
      >
        {reactions.userReaction === "like" ? <FaHeart /> : <FaRegHeart />}
        <span>{reactions.likes}</span>
      </button>

      {/* Dislike Button */}
      <button
        onClick={() => handleReaction("dislike")}
        className={`flex items-center gap-1 ${
          reactions.userReaction === "dislike" ? "text-blue-500" : ""
        }`}
        disabled={loading}
      >
        {reactions.userReaction === "dislike" ? (
          <FaThumbsDown />
        ) : (
          <FaRegThumbsDown />
        )}
        <span>{reactions.dislikes}</span>
      </button>
    </div>
  );
};

export default ReactionButtons;