import { getEvn } from '@/helpers/getEnv';
import { useFetch } from '@/hooks/useFetch';
import React from 'react';
import { FaRegComment } from "react-icons/fa";

const CommentCount = ({ props }) => {
  const { blogid, count } = props; // Nhận count từ props nếu có

  const { data, loading, error } = useFetch(
    `${getEvn('VITE_API_BASE_URL')}/comment/count/${blogid}`,
    {
      method: 'get',
      credentials: 'include',
    },
    [blogid]
  );

  // Ưu tiên count từ props, nếu không có thì dùng data từ API
  const displayCount = count !== null && count !== undefined ? count : data?.count;

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error loading comment count</div>;

  return (
    <button type='button' className='flex items-center justify-between gap-1'>
      <FaRegComment />
      {displayCount || 0} {/* Hiển thị 0 nếu không có dữ liệu */}
    </button>
  );
};

export default CommentCount;