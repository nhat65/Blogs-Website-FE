import BlogCard from '@/components/BlogCard'
import Loading from '@/components/Loading'
import { getEvn } from '@/helpers/getEnv'
import { useFetch } from '@/hooks/useFetch'
import React from 'react'

const Index = () => {
    const { data: blogResponse, loading, error } = useFetch(`${getEvn('VITE_API_BASE_URL')}/post/`, {
        method: 'get',
        credentials: 'include'
    })
   
    if (loading) return <Loading />
    if (error) return <div>Error loading blogs</div>
    
    const blogs = blogResponse?.data || []

    return (
        <div className='grid grid-cols-1 gap-10 md:grid-cols-3 sm:grid-cols-2'>
            {blogs.length > 0 ? (
                blogs.map(blog => <BlogCard key={blog.id} blog={blog} />)
            ) : (
                <div>No blogs found</div>
            )}
        </div>
    )
}

export default Index