import {useEffect , useState}from 'react'
import { Container , PostForm } from '../components'
import postsService from '../services/posts.js'
import { useNavigate , useParams} from 'react-router-dom'

function EditPost() {
    const[post , setpost] = useState(null)
    const [error, setError] = useState("")
    const{slug} = useParams()
    const navigate = useNavigate()

    useEffect(() => {
        if(slug){
            postsService.getPostForEdit(slug)
                .then(setpost)
                .catch((requestError) => setError(requestError.message))
        }else{
            navigate('/')
        }
    } ,[slug , navigate])

    if (error) {
        return <p className="py-12 text-center text-red-600" role="alert">{error}</p>
    }

    if (!post) {
        return <p className="py-12 text-center text-gray-600">Loading post...</p>
    }

    return (
        <div className="w-full bg-gray-50 min-h-screen py-12">
            <Container>
                <div className="max-w-4xl mx-auto">
                    <h1 className="text-3xl font-bold text-gray-900 mb-6">Edit Post</h1>
                    <PostForm post={post} />
                </div>
            </Container>
        </div>
    )
}

export default EditPost