import { getEvn } from '@/helpers/getEnv';
import { showToast } from '@/helpers/showToast';
import { useFetch } from '@/hooks/useFetch';
import React, { useEffect, useState } from 'react'
import { FaRegThumbsDown } from "react-icons/fa";
import { FaThumbsDown } from "react-icons/fa";
import { useSelector } from 'react-redux';

const DislikeCount = ({ props }) => {
    const [dislikeCount, setDislikeCount] = useState(0)
    const [hasDisliked, setHasDisliked] = useState(false)
    const user = useSelector(state => state.user)

    const { data: blogDislikeCount, loading, error } = useFetch(
        `${getEvn('VITE_API_BASE_URL')}/blog-dislike/get-dislike/${props.blogid}/${user && user.isLoggedIn ? user.user._id : ''}`, 
        {
            method: 'get',
            credentials: 'include',
        }
    )

    useEffect(() => {
        if (blogDislikeCount) {
            setDislikeCount(blogDislikeCount.dislikecount)
            setHasDisliked(blogDislikeCount.isUserDisliked)
        }
    }, [blogDislikeCount])

    const handleDislike = async () => {
        try {
            if (!user.isLoggedIn) {
                return showToast('error', 'Please login into your account.')
            }

            const response = await fetch(`${getEvn('VITE_API_BASE_URL')}/blog-dislike/do-dislike`, {
                method: 'post',
                credentials: 'include',
                headers: { 'Content-type': "application/json" },
                body: JSON.stringify({ 
                    user: user.user._id, 
                    blogid: props.blogid 
                })
            })

            if (!response.ok) {
                showToast('error', response.statusText)
                return
            }

            const responseData = await response.json()
            setDislikeCount(responseData.dislikecount)
            setHasDisliked(!hasDisliked)

            // Hiển thị thông báo nếu có
            if (responseData.message) {
                showToast(responseData.success ? 'success' : 'error', responseData.message)
            }
        } catch (error) {
            showToast('error', error.message)
        }
    }

    return (
        <button 
            onClick={handleDislike} 
            type='button' 
            className='flex items-center justify-between gap-1'
            disabled={loading}
        >
            {!hasDisliked ?
                <FaRegThumbsDown />
                :
                <FaThumbsDown fill='red' />
            }
            <span>{dislikeCount}</span>
        </button>
    )
}

export default DislikeCount