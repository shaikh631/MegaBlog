import {useState, useEffect} from 'react'
import { Container , PostCard } from '../components'
import postsService from "../services/posts.js"

function AllPosts() {
  const [posts, setPosts] = useState(null)
  const [error, setError] = useState("")

  useEffect(() => {
    postsService.getMyPosts()
      .then(setPosts)
      .catch((requestError) => {
        setError(requestError.message)
        setPosts([])
      })
  }, [])

  if (posts === null) {
    return <p className="py-12 text-center text-gray-600">Loading posts...</p>
  }

  return (
    <div className='w-full py-12 bg-gradient-to-b from-gray-50 to-gray-100 min-h-screen'>
        <Container>
            <div className='mb-8'>
                <h1 className='text-4xl font-bold text-gray-900 mb-2'>All Posts</h1>
                <p className='text-gray-600'>Manage your published stories and drafts</p>
            </div>
            {error && <p className="mb-6 text-red-600" role="alert">{error}</p>}
            <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'>
                {posts.map((post) => (
                    <div key={post.$id}>
                        <PostCard {...post} />
                    </div>
                ))}
            </div>
            {posts.length === 0 && (
                <div className='text-center py-12'>
                    <p className='text-gray-500 text-lg'>No posts found. Check back soon!</p>
                </div>
            )}
            </Container>
    </div>
  )
}

export default AllPosts