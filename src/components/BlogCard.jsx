import React, { useState } from 'react';
import { Card, CardContent } from './ui/card';
import { Badge } from "@/components/ui/badge";
import { Avatar } from './ui/avatar';
import { AvatarImage } from '@radix-ui/react-avatar';
import { FaRegCalendarAlt, FaFlag } from "react-icons/fa";
import usericon from '@/assets/images/user.png';
import moment from 'moment';
import { Link } from 'react-router-dom';
import { RouteBlogDetails } from '@/helpers/RouteName';
import { getEvn } from '@/helpers/getEnv';
import { Button } from './ui/button';
import { showToast } from '@/helpers/showToast';
import Select from 'react-select';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';

const BlogCard = ({ blog }) => {
  const [isHovered, setIsHovered] = useState(false);
  const [isReporting, setIsReporting] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedReason, setSelectedReason] = useState(null);

  // Predefined violation reasons
  const violationReasons = [
  { value: 'inappropriate', label: 'Nội dung không phù hợp (Inappropriate Content)' },
  { value: 'misinformation', label: 'Thông tin sai lệch hoặc gây hiểu lầm (Misinformation or Misleading)' },
  { value: 'spam', label: 'Spam hoặc quảng cáo không mong muốn (Spam or Unwanted Ads)' },
  { value: 'harassment', label: 'Quấy rối hoặc tấn công cá nhân (Harassment or Bullying)' },
  { value: 'hate_speech', label: 'Ngôn từ thù ghét (Hate Speech)' },
  { value: 'copyright', label: 'Vi phạm bản quyền hoặc đạo văn (Copyright Violation)' },
  { value: 'other', label: 'Khác (Other)' },
];


  const handleReport = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (!selectedReason) {
      showToast('error', 'Please select a reason for reporting.');
      return;
    }

    if (isReporting) return;

    try {
      setIsReporting(true);
      const response = await fetch(`${getEvn('VITE_API_BASE_URL')}/report/create`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ content: selectedReason.value, postId: blog.id }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to report blog');
      }

      showToast('success', 'Blog reported successfully. Our team will review it.');
      setIsModalOpen(false);
      setSelectedReason(null);
    } catch (error) {
      showToast('error', error.message || 'Error reporting blog');
    } finally {
      setIsReporting(false);
    }
  };

  return (
    <div>
      <Link
        to={RouteBlogDetails(blog.tag_slug, blog.slug)}
        className="relative block"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <Card className="h-full pt-5 transition-shadow hover:shadow-lg">
          <CardContent>
            {/* Report button (shown on hover) */}
            {isHovered && (
              <div className="absolute z-10 top-2 right-2">
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-red-500 hover:text-red-700"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setIsModalOpen(true);
                  }}
                  disabled={isReporting}
                >
                  <FaFlag className="mr-1" />
                  Report
                </Button>
              </div>
            )}

            <div className='flex items-center justify-between mb-4'>
              <div className='flex items-center gap-2'>
                <Avatar className="w-8 h-8">
                  <AvatarImage
                    src={blog.avatar_url ? `${getEvn('VITE_API_BASE_URL')}${blog.avatar_url}` : usericon}
                    alt={blog.full_name}
                  />
                </Avatar>
                <span className="font-medium">{blog.full_name}</span>
              </div>
            </div>

            <div className='mb-4'>
              <img
                src={`${getEvn('VITE_API_BASE_URL')}${blog.image_url}`}
                className='object-cover w-full h-48 rounded-lg'
                alt={blog.title}
              />
            </div>

            <div>
              <h2 className='mb-2 text-xl font-bold line-clamp-2'>{blog.title}</h2>
              <p className='flex items-center gap-2 text-sm text-gray-500'>
                <FaRegCalendarAlt />
                <span>{moment(blog?.published_at).format('DD/MM/YYYY')}</span>
              </p>
            </div>
          </CardContent>
        </Card>
      </Link>

      {/* Report Modal (outside Link) */}
      <Dialog open={isModalOpen} onOpenChange={(open) => {
        setIsModalOpen(open);
        if (!open) setSelectedReason(null); // Reset reason when closing
      }}>
        <DialogContent onClick={(e) => e.stopPropagation()}>
          <DialogHeader>
            <DialogTitle>Report Blog</DialogTitle>
            <DialogDescription>
              Please select a reason for reporting this blog post. Your report will help us maintain a safe and respectful community.
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <label className="block mb-2 text-sm font-medium">Select a reason for reporting</label>
            <Select
              options={violationReasons}
              value={selectedReason}
              onChange={setSelectedReason}
              placeholder="Choose a reason"
              classNamePrefix="react-select"
              isClearable
              onMenuOpen={() => {}} // Prevent propagation
              onMenuClose={() => {}} // Prevent propagation
            />
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={(e) => {
                e.stopPropagation();
                setIsModalOpen(false);
                setSelectedReason(null);
              }}
            >
              Cancel
            </Button>
            <Button
              onClick={handleReport}
              disabled={isReporting || !selectedReason}
            >
              {isReporting ? 'Reporting...' : 'Submit Report'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default BlogCard;