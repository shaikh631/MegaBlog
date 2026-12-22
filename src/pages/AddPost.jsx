import { Container, PostForm } from '../components'

function AddPost() {
  return (
    <div className='min-h-screen w-full bg-neutral-100 px-3 py-8 sm:py-12'>
      <Container>
        <div className='mx-auto max-w-5xl'>
          <PostForm />
        </div>
      </Container>
    </div>
  )
}

export default AddPost