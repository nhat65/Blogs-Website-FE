import BlogCard from '@/components/BlogCard'
import Loading from '@/components/Loading'
import { getEvn } from '@/helpers/getEnv'
import { useFetch } from '@/hooks/useFetch'
import React from 'react'
import { useParams } from 'react-router-dom'
import { BiCategory } from "react-icons/bi";

const BlogByCategory = () => {
    const { slug } = useParams()
    const { data: blogData, loading, error } = useFetch(`${getEvn('VITE_API_BASE_URL')}/post/tag/${slug}`, {
        method: 'get',
        credentials: 'include'
    }, [slug])

    const blogs = blogData?.data || []

    if (loading) return <Loading />
    return (
        <>
            <div className='flex items-center gap-3 pb-3 mb-5 text-2xl font-bold border-b text-violet-500'>
                <BiCategory />
                <h4  >   {blogData && blogData.data?.name}</h4>
            </div>
            <div className='grid grid-cols-1 gap-10 md:grid-cols-3 sm:grid-cols-2'>
                {blogData && blogs.length > 0
                    ?
                    blogs.map(blog => <BlogCard key={blog.id} blog={blog} />)
                    :
                    <div>Posts Not Found.</div>
                }
            </div>
        </>
    )
}

export default BlogByCategory