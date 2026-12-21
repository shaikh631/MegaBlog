import { useState } from 'react'
import postsService from '../services/posts.js'
import {Link} from  'react-router-dom'

function PostCard({$id , Title , FeaturedImage, videoUrl}) {
  const [imgError, setImgError] = useState(false);
  const placeholderImg = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="400" height="300"%3E%3Crect fill="%23ddd" width="400" height="300"/%3E%3Ctext x="50%25" y="50%25" font-size="24" fill="%23999" text-anchor="middle" dy=".3em"%3ENo Image%3C/text%3E%3C/svg%3E';
  const mediaSrc = FeaturedImage
    ? postsService.getFilePreview(FeaturedImage)
    : videoUrl
      ? postsService.getVideoPreview(videoUrl)
      : placeholderImg;
  
  return (
  <Link to={`/post/${$id}`}>
        <div className='w-full bg-white rounded-lg shadow-md hover:shadow-xl overflow-hidden transition-all duration-300 transform hover:-translate-y-1'>
            <div className='relative w-full h-48 bg-gray-200 overflow-hidden'>
                <img
                    src={imgError ? placeholderImg : mediaSrc}
                    alt={Title}
                    className='w-full h-full object-cover hover:scale-105 transition-transform duration-300'
                    onError={() => setImgError(true)}
                />
                {videoUrl && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/10 pointer-events-none">
                        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-black/70 text-white shadow-lg" aria-hidden="true">
                            <svg className="ml-1 h-6 w-6" viewBox="0 0 24 24" fill="currentColor">
                                <path d="M8 5v14l11-7z" />
                            </svg>
                        </span>
                    </div>
                )}
            </div>
            <div className='p-4'>
                <h2 className='text-lg font-bold text-gray-900 line-clamp-2 hover:text-blue-600 transition-colors'>{Title}</h2>
                <p className='text-sm text-gray-500 mt-2'>Read more →</p>
            </div>
        </div>
    </Link>
  )
}

export default PostCard