import { getEvn } from "@/helpers/getEnv";
import React, { useEffect, useState, useCallback } from "react";
import { Avatar } from "./ui/avatar";
import { AvatarImage } from "@radix-ui/react-avatar";
import usericon from "@/assets/images/user.png";
import moment from "moment";
import { useSelector } from "react-redux";
import axios from "axios";
import { useFetch } from "@/hooks/useFetch";
import { FaEllipsisV } from "react-icons/fa";
import { Textarea } from "./ui/textarea";
import { Button } from "./ui/button";

const CommentList = ({ props }) => {
  const user = useSelector((state) => state.user);
  const { blogid, newComment, updateCommentList } = props;

  const [commentData, setCommentData] = useState(newComment || null);
  const [replyData, setReplyData] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showMenu, setShowMenu] = useState(null); // State để kiểm soát menu dropdown
  const [editComment, setEditComment] = useState(null); // State để lưu comment đang chỉnh sửa
  const [editContent, setEditContent] = useState(""); // State để lưu nội dung chỉnh sửa
  const [showReplyForm, setShowReplyForm] = useState(null); // State để kiểm soát form reply
  const [replyContent, setReplyContent] = useState(""); // State để lưu nội dung reply

  const [showReplyMenu, setShowReplyMenu] = useState(null); // State để kiểm soát menu dropdown của reply
  const [editReply, setEditReply] = useState(null); // State để lưu reply đang chỉnh sửa
  const [editReplyContent, setEditReplyContent] = useState(""); // State để lưu nội dung chỉnh sửa reply

  // Sử dụng useFetch để lấy số lượng comment
  const {
    data: countData,
    loading: countLoading,
    error: countError,
  } = useFetch(
    `${getEvn("VITE_API_BASE_URL")}/comment/count/${blogid}`,
    {
      method: "get",
      credentials: "include",
    },
    [blogid]
  );

  // Hàm cập nhật dữ liệu comment
  const fetchComments = useCallback(async () => {
    try {
      setLoading(true);
      const response = await axios.get(
        `${getEvn("VITE_API_BASE_URL")}/post/getComments/${blogid}`,
        {
          withCredentials: "include",
        }
      );
      const data = response.data;
      setCommentData(data);

      // Fetch replies cho từng comment
      const replyPromises =
        data.data?.map((comment) =>
          axios.get(
            `${getEvn("VITE_API_BASE_URL")}/comment/replies/${comment.id}`,
            {
              withCredentials: "true",
            }
          )
        ) || [];
      const replyResponses = await Promise.all(replyPromises);
      const repliesMap = replyResponses.reduce((acc, resp, index) => {
        if (data.data && data.data[index]) {
          acc[data.data[index].id] = resp.data.data;
        }
        return acc;
      }, {});
      setReplyData(repliesMap);
    } catch (err) {
      setError(err.message || "Failed to fetch comments or replies");
      console.error("Fetch error:", err);
    } finally {
      setLoading(false);
    }
  }, [blogid]);

  useEffect(() => {
    fetchComments();
  }, [fetchComments, blogid]);

  // Cập nhật khi nhận callback từ Comment
  useEffect(() => {
    if (updateCommentList) {
      updateCommentList(fetchComments);
    }
  }, [updateCommentList]);

  // Cập nhật commentData khi newComment thay đổi từ API
  useEffect(() => {
    if (newComment) {
      setCommentData(newComment);
    }
  }, [newComment]);

  // Hàm xóa comment
  const handleDeleteComment = async (commentId) => {
    if (window.confirm("Are you sure you want to delete this comment?")) {
      try {
        await axios.delete(
          `${getEvn("VITE_API_BASE_URL")}/comment/${commentId}`,
          {
            method: "delete",
            withCredentials: "true",
          }
        );
        setShowMenu(null);
        setEditComment(null);
        setShowReplyForm(null); // Đóng form reply nếu đang mở
        await fetchComments();
      } catch (err) {
        console.error("Error deleting comment:", err);
        setError("Failed to delete comment");
      }
    }
  };

  // Hàm chỉnh sửa comment
  const handleEditComment = (comment) => {
    setEditComment(comment.id);
    setEditContent(comment.content);
    setShowMenu(null);
  };

  // Hàm lưu chỉnh sửa comment
  const handleSaveEdit = async (commentId) => {
    try {
      await axios.post(
        `${getEvn("VITE_API_BASE_URL")}/comment/update/${commentId}`,
        {
          content: editContent,
          postId: blogid,
        },
        {
          headers: {
            "Content-Type": "application/json",
          },
          withCredentials: true,
        }
      );
      setEditComment(null);
      await fetchComments();
    } catch (err) {
      console.error("Error updating comment:", err);
      setError("Failed to update comment");
    }
  };

  // Hàm hủy chỉnh sửa
  const handleCancelEdit = () => {
    setEditComment(null);
    setEditContent("");
  };

  // Hàm tạo reply comment
  const handleAddReply = async (commentId) => {
    try {
      await axios.post(
        `${getEvn("VITE_API_BASE_URL")}/comment/create`, // Giả định endpoint cho reply
        {
          content: replyContent,
          postId: blogid,
          parentId: commentId, // Giả định userId từ Redux
        },
        {
          headers: {
            "Content-Type": "application/json",
          },
          withCredentials: true,
        }
      );
      setShowReplyForm(null); // Đóng form sau khi gửi
      setReplyContent(""); // Reset nội dung reply
      await fetchComments(); // Cập nhật danh sách
    } catch (err) {
      console.error("Error adding reply:", err);
      setError("Failed to add reply");
    }
  };

  // Hàm xóa reply
  const handleDeleteReply = async (replyId) => {
    if (window.confirm("Are you sure you want to delete this reply?")) {
      try {
        await axios.delete(
          `${getEvn("VITE_API_BASE_URL")}/comment/${replyId}`,
          {
            withCredentials: true,
          }
        );
        setShowReplyMenu(null);
        await fetchComments(); // Cập nhật danh sách
      } catch (err) {
        console.error("Error deleting reply:", err);
        setError("Failed to delete reply");
      }
    }
  };

  // Hàm chỉnh sửa reply
  const handleEditReply = (reply) => {
    setEditReply(reply.id);
    setEditReplyContent(reply.content);
    setShowReplyMenu(null);
  };

  // Hàm lưu chỉnh sửa reply
  const handleSaveReplyEdit = async (replyId) => {
    try {
      await axios.post(
        `${getEvn("VITE_API_BASE_URL")}/comment/update/${replyId}`,
        {
          content: editReplyContent,
          postId: blogid,
        },
        {
          withCredentials: true,
        }
      );
      setEditReply(null);
      await fetchComments();
    } catch (err) {
      console.error("Error updating reply:", err);
      setError("Failed to update reply");
    }
  };

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;

  const displayComments = commentData || { data: [] };

  // Kiểm tra nếu không có comment
  if (
    displayComments.data === null ||
    (displayComments.data && displayComments.data.length === 0)
  ) {
    return (
      <div>
        <div className="mt-5 text-center text-gray-500">
          There are no comments yet!
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="mt-5">
        {displayComments.data.map((comment, index) => (
          <div
            key={comment.id || `temp-${index}`}
            className="flex items-start gap-2 mb-3"
          >
            <Avatar>
              <AvatarImage
                src={
                  comment?.user_avatar
                    ? `${getEvn("VITE_API_BASE_URL")}${comment?.user_avatar}`
                    : usericon
                }
              />
            </Avatar>
            <div className="flex-1">
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-bold">{comment?.user_name}</p>
                  <p>{moment(comment?.create_at).format("DD-MM-YYYY HH:mm")}</p>
                  {editComment === comment.id ? (
                    <div className="pt-3">
                      <Textarea
                        value={editContent}
                        onChange={(e) => setEditContent(e.target.value)}
                        className="w-full p-2 border rounded"
                      />
                      <div className="mt-2">
                        <Button
                          onClick={() => handleSaveEdit(comment.id)}
                          className="mr-2"
                        >
                          Save
                        </Button>
                        <Button onClick={handleCancelEdit} variant="outline">
                          Cancel
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="pt-3">{comment?.content}</div>
                  )}
                </div>
                {user?.user?.userId &&
                  comment.user_id &&
                  user.user.userId === comment.user_id && (
                    <div className="relative">
                      <button
                        onClick={() =>
                          setShowMenu(
                            comment.id === showMenu ? null : comment.id
                          )
                        }
                        className="text-gray-500 hover:text-gray-700 focus:outline-none"
                      >
                        <FaEllipsisV />
                      </button>
                      {showMenu === comment.id && (
                        <div className="absolute right-0 z-10 w-32 mt-2 bg-white border border-gray-200 rounded-lg shadow-lg">
                          <button
                            onClick={() => handleEditComment(comment)}
                            className="block w-full px-4 py-2 text-left text-gray-700 rounded-t-lg hover:bg-gray-100"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDeleteComment(comment.id)}
                            className="block w-full px-4 py-2 text-left text-red-600 rounded-b-lg hover:bg-gray-100"
                          >
                            Delete
                          </button>
                        </div>
                      )}
                    </div>
                  )}
              </div>
              {/* Hiển thị danh sách reply nếu có */}
              {replyData[comment.id] && replyData[comment.id].length > 0 && (
                <div className="pl-4 mt-2 ml-8 border-l-2 border-gray-300">
                  {replyData[comment.id].map((reply, idx) => (
                    <div key={idx} className="flex gap-2 mb-2">
                      <Avatar>
                        <AvatarImage
                          src={
                            reply?.user_avatar
                              ? `${getEvn("VITE_API_BASE_URL")}${
                                  reply?.user_avatar
                                }`
                              : usericon
                          }
                        />
                      </Avatar>
                      <div className="flex-1">
                        <div className="flex items-start justify-between">
                          <div>
                            <p className="font-bold">{reply?.user_name}</p>
                            <p>
                              {moment(reply?.create_at).format(
                                "DD-MM-YYYY HH:mm"
                              )}
                            </p>
                            {editReply === reply.id ? (
                              <div className="pt-3">
                                <Textarea
                                  value={editReplyContent}
                                  onChange={(e) =>
                                    setEditReplyContent(e.target.value)
                                  }
                                  className="w-full p-2 border rounded"
                                />
                                <div className="mt-2">
                                  <Button
                                    onClick={() =>
                                      handleSaveReplyEdit(reply.id)
                                    }
                                    className="mr-2"
                                  >
                                    Save
                                  </Button>
                                  <Button
                                    onClick={() => setEditReply(null)}
                                    variant="outline"
                                  >
                                    Cancel
                                  </Button>
                                </div>
                              </div>
                            ) : ( 
                              <div className="pt-3">{reply?.content}</div>
                            )}
                          </div>
                          {/* Dropdown menu cho reply (chỉ hiện cho người viết reply) */}
                          {user?.user?.userId &&
                            reply.user_id === user.user.userId && (
                              <div className="relative">
                                <button
                                  onClick={() =>
                                    setShowReplyMenu(
                                      reply.id === showReplyMenu
                                        ? null
                                        : reply.id
                                    )
                                  }
                                  className="text-gray-500 hover:text-gray-700 focus:outline-none"
                                >
                                  <FaEllipsisV />
                                </button>
                                {showReplyMenu === reply.id && (
                                  <div className="absolute right-0 z-10 w-32 mt-2 bg-white border border-gray-200 rounded-lg shadow-lg">
                                    <button
                                      onClick={() => handleEditReply(reply)}
                                      className="block w-full px-4 py-2 text-left text-gray-700 hover:bg-gray-100"
                                    >
                                      Edit
                                    </button>
                                    <button
                                      onClick={() =>
                                        handleDeleteReply(reply.id)
                                      }
                                      className="block w-full px-4 py-2 text-left text-red-600 hover:bg-gray-100"
                                    >
                                      Delete
                                    </button>
                                  </div>
                                )}
                              </div>
                            )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              {/* Form tạo reply */}
              {user?.user?.userId && (
                <div className="pl-4 mt-2">
                  <button
                    onClick={() =>
                      setShowReplyForm(
                        showReplyForm === comment.id ? null : comment.id
                      )
                    }
                    className="text-blue-500 hover:text-blue-700"
                  >
                    Reply
                  </button>
                  {showReplyForm === comment.id && (
                    <div className="mt-2">
                      <Textarea
                        value={replyContent}
                        onChange={(e) => setReplyContent(e.target.value)}
                        placeholder="Write your reply..."
                        className="w-full p-2 border rounded"
                      />
                      <div className="mt-2">
                        <Button
                          onClick={() => handleAddReply(comment.id)}
                          className="mr-2"
                        >
                          Submit
                        </Button>
                        <Button
                          onClick={() => setShowReplyForm(null)}
                          variant="outline"
                        >
                          Cancel
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default CommentList;
