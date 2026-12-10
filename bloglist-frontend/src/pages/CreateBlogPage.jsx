
import BlogForm from '../components/BlogForm'

const CreateBlogPage = ({ createBlog }) => {
  return (
    <div>
      <h2>create new</h2>
      <BlogForm createBlog={createBlog} />
    </div>
  )
}

export default CreateBlogPage