import BlogCard from "@/components/BlogCard";
import { getEvn } from "@/helpers/getEnv";
import { useFetch } from "@/hooks/useFetch";
import React, { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import axios from "axios";

const SearchResult = () => {
  const [searchParams] = useSearchParams();
  const q = searchParams.get("q");
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const response = await axios.get(
          `${getEvn("VITE_API_BASE_URL")}/post/search/${q}`,
          { withCredentials: true }
        );
        setBlogs(response.data.data || []);
      } catch (err) {
        setError(err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [q]); // q ở đây sẽ trigger refetch khi thay đổi

  return (
    <>
      {/* <div className='flex items-center gap-3 pb-3 mb-5 text-2xl font-bold border-b text-violet-500'>
                <h4>Search Result For: {q}</h4>
            </div> */}
      <div className="grid grid-cols-1 gap-10 md:grid-cols-3 sm:grid-cols-2">
        {loading ? (
          <div>Loading...</div>
        ) : error ? (
          <div>Error: {error.message}</div>
        ) : blogs.length > 0 ? (
          blogs.map((blog) => <BlogCard key={blog.id} blog={blog} />)
        ) : (
          <div>Result not found.</div>
        )}
      </div>
    </>
  );
};

export default SearchResult;
