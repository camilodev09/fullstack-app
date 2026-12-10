import Notification from '../components/Notification'
import LoginForm from '../components/LoginForm'

const LoginPage = ({ notification, handleLogin }) => {
  return (
    <div>
      <Notification notification={notification} />
      <LoginForm handleLogin={handleLogin} />
    </div>
  )
}

export default LoginPage